import { describe, expect, it } from "vitest";
import { migrateLegacyCartItems } from "../utils/cartStorage";

describe("migrateLegacyCartItems", () => {
  it("rebuilds guest cart prices from the current paise catalog", () => {
    const items = migrateLegacyCartItems([
      { variantId: "v_mug_sand", quantity: 2, price: 68 },
    ]);

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      variantId: "v_mug_sand",
      price: 79_900,
      quantity: 2,
    });
  });

  it("drops unknown, invalid, and out-of-stock legacy rows", () => {
    expect(
      migrateLegacyCartItems([
        { variantId: "missing", quantity: 1 },
        { variantId: "v_mug_sand", quantity: 0 },
        { variantId: "v_throw_moss", quantity: 1 },
      ]),
    ).toEqual([]);
  });
});
