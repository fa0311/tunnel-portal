import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().int().default(8001),
  PORT_BASE: z.coerce.number().int().min(1024).max(65281).default(30000),
  TUNNEL_DOMAIN: z.string().min(1),
  WG_EASY_URL: z.url().default("http://localhost:51821"),
  WG_EASY_USERNAME: z.string().min(1),
  WG_EASY_PASSWORD: z.string().min(1),
  FIRST_MINUTES: z.coerce.number().int().positive().default(10),
  IDLE_DAYS: z.coerce.number().int().positive().default(7),
  CHECK_INTERVAL_SECONDS: z.coerce.number().positive().default(60),
});

export const parseEnv = (input: unknown) => EnvSchema.parse(input);
