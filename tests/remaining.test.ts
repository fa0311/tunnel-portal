import { describe, expect, it } from "vitest";
import { remaining } from "../src/remaining.js";

const at = (value: string) => Temporal.Instant.from(value);
const now = at("2026-12-10T00:00:00Z");

describe("remaining", () => {
  it.each([
    ["2026-12-17T00:00:00Z", "あと 7 日"],
    ["2026-12-16T23:59:00Z", "あと 6 日"],
    ["2026-12-10T23:59:00Z", "あと 23 時間"],
    ["2026-12-10T01:00:00Z", "あと 1 時間"],
    ["2026-12-10T00:59:59Z", "あと 59 分"],
    ["2026-12-10T00:01:00Z", "あと 1 分"],
    ["2026-12-10T00:00:59Z", "まもなく消えます"],
    ["2026-12-09T00:00:00Z", "まもなく消えます"],
  ])("%s -> %s", (expiresAt, expected) => {
    expect(remaining(at(expiresAt), now)).toBe(expected);
  });

  it("shows a client without an expiry as permanent", () => {
    expect(remaining(null, now)).toBe("無期限");
  });
});
