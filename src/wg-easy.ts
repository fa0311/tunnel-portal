import { z } from "zod";

const InstantSchema = z.string().transform((value) => Temporal.Instant.from(value));

const ClientSchema = z.object({
  id: z.number(),
  ipv4Address: z.string(),
  enabled: z.boolean(),
  expiresAt: InstantSchema.nullable(),
  latestHandshakeAt: InstantSchema.nullable(),
});

const PageSchema = z.object({
  clients: z.array(ClientSchema),
  total: z.number(),
});

const CreatedSchema = z.object({ clientId: z.number() });

const pageSize = 100;

type WgEasyOptions = {
  url: string;
  username: string;
  password: string;
};

export const createWgEasy = ({ url, username, password }: WgEasyOptions) => {
  const authorization = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;

  const request = async (path: string, body?: unknown) => {
    const method = body === undefined ? "GET" : "POST";
    const response = await fetch(new URL(path, url), {
      method,
      headers: { authorization, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`wg-easy ${method} ${path}: ${response.status} ${await response.text()}`);
    }

    return response;
  };

  const page = async (index: number) => {
    const response = await request(`/api/client?page=${index}&pageSize=${pageSize}`);

    return PageSchema.parse(await response.json());
  };

  const list = async () => {
    const first = await page(1);
    const rest = await Promise.all(
      Array.from({ length: Math.ceil(first.total / pageSize) - 1 }, (_, i) => page(i + 2)),
    );

    return [first, ...rest].flatMap(({ clients }) => clients);
  };

  const create = async (name: string, expiresAt: Temporal.Instant) => {
    const response = await request("/api/client", { name, expiresAt: expiresAt.toString() });

    return CreatedSchema.parse(await response.json()).clientId;
  };

  // 更新 API は全項目を要求するので、今の値を読んで期限だけ差し替える。
  const setExpiry = async (id: number, expiresAt: Temporal.Instant) => {
    const current = await request(`/api/client/${id}`);

    await request(`/api/client/${id}`, {
      ...z.looseObject({}).parse(await current.json()),
      expiresAt: expiresAt.toString(),
    });
  };

  const address = async (id: number) => {
    const response = await request(`/api/client/${id}`);

    return z.object({ ipv4Address: z.string() }).parse(await response.json()).ipv4Address;
  };

  const configuration = async (id: number) => {
    const response = await request(`/api/client/${id}/configuration`);

    return response.text();
  };

  const qrcode = async (id: number) => {
    const response = await request(`/api/client/${id}/qrcode.svg`);

    return response.text();
  };

  return { list, create, setExpiry, address, configuration, qrcode };
};

export type WgEasy = ReturnType<typeof createWgEasy>;
