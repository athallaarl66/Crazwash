// tests/order-quantity-guard.test.ts
//
// The quantity guard runs before the first database call, so this case needs no
// reachable database: the client is constructed from a placeholder URL and is never
// queried because the invalid input is rejected first.
import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ??= "postgresql://user:***@localhost:5432/placeholder";

test("a non-positive or fractional quantity is rejected before the database is touched", async () => {
  const { createOrder, InvalidServiceSelectionError } = await import(
    "../lib/orderService"
  );

  for (const shoesQty of [0, -2, 1.5, Number.NaN]) {
    await assert.rejects(
      createOrder({
        customerName: "Verify Quantity Guard",
        customerPhone: "081200000002",
        address: "Jl. Verification No. 2",
        services: [{ serviceId: 1, shoesQty }],
      }),
      InvalidServiceSelectionError,
      `shoesQty ${shoesQty} was accepted`,
    );
  }
});

test("a non-positive service id is rejected before the database is touched", async () => {
  const { createOrder, InvalidServiceSelectionError } = await import(
    "../lib/orderService"
  );

  for (const serviceId of [0, -1, Number.NaN]) {
    await assert.rejects(
      createOrder({
        customerName: "Verify Service Guard",
        customerPhone: "081200000003",
        address: "Jl. Verification No. 3",
        services: [{ serviceId, shoesQty: 1 }],
      }),
      InvalidServiceSelectionError,
      `serviceId ${serviceId} was accepted`,
    );
  }
});
