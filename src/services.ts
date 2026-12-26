import type { IsOpen } from "./probe.js";

export type Running = {
  online: boolean;
  site: boolean;
  minecraft: boolean;
  port: boolean;
};

type Target = {
  ipv4Address: string;
  latestHandshakeAt: Temporal.Instant | null;
};

type ServicesOptions = {
  portBase: number;
  isOpen: IsOpen;
  timeoutMs?: number;
  cacheMs?: number;
};

// WireGuard は通信が続く限り 2 分ごとに握手し直す。3 分なければ切れている。
const onlineWindow = Temporal.Duration.from({ minutes: 3 });

export const isOnline = (latestHandshakeAt: Temporal.Instant | null, now: Temporal.Instant) =>
  latestHandshakeAt !== null && Temporal.Instant.compare(latestHandshakeAt.add(onlineWindow), now) > 0;

// 一覧を開いたときに調べる。連続で開かれても PC を叩きすぎないよう、結果を少しだけ覚えておく。
export const createServices = ({ portBase, isOpen, timeoutMs = 1000, cacheMs = 5000 }: ServicesOptions) => {
  const cache = new Map<string, { at: number; running: Promise<Running> }>();

  const probe = async (address: string): Promise<Running> => {
    const number = Number(address.split(".").at(-1));
    const [site = false, minecraft = false, port = false] = await Promise.all(
      [8000, 25565, portBase + number].map((target) => isOpen(address, target, timeoutMs)),
    );

    return { online: true, site, minecraft, port };
  };

  const running = ({ ipv4Address, latestHandshakeAt }: Target, now: Temporal.Instant): Promise<Running> => {
    if (!isOnline(latestHandshakeAt, now)) {
      return Promise.resolve({ online: false, site: false, minecraft: false, port: false });
    }

    const cached = cache.get(ipv4Address);

    if (cached !== undefined && now.epochMilliseconds - cached.at < cacheMs) {
      return cached.running;
    }

    const fresh = probe(ipv4Address);
    cache.set(ipv4Address, { at: now.epochMilliseconds, running: fresh });

    return fresh;
  };

  return { running };
};

export type Services = ReturnType<typeof createServices>;
