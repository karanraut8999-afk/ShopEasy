import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { composeValidators, email, required } from "@/utils/validators";
import { useForm } from "../useForm";

function TestForm({
  onSubmit,
}: {
  onSubmit: (vals: { email: string }) => void;
}) {
  const { values, errors, handlers, handleSubmit } = useForm({
    initialValues: { email: "" },
    validators: {
      email: composeValidators(required("Required"), email("Invalid email")),
    },
    onSubmit,
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        value={values.email}
        onChange={handlers.email.onChange}
        onBlur={handlers.email.onBlur}
      />
      {errors.email && <p role="alert">{errors.email}</p>}
      <button type="submit">Submit</button>
    </form>
  );
}

describe("useForm", () => {
  it("validates on blur, clears error on valid input, and submits", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<TestForm onSubmit={onSubmit} />);

    const input = screen.getByLabelText("Email");
    await user.click(input);
    await user.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Required");

    await user.type(input, "bad");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid email");

    await user.clear(input);
    await user.type(input, "studio@veloura.com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledWith({ email: "studio@veloura.com" });
  });
});
