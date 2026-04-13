import { describe, expect, it } from "vitest";
import { signToken } from "../middleware/auth.js";

describe("auth token", () => {
  it("creates a signed jwt string", () => {
    const token = signToken({
      sub: "11111111-1111-1111-1111-111111111111",
      role: "admin",
      email: "admin@crmapp.local",
    });

    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(20);
  });
});

