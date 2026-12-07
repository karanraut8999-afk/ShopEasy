import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogService } from "@/services/catalog.service";
import { queryCache } from "@/services/cache";
import { ShopPage } from "../pages/ShopPage";

vi.mock("../components/QuickViewModal", () => ({
  QuickViewModal: () => null,
}));

describe("ShopPage", () => {
  afterEach(() => {
    queryCache.invalidate("catalog:");
    vi.restoreAllMocks();
  });

  it("shows a catalog error instead of loading forever and can retry", async () => {
    queryCache.invalidate("catalog:");
    const listProducts = vi
      .spyOn(catalogService, "listProducts")
      .mockRejectedValueOnce(new Error("Catalog API unavailable"))
      .mockResolvedValueOnce({
        items: [],
        total: 0,
        page: 1,
        pageSize: 8,
        totalPages: 1,
      });

    render(
      <MemoryRouter>
        <ShopPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Catalog API unavailable",
    );
    expect(screen.queryByText("Loading collection...")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("0 curated pieces")).toBeInTheDocument();
    expect(listProducts).toHaveBeenCalledTimes(2);
  });
});
