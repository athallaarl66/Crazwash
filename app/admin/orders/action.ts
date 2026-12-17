// app/admin/orders/action.ts
"use server";

import { updateOrderStatus } from "@/lib/orderService";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/api-error-handler";
import { logAudit } from "@/lib/audit";

type Guarded = Awaited<ReturnType<typeof requireAdmin>>;

/** Every action re-authorizes against the stored account, then logs the change. */
async function authorize(): Promise<
  { admin: Guarded } | { success: false; error: string }
> {
  try {
    return { admin: await requireAdmin() };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unauthorized",
    };
  }
}

async function audit(
  admin: Guarded,
  action: "ORDER_STATUS_CHANGED" | "ORDER_UPDATED" | "ORDER_CANCELLED",
  orderId: number,
  after: Record<string, unknown>,
) {
  await logAudit({
    userId: admin.user.id,
    userEmail: admin.user.email ?? "",
    userRole: admin.user.role,
    action,
    entity: "Order",
    entityId: String(orderId),
    changes: { after },
  });
}

export async function updateOrderStatusAction(
  orderId: number,
  status: OrderStatus,
) {
  const guard = await authorize();
  if ("success" in guard) return guard;
  const { admin } = guard;

  try {
    await updateOrderStatus(orderId, status);
    await audit(
      admin,
      status === "CANCELLED" ? "ORDER_CANCELLED" : "ORDER_STATUS_CHANGED",
      orderId,
      { status },
    );
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (err: any) {
    console.error("Failed to update order status:", err);
    return { success: false, error: "Gagal update status" };
  }
}

export async function updatePaymentStatusAction(
  orderId: number,
  status: PaymentStatus,
) {
  const guard = await authorize();
  if ("success" in guard) return guard;
  const { admin } = guard;

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus: status },
    });
    await audit(admin, "ORDER_UPDATED", orderId, { paymentStatus: status });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (err: any) {
    console.error("Failed to update payment status:", err);
    return { success: false, error: "Failed to update payment status" };
  }
}

export async function cancelOrderAction(orderId: number) {
  return updateOrderStatusAction(orderId, "CANCELLED");
}

export async function confirmOrderAction(orderId: number) {
  return updateOrderStatusAction(orderId, "CONFIRMED");
}

export async function completeOrderAction(orderId: number) {
  return updateOrderStatusAction(orderId, "COMPLETED");
}

export async function markAsPaidAction(orderId: number) {
  return updatePaymentStatusAction(orderId, "PAID");
}

export async function markAsUnpaidAction(orderId: number) {
  return updatePaymentStatusAction(orderId, "UNPAID");
}

const NOTES_MAX = 1000;
const PROOF_MAX = 500;

/** Operator-maintained fields: internal note and the payment-proof reference. */
export async function updateOrderNotesAction(
  orderId: number,
  input: { adminNotes: string; paymentProof: string },
) {
  const guard = await authorize();
  if ("success" in guard) return guard;
  const { admin } = guard;

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return { success: false, error: "Invalid order" };
  }

  const adminNotes = (input?.adminNotes ?? "").trim();
  const paymentProof = (input?.paymentProof ?? "").trim();

  if (adminNotes.length > NOTES_MAX) {
    return { success: false, error: `Internal note is limited to ${NOTES_MAX} characters` };
  }
  if (paymentProof.length > PROOF_MAX) {
    return { success: false, error: `Payment proof reference is limited to ${PROOF_MAX} characters` };
  }

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        adminNotes: adminNotes || null,
        paymentProof: paymentProof || null,
      },
    });
    await audit(admin, "ORDER_UPDATED", orderId, { adminNotes, paymentProof });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (err: any) {
    console.error("Failed to update order notes:", err);
    return { success: false, error: "Failed to save order notes" };
  }
}
