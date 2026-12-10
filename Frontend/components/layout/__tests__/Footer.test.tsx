import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Footer } from "../Footer";

describe("Footer", () => {
  it("shows static customer-care contacts and keeps the required brand line", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "orders@shopeasy.in" })).toHaveAttribute(
      "href",
      "mailto:orders@shopeasy.in",
    );
    expect(screen.getByRole("link", { name: "care@shopeasy.in" })).toHaveAttribute(
      "href",
      "mailto:care@shopeasy.in",
    );
    expect(screen.getByText("Helpline:").parentElement).toHaveTextContent("1123xxxx");
    expect(
      screen.getByText(
        "Thoughtfully crafted homeware, architectural lighting, and natural textiles made in small studio runs for enduring everyday rituals.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
