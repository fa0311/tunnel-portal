import { Hono } from "hono";
import { z } from "zod";
import { connection, traffic } from "./connection.js";
import { Issued } from "./issued.js";
import { List } from "./list.js";
import { remaining } from "./remaining.js";
import type { Services } from "./services.js";
import { Top } from "./top.js";
import type { WgEasy } from "./wg-easy.js";

// 制御文字は wg-easy が拒否する。
const IssueSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .regex(/^[^\x00-\x1F\x7F]+$/),
});

type AppOptions = {
  wgEasy: WgEasy;
  services: Services;
  domain: string;
  portBase: number;
  first: Temporal.Duration;
  idle: Temporal.Duration;
};

export const createApp = ({ wgEasy, services, domain, portBase, first, idle }: AppOptions) => {
  const app = new Hono();
  const limits = { firstMinutes: first.minutes, idleDays: idle.hours / 24 };
  const numberOf = (address: string) => Number(address.split(".").at(-1));
  const hostOf = (address: string) => `${numberOf(address)}.${domain}`;
  const portOf = (address: string) => portBase + numberOf(address);
  const top = { domain, portBase, ...limits };

  app.get("/", (c) => c.html(<Top {...top} />));

  app.get("/list", async (c) => {
    const now = Temporal.Now.instant();
    const clients = await wgEasy.list();
    const rows = await Promise.all(
      clients.map(async (client) => ({
        number: numberOf(client.ipv4Address),
        name: client.name,
        host: hostOf(client.ipv4Address),
        port: portOf(client.ipv4Address),
        running: await services.running(client, now),
        connection: connection(client.latestHandshakeAt, now),
        // 向きはクライアントの PC から見たもの。wg-easy の Rx はサーバーが受け取った量なので、PC からの送信になる。
        sent: traffic(client.transferRx ?? 0),
        received: traffic(client.transferTx ?? 0),
        remaining: remaining(client.expiresAt, now),
      })),
    );
    const tunnels = rows.toSorted((a, b) => a.number - b.number);

    return c.html(<List domain={domain} tunnels={tunnels} />);
  });

  app.post("/issue", async (c) => {
    const form = IssueSchema.safeParse(await c.req.parseBody());

    if (!form.success) {
      return c.html(<Top {...top} error="名前は 1〜32 文字で入力してください。" />, 400);
    }

    const clients = await wgEasy.list();

    if (clients.some((client) => client.name === form.data.name)) {
      return c.html(
        <Top {...top} error={`「${form.data.name}」はもう使われています。別の名前にしてください。`} />,
        409,
      );
    }

    const now = Temporal.Now.instant();
    const id = await wgEasy.create(form.data.name, now.add(first).round("second"));
    const [address, configuration, qrcode] = await Promise.all([
      wgEasy.address(id),
      wgEasy.configuration(id),
      wgEasy.qrcode(id),
    ]);

    c.header("Cache-Control", "no-store");

    return c.html(
      <Issued
        name={form.data.name}
        host={hostOf(address)}
        port={portOf(address)}
        configuration={configuration}
        qrcode={qrcode}
        {...limits}
      />,
    );
  });

  return app;
};
