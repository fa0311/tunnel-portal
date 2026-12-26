import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { parseEnv } from "./env.js";
import { sweep } from "./sweep.js";
import { createWgEasy } from "./wg-easy.js";

const env = parseEnv(process.env);
const first = Temporal.Duration.from({ minutes: env.FIRST_MINUTES });
const idle = Temporal.Duration.from({ hours: env.IDLE_DAYS * 24 });
const wgEasy = createWgEasy({
  url: env.WG_EASY_URL,
  username: env.WG_EASY_USERNAME,
  password: env.WG_EASY_PASSWORD,
});

const tick = () => sweep(wgEasy, idle).catch((error: unknown) => console.error(error));
const timer = setInterval(tick, env.CHECK_INTERVAL_SECONDS * 1000);
void tick();

const app = createApp({ wgEasy, domain: env.TUNNEL_DOMAIN, portBase: env.PORT_BASE, first, idle });
const server = serve({ fetch: app.fetch, port: env.PORT });

process.once("SIGTERM", () => {
  clearInterval(timer);
  server.close();
});
