// app/api/admin/service/bulk-delete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { handleAPIError, requireAdmin } from "@/lib/api-error-handler";
import { logAudit } from "@/lib/audit";
import * as productService from "@/lib/productService";

export async function DELETE(req: NextRequest) {
  try {
    const { user } = await requireAdmin();

    const body = await req.json();
    const ids: unknown = body?.ids;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => Number.isInteger(id) && id > 0)
    ) {
      return NextResponse.json(
        { success: false, error: "ids must be a non-empty list of positive integers" },
        { status: 400 },
      );
    }

    await productService.bulkSoftDeleteProducts(ids as number[]);

    await logAudit({
      userId: user.id,
      userEmail: user.email ?? "",
      userRole: user.role,
      action: "PRODUCT_DELETED",
      entity: "Product",
      entityId: ids.join(","),
    });

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
