type Client = {
  enabled: boolean;
  expiresAt: Temporal.Instant | null;
  latestHandshakeAt: Temporal.Instant | null;
};

// 期限のないピアは管理者が意図して作ったものなので触らない。
// 書き込みを 1 ピア 1 日 1 回までに抑えるため、1 日以上延びるときだけ延長する。
export const nextAction = (client: Client, idle: Temporal.Duration, now: Temporal.Instant) => {
  if (client.expiresAt === null) {
    return { type: "keep" } as const;
  }

  if (client.enabled && client.latestHandshakeAt !== null) {
    const expiresAt = client.latestHandshakeAt.add(idle);
    const threshold = client.expiresAt.add({ hours: 24 });

    if (Temporal.Instant.compare(expiresAt, threshold) > 0) {
      return { type: "extend", expiresAt } as const;
    }
  }

  if (Temporal.Instant.compare(client.expiresAt, now) <= 0) {
    return { type: "remove" } as const;
  }

  return { type: "keep" } as const;
};
