import { describe, expect, it } from "vitest";
import { connection, traffic } from "../src/connection.js";

const at = (value: string) => Temporal.Instant.from(value);
const now = at("2026-12-10T12:00:00Z");

describe("connection", () => {
  it.each([
    ["2026-12-10T11:59:30Z", "接続中"],
    ["2026-12-10T11:57:01Z", "接続中"],
    ["2026-12-10T11:57:00Z", "3 分前"],
    ["2026-12-10T11:00:01Z", "59 分前"],
    ["2026-12-10T11:00:00Z", "1 時間前"],
    ["2026-12-09T12:00:01Z", "23 時間前"],
    ["2026-12-09T12:00:00Z", "1 日前"],
    ["2026-12-03T12:00:00Z", "7 日前"],
  ])("handshake at %s -> %s", (handshake, expected) => {
    expect(connection(at(handshake), now)).toBe(expected);
  });

  it("shows a client that never connected as not connected", () => {
    expect(connection(null, now)).toBe("未接続");
  });
});

describe("traffic", () => {
  it.each([
    [0, "0 B"],
    [1023, "1023 B"],
    [1024, "1.0 KB"],
    [10 * 1024, "10 KB"],
    [46_894_112, "44 MB"],
    [5 * 1024 ** 3 + 1024 ** 3 / 2, "5.5 GB"],
    [3 * 1024 ** 4, "3.0 TB"],
    [5000 * 1024 ** 4, "5000 TB"],
  ])("%d -> %s", (bytes, expected) => {
    expect(traffic(bytes)).toBe(expected);
  });
});
