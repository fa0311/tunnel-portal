import { Hono } from "hono";
import { Issued } from "./issued.js";
import { Top } from "./top.js";
import type { WgEasy } from "./wg-easy.js";

type AppOptions = {
  wgEasy: WgEasy;
  domain: string;
  idle: Temporal.Duration;
};

export const createApp = ({ wgEasy, domain, idle }: AppOptions) => {
  const app = new Hono();
  const idleDays = idle.hours / 24;

  app.get("/", (c) => c.html(<Top domain={domain} idleDays={idleDays} />));

  app.post("/issue", async (c) => {
    const now = Temporal.Now.instant().round("second");
    const id = await wgEasy.create(`portal-${now}`, now.add(idle));
    const [address, configuration, qrcode] = await Promise.all([
      wgEasy.address(id),
      wgEasy.configuration(id),
      wgEasy.qrcode(id),
    ]);

    c.header("Cache-Control", "no-store");

    return c.html(
      <Issued
        host={`${address.split(".").at(-1)}.${domain}`}
        configuration={configuration}
        qrcode={qrcode}
        idleDays={idleDays}
      />,
    );
  });

  return app;
};
