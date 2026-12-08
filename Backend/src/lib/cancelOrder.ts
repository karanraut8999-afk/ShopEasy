import type { Prisma } from "@prisma/client";
import { AppError } from "./errors";

/**
 * Claims a PLACED order once and restores its reserved stock in the same
 * transaction. The conditional update is the concurrency guard: only one
 * cancellation request can change the order from PLACED to CANCELLED.
 */
export async function cancelOrderAndRestoreStock(
  tx: Prisma.TransactionClient,
  orderId: string,
) {
  const claim = await tx.order.updateMany({
    where: {
      id: orderId,
      status: "PLACED",
      stockRestored: false,
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      stockRestored: true,
    },
  });

  if (claim.count !== 1) {
    throw new AppError(
      "This order can no longer be cancelled.",
      409,
      "CANCELLATION_NOT_ALLOWED",
    );
  }

  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const item of items) {
    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: { increment: item.quantity } },
    });
  }

  return tx.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true },
  });
}
