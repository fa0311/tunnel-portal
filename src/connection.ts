import { isOnline } from "./services.js";

// いまつながっているか、最後につながったのがいつかを、いちばん大きい単位ひとつで表す。
export const connection = (latestHandshakeAt: Temporal.Instant | null, now: Temporal.Instant) => {
  if (latestHandshakeAt === null) {
    return "未接続";
  }

  if (isOnline(latestHandshakeAt, now)) {
    return "接続中";
  }

  const minutes = Math.floor(latestHandshakeAt.until(now).total("minutes"));

  if (minutes < 60) {
    return `${minutes} 分前`;
  }

  if (minutes < 60 * 24) {
    return `${Math.floor(minutes / 60)} 時間前`;
  }

  return `${Math.floor(minutes / (60 * 24))} 日前`;
};

const units = ["KB", "MB", "GB", "TB"];

// 10 未満だけ小数 1 桁にする。
export const traffic = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length);
  const value = bytes / 1024 ** exponent;

  return `${value < 10 ? value.toFixed(1) : Math.floor(value)} ${units[exponent - 1]}`;
};
