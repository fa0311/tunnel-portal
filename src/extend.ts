import { nextExpiry } from "./expiry.js";
import type { WgEasy } from "./wg-easy.js";

// 接続のあったピアの期限を延ばす。1 件の失敗で残りを止めない。
export const extendActive = async (wgEasy: WgEasy, idle: Temporal.Duration) => {
  const errors: unknown[] = [];

  for (const client of await wgEasy.list()) {
    const next = nextExpiry(client, idle);

    if (next === undefined) {
      continue;
    }

    try {
      await wgEasy.setExpiry(client.id, next);
      console.log(`extended client ${client.id} (${client.ipv4Address}) until ${next}`);
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, "failed to extend some clients");
  }
};
