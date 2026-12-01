// 期限までの残りを、いちばん大きい単位ひとつで表す。
export const remaining = (expiresAt: Temporal.Instant | null, now: Temporal.Instant) => {
  if (expiresAt === null) {
    return "無期限";
  }

  const minutes = Math.floor(now.until(expiresAt).total("minutes"));

  if (minutes < 1) {
    return "まもなく消えます";
  }

  if (minutes < 60) {
    return `あと ${minutes} 分`;
  }

  if (minutes < 60 * 24) {
    return `あと ${Math.floor(minutes / 60)} 時間`;
  }

  return `あと ${Math.floor(minutes / (60 * 24))} 日`;
};
