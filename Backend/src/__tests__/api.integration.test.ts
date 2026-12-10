// @vitest-environment node
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed";
import { createApp } from "../app";
import { prisma } from "../lib/prisma";

let server: Server;
let baseUrl: string;
const TEST_ADMIN_EMAIL = "admin@integration.test";
const TEST_ADMIN_PASSWORD = "test-only-admin-passphrase-2026";

function extractRefreshCookie(res: Response): string {
  const raw = res.headers.get("set-cookie") ?? "";
  const match = raw.match(/veloura_rt=([^;]+)/);
  return match ? `veloura_rt=${match[1]}` : "";
}

beforeAll(async () => {
  await seedDatabase({
    adminEmail: TEST_ADMIN_EMAIL,
    adminPassword: TEST_ADMIN_PASSWORD,
  });
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await prisma.user.deleteMany({ where: { email: TEST_ADMIN_EMAIL } });
  await prisma.$disconnect();
});

describe("ShopEasy API integration", () => {
  it("rejects duplicate registration and requires administrator authorization", async () => {
    const unauthenticated = await fetch(`${baseUrl}/admin/stats`);
    expect(unauthenticated.status).toBe(401);

    const invalidToken = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: "Bearer invalid-token" },
    });
    expect(invalidToken.status).toBe(401);

    const weakPassword = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Short Password",
        email: `short-password-${Date.now()}@example.test`,
        password: "1234567",
      }),
    });
    expect(weakPassword.status).toBe(400);
    expect(await weakPassword.json()).toMatchObject({
      code: "VALIDATION_ERROR",
      message: "Password must be at least 8 characters",
    });

    const customerEmail = `rbac-${Date.now()}@veloura.com`;
    const first = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "RBAC Customer",
        email: customerEmail,
        password: "secret123",
      }),
    });
    expect(first.status).toBe(201);
    const firstBody = (await first.json()) as {
      accessToken: string;
      user: { role: string };
    };
    expect(firstBody.user.role).toBe("CUSTOMER");

    const duplicate = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Duplicate",
        email: customerEmail,
        password: "secret123",
      }),
    });
    expect(duplicate.status).toBe(409);

    const forbidden = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${firstBody.accessToken}` },
    });
    expect(forbidden.status).toBe(403);

    const adminLogin = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: TEST_ADMIN_EMAIL,
        password: TEST_ADMIN_PASSWORD,
        rememberMe: false,
      }),
    });
    expect(adminLogin.status).toBe(200);
    const adminBody = (await adminLogin.json()) as {
      accessToken: string;
      user: { role: string };
    };
    expect(adminBody.user.role).toBe("ADMIN");

    const missingOrder = await fetch(
      `${baseUrl}/admin/orders/unknown-order`,
      { headers: { Authorization: `Bearer ${adminBody.accessToken}` } },
    );
    expect(missingOrder.status).toBe(404);
    expect(await missingOrder.json()).toMatchObject({
      message: "Order not found",
      code: "NOT_FOUND",
    });

    const stats = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminBody.accessToken}` },
    });
    expect(stats.status).toBe(200);

    await prisma.user.delete({ where: { email: customerEmail } });
  });
  it("supports product filtering, sorting, and single product lookup", async () => {
    const listRes = await fetch(
      `${baseUrl}/products?category=Ceramics&sort=price-asc`,
    );
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as {
      items: Array<{
        category: string;
        slug: string;
        price: number;
        images: Array<{ src: string; position: number }>;
      }>;
      total: number;
    };
    expect(listBody.total).toBe(5);
    expect(listBody.items.every((p) => p.category === "Ceramics")).toBe(true);
    expect(listBody.items[0].price).toBe(79_900);
    expect(Number.isSafeInteger(listBody.items[0].price)).toBe(true);
    expect(listBody.items[0].images).toHaveLength(3);
    expect(listBody.items[0].images.map((image) => image.position)).toEqual([0, 1, 2]);
    expect(listBody.items[0].images.every((image) => image.src.startsWith("/images/products/"))).toBe(true);
    expect(listBody.items[0].price).toBeLessThanOrEqual(
      listBody.items[1].price,
    );

    const rupeeFilterRes = await fetch(
      `${baseUrl}/products?category=Objects&maxPrice=1000`,
    );
    expect(rupeeFilterRes.status).toBe(200);
    const rupeeFiltered = (await rupeeFilterRes.json()) as {
      items: Array<{ price: number }>;
    };
    expect(rupeeFiltered.items.every((item) => item.price <= 100_000)).toBe(true);

    const detailRes = await fetch(`${baseUrl}/products/koto-stoneware-carafe`);
    expect(detailRes.status).toBe(200);
    const detail = (await detailRes.json()) as {
      name: string;
      price: number;
      images: Array<{ src: string }>;
    };
    expect(detail.name).toBe("Kashi Surahi");
    expect(detail.price).toBe(149_900);
    expect(detail.images).toHaveLength(3);
  });

  it("registers, rotates httpOnly refresh tokens, merges guest cart, and places atomic order", async () => {
    const uniqueEmail = `test-${Date.now()}@veloura.com`;

    // 1. Register
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Maya Lin",
        email: uniqueEmail,
        password: "password123",
      }),
    });
    expect(regRes.status).toBe(201);
    const cookie = extractRefreshCookie(regRes);
    expect(cookie).toContain("veloura_rt=");

    // 2. Refresh session (rotates cookie)
    const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    expect(refreshRes.status).toBe(200);
    const rotatedCookie = extractRefreshCookie(refreshRes);
    expect(rotatedCookie).not.toBe(cookie);

    // 3. Login with guestItems -> merges into DB cart
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: uniqueEmail,
        password: "password123",
        guestItems: [{ variantId: "v_mug_sand", quantity: 2 }],
      }),
    });
    expect(loginRes.status).toBe(200);
    const { accessToken } = (await loginRes.json()) as { accessToken: string };

    // 4. Apply promo code ATELIER10
    const promoRes = await fetch(`${baseUrl}/cart/promo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ code: "ATELIER10" }),
    });
    expect(promoRes.status).toBe(200);
    const cartBody = (await promoRes.json()) as {
      items: Array<{ variantId: string; quantity: number }>;
      totals: { subtotal: number; discount: number };
    };
    expect(cartBody.items).toHaveLength(1);
    expect(cartBody.totals.subtotal).toBe(159_800);
    expect(cartBody.totals.discount).toBe(15_980);

    // 5. Place atomic order -> decrements stock and clears cart
    const variantBefore = await prisma.productVariant.findUniqueOrThrow({
      where: { id: "v_mug_sand" },
    });

    const orderRes = await fetch(`${baseUrl}/account/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        deliveryMethod: "standard",
        shippingAddress: {
          fullName: "Maya Lin",
          phone: "+1 415 555 0199",
          line1: "100 Market St",
          city: "San Francisco",
          state: "CA",
          postalCode: "94105",
          country: "United States",
        },
        promoCode: "ATELIER10",
      }),
    });
    expect(orderRes.status).toBe(201);
    const { order } = (await orderRes.json()) as {
      order: {
        id: string;
        status: string;
        paymentMethod: string;
        totals: {
          discount: number;
          subtotal: number;
          shipping: number;
          tax: number;
          total: number;
        };
      };
    };
    expect(order.id).toMatch(/^VLR-/);
    expect(order.totals.discount).toBe(15_980);
    expect(order.totals.subtotal).toBe(159_800);
    expect(order.totals.shipping).toBe(9_900);
    expect(order.totals.tax).toBe(0);
    expect(order.totals.total).toBe(153_720);
    expect(order.paymentMethod).toBe("COD");
    expect(order.status).toBe("PLACED");

    const outsiderEmail = `outsider-${Date.now()}@example.test`;
    const outsiderRegister = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Order Outsider",
        email: outsiderEmail,
        password: "another-test-password",
      }),
    });
    expect(outsiderRegister.status).toBe(201);
    const outsiderBody = (await outsiderRegister.json()) as {
      accessToken: string;
    };
    const privateOrder = await fetch(
      `${baseUrl}/account/orders/${encodeURIComponent(order.id)}`,
      { headers: { Authorization: `Bearer ${outsiderBody.accessToken}` } },
    );
    expect(privateOrder.status).toBe(404);
    await prisma.user.delete({ where: { email: outsiderEmail } });

    const authHeaders = { Authorization: `Bearer ${accessToken}` };
    const cartAfterOrderRes = await fetch(`${baseUrl}/cart`, {
      headers: authHeaders,
    });
    expect(cartAfterOrderRes.status).toBe(200);
    const cartAfterOrder = (await cartAfterOrderRes.json()) as {
      items: unknown[];
      promoCode: string;
    };
    expect(cartAfterOrder.items).toHaveLength(0);
    expect(cartAfterOrder.promoCode).toBe("");

    const orderHistoryRes = await fetch(`${baseUrl}/account/orders`, {
      headers: authHeaders,
    });
    expect(orderHistoryRes.status).toBe(200);
    const orderHistory = (await orderHistoryRes.json()) as {
      orders: Array<{ id: string; status: string }>;
    };
    expect(orderHistory.orders).toContainEqual(
      expect.objectContaining({ id: order.id, status: "PLACED" }),
    );

    const orderDetailRes = await fetch(
      `${baseUrl}/account/orders/${encodeURIComponent(order.id)}`,
      { headers: authHeaders },
    );
    expect(orderDetailRes.status).toBe(200);
    expect(await orderDetailRes.json()).toMatchObject({
      order: { id: order.id, status: "PLACED" },
    });

    const variantAfter = await prisma.productVariant.findUniqueOrThrow({
      where: { id: "v_mug_sand" },
    });
    expect(variantAfter.stock).toBe(variantBefore.stock - 2);

    const cancelUrl = `${baseUrl}/account/orders/${encodeURIComponent(order.id)}/cancel`;
    const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: TEST_ADMIN_EMAIL,
        password: TEST_ADMIN_PASSWORD,
      }),
    });
    expect(adminLoginRes.status).toBe(200);
    const { accessToken: adminAccessToken } = (await adminLoginRes.json()) as {
      accessToken: string;
    };

    const cancellationRequests = await Promise.all([
      fetch(cancelUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch(`${baseUrl}/admin/orders/${encodeURIComponent(order.id)}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminAccessToken}`,
        },
        body: JSON.stringify({ status: "CANCELLED" }),
      }),
    ]);
    expect(cancellationRequests.map((response) => response.status).sort()).toEqual([
      200,
      409,
    ]);
    const repeatedCancelRes = await fetch(
      `${baseUrl}/account/orders/${encodeURIComponent(order.id)}/cancel`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    expect(repeatedCancelRes.status).toBe(409);

    const restoredVariant = await prisma.productVariant.findUniqueOrThrow({
      where: { id: "v_mug_sand" },
    });
    expect(restoredVariant.stock).toBe(variantBefore.stock);

    // Restore stock & clean up test user
    await prisma.productVariant.update({
      where: { id: "v_mug_sand" },
      data: { stock: variantBefore.stock },
    });
    await prisma.user.delete({ where: { email: uniqueEmail } });
  });
});
