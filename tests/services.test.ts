import { describe, expect, it, vi } from "vitest";
import { createServices, isOnline } from "../src/services.js";

const at = (value: string) => Temporal.Instant.from(value);
const now = at("2026-12-10T00:10:00Z");

describe("isOnline", () => {
  it.each([
    ["2026-12-10T00:09:59Z", true],
    ["2026-12-10T00:07:01Z", true],
    ["2026-12-10T00:07:00Z", false],
    ["2026-12-09T00:00:00Z", false],
  ])("handshake at %s -> %s", (handshake, expected) => {
    expect(isOnline(at(handshake), now)).toBe(expected);
  });

  it("treats a client that never connected as offline", () => {
    expect(isOnline(null, now)).toBe(false);
  });
});

describe("createServices", () => {
  const connected = { ipv4Address: "10.8.0.7", latestHandshakeAt: at("2026-12-10T00:09:30Z") };

  it("checks the site, Minecraft and the client's own port", async () => {
    const isOpen = vi.fn(async (_host: string, port: number) => port !== 25565);
    const services = createServices({ portBase: 30000, isOpen });

    expect(await services.running(connected, now)).toEqual({ online: true, site: true, minecraft: false, port: true });
    expect(isOpen.mock.calls.map(([host, port]) => `${host}:${port}`)).toEqual([
      "10.8.0.7:8000",
      "10.8.0.7:25565",
      "10.8.0.7:30007",
    ]);
  });

  it("does not touch a client that is not connected", async () => {
    const isOpen = vi.fn(async () => true);
    const services = createServices({ portBase: 30000, isOpen });

    expect(await services.running({ ipv4Address: "10.8.0.7", latestHandshakeAt: null }, now)).toEqual({
      online: false,
      site: false,
      minecraft: false,
      port: false,
    });
    expect(isOpen).not.toHaveBeenCalled();
  });

  it("reuses a result for a few seconds, then checks again", async () => {
    const isOpen = vi.fn(async () => true);
    const services = createServices({ portBase: 30000, isOpen, cacheMs: 5000 });
    const later = (seconds: number) => ({
      ...connected,
      latestHandshakeAt: now.add({ seconds }),
    });

    await services.running(connected, now);
    await services.running(later(4), now.add({ seconds: 4 }));
    expect(isOpen).toHaveBeenCalledTimes(3);

    await services.running(later(5), now.add({ seconds: 5 }));
    expect(isOpen).toHaveBeenCalledTimes(6);
  });
});
