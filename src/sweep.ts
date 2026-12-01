import { nextAction } from "./expiry.js";
import type { WgEasy } from "./wg-easy.js";

// 接続のあったピアの期限を延ばし、期限の切れたピアを消す。1 件の失敗で残りを止めない。
export const sweep = async (wgEasy: WgEasy, idle: Temporal.Duration) => {
  const errors: unknown[] = [];
  const now = Temporal.Now.instant();

  for (const client of await wgEasy.list()) {
    const action = nextAction(client, idle, now);

    try {
      switch (action.type) {
        case "extend":
          await wgEasy.setExpiry(client.id, action.expiresAt);
          console.log(`extended client ${client.id} (${client.ipv4Address}) until ${action.expiresAt}`);
          break;
        case "remove":
          await wgEasy.remove(client.id);
          console.log(`removed expired client ${client.id} (${client.ipv4Address})`);
          break;
        case "keep":
          break;
      }
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, "failed to sweep some clients");
  }
};
