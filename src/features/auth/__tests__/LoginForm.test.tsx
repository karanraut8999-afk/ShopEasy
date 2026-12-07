import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { authService } from "@/services/auth.service";
import { LoginForm } from "../components/LoginForm";

describe("LoginForm", () => {
  it("shows validation errors for empty submit and toggles password visibility", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<LoginForm onSuccess={onSuccess} />);

    const passwordInput = screen.getByPlaceholderText("Enter your password");
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(
      screen.getByRole("button", { name: /sign in to shopeasy/i }),
    );

    expect(
      await screen.findByText("Email address is required"),
    ).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("submits valid credentials and invokes onSuccess", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    const loginSpy = vi.spyOn(authService, "login").mockResolvedValueOnce({
      user: {
        id: "usr_test",
        name: "Aarav",
        email: "aarav@veloura.com",
        tier: "Atelier Member",
        role: "CUSTOMER",
      },
      accessToken: "test-jwt",
    });

    render(<LoginForm onSuccess={onSuccess} />);

    await user.type(
      screen.getByPlaceholderText("you@domain.com"),
      "aarav@veloura.com",
    );
    await user.type(
      screen.getByPlaceholderText("Enter your password"),
      "secret1234",
    );
    await user.click(
      screen.getByRole("button", { name: /sign in to shopeasy/i }),
    );

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
    expect(loginSpy).toHaveBeenCalledTimes(1);
    expect(onSuccess.mock.calls[0][0].user.email).toBe("aarav@veloura.com");
    loginSpy.mockRestore();
  });
});
