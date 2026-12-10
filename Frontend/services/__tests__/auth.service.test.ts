import { describe, expect, it } from "vitest";
import { authService } from "../auth.service";

describe("social sign-in configuration", () => {
  it("does not authenticate an OAuth button as the demo account", async () => {
    await expect(authService.loginWithSocial("google")).rejects.toMatchObject({
      status: 501,
      code: "OAUTH_NOT_CONFIGURED",
    });
  });
});
