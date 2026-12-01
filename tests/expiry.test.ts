import { describe, expect, it } from "vitest";
import { nextAction } from "../src/expiry.js";

const idle = Temporal.Duration.from({ hours: 7 * 24 });
const at = (value: string) => Temporal.Instant.from(value);
const now = at("2026-12-10T00:05:00Z");

describe("nextAction", () => {
  it("extends to the idle period after the latest handshake", () => {
    const action = nextAction(
      {
        enabled: true,
        expiresAt: at("2026-12-10T00:10:00Z"),
        latestHandshakeAt: at("2026-12-10T00:04:00Z"),
      },
      idle,
      now,
    );

    expect(action).toEqual({ type: "extend", expiresAt: at("2026-12-17T00:04:00Z") });
  });

  it("extends a connected client even when its expiry has just passed", () => {
    const action = nextAction(
      {
        enabled: true,
        expiresAt: at("2026-12-10T00:04:30Z"),
        latestHandshakeAt: at("2026-12-10T00:04:00Z"),
      },
      idle,
      now,
    );

    expect(action.type).toBe("extend");
  });

  it("keeps a client whose expiry would move by a day or less", () => {
    const action = nextAction(
      {
        enabled: true,
        expiresAt: at("2026-12-16T12:00:00Z"),
        latestHandshakeAt: at("2026-12-10T00:04:00Z"),
      },
      idle,
      now,
    );

    expect(action).toEqual({ type: "keep" });
  });

  it("keeps a client that has not connected yet and has time left", () => {
    const action = nextAction(
      { enabled: true, expiresAt: at("2026-12-10T00:10:00Z"), latestHandshakeAt: null },
      idle,
      now,
    );

    expect(action).toEqual({ type: "keep" });
  });

  it("removes a client that never connected in time", () => {
    const action = nextAction(
      { enabled: true, expiresAt: at("2026-12-10T00:05:00Z"), latestHandshakeAt: null },
      idle,
      now,
    );

    expect(action).toEqual({ type: "remove" });
  });

  it("removes an idle client once its expiry has passed", () => {
    const action = nextAction(
      {
        enabled: true,
        expiresAt: at("2026-12-09T00:00:00Z"),
        latestHandshakeAt: at("2026-12-02T00:00:00Z"),
      },
      idle,
      now,
    );

    expect(action).toEqual({ type: "remove" });
  });

  it("removes an expired client that wg-easy has already disabled", () => {
    const action = nextAction(
      { enabled: false, expiresAt: at("2026-12-09T00:00:00Z"), latestHandshakeAt: null },
      idle,
      now,
    );

    expect(action).toEqual({ type: "remove" });
  });

  it("keeps a client without an expiry", () => {
    const action = nextAction(
      { enabled: true, expiresAt: null, latestHandshakeAt: at("2026-11-01T00:00:00Z") },
      idle,
      now,
    );

    expect(action).toEqual({ type: "keep" });
  });
});
