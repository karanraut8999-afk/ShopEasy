// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseEnvironment } from "../lib/env";

describe("environment security", () => {
  it("rejects missing JWT secrets in production", () => {
    expect(() => parseEnvironment({ NODE_ENV: "production" })).toThrow(
      "JWT_ACCESS_SECRET must be explicitly set",
    );
  });

  it("rejects short JWT secrets in production", () => {
    expect(() =>
      parseEnvironment({
        NODE_ENV: "production",
        JWT_ACCESS_SECRET: "short-secret",
        JWT_REFRESH_SECRET: "another-short-secret",
      }),
    ).toThrow("JWT_ACCESS_SECRET must be explicitly set");
  });

  it("accepts separately configured production secrets", () => {
    const parsed = parseEnvironment({
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: "a".repeat(32),
      JWT_REFRESH_SECRET: "b".repeat(32),
    });

    expect(parsed.JWT_ACCESS_SECRET).toBe("a".repeat(32));
    expect(parsed.JWT_REFRESH_SECRET).toBe("b".repeat(32));
  });

  it("uses development-only defaults outside production", () => {
    const parsed = parseEnvironment({ NODE_ENV: "test" });

    expect(parsed.JWT_ACCESS_SECRET).toContain("dev");
    expect(parsed.JWT_REFRESH_SECRET).toContain("dev");
  });
});
