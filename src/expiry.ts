type Client = {
  enabled: boolean;
  expiresAt: Temporal.Instant | null;
  latestHandshakeAt: Temporal.Instant | null;
};

// 期限のないピアは管理者が意図して作ったものなので触らない。
// 書き込みを 1 ピア 1 日 1 回までに抑えるため、1 日以上延びるときだけ返す。
export const nextExpiry = (client: Client, idle: Temporal.Duration) => {
  if (!client.enabled || client.expiresAt === null || client.latestHandshakeAt === null) {
    return undefined;
  }

  const next = client.latestHandshakeAt.add(idle);
  const threshold = client.expiresAt.add({ hours: 24 });

  return Temporal.Instant.compare(next, threshold) > 0 ? next : undefined;
};
