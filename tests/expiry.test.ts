import { describe, expect, it } from "vitest";
import { nextExpiry } from "../src/expiry.js";

const idle = Temporal.Duration.from({ hours: 30 * 24 });
const at = (value: string) => Temporal.Instant.from(value);

describe("nextExpiry", () => {
  it("extends to the idle period after the latest handshake", () => {
    const next = nextExpiry(
      {
        enabled: true,
        expiresAt: at("2026-12-31T00:00:00Z"),
        latestHandshakeAt: at("2026-12-10T00:00:00Z"),
      },
      idle,
    );

    expect(next?.toString()).toBe("2027-01-09T00:00:00Z");
  });

  it("skips when the expiry would move by a day or less", () => {
    const next = nextExpiry(
      {
        enabled: true,
        expiresAt: at("2026-12-31T00:00:00Z"),
        latestHandshakeAt: at("2026-12-02T00:00:00Z"),
      },
      idle,
    );

    expect(next).toBeUndefined();
  });

  it("skips a client that has never connected", () => {
    const next = nextExpiry(
      { enabled: true, expiresAt: at("2026-12-31T00:00:00Z"), latestHandshakeAt: null },
      idle,
    );

    expect(next).toBeUndefined();
  });

  it("leaves a client without an expiry alone", () => {
    const next = nextExpiry(
      { enabled: true, expiresAt: null, latestHandshakeAt: at("2026-12-10T00:00:00Z") },
      idle,
    );

    expect(next).toBeUndefined();
  });

  it("leaves a disabled client alone", () => {
    const next = nextExpiry(
      {
        enabled: false,
        expiresAt: at("2026-12-31T00:00:00Z"),
        latestHandshakeAt: at("2026-12-10T00:00:00Z"),
      },
      idle,
    );

    expect(next).toBeUndefined();
  });
});
