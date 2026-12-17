// app/api/admin/service/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { handleAPIError, requireAdmin } from "@/lib/api-error-handler";
import { logAudit } from "@/lib/audit";
import * as productService from "@/lib/productService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();

    const { id } = await params;
    const productId = Number(id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    const product = await productService.getProductById(productId);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}

// ✅ PATCH /api/admin/products/[id] - UPDATE PRODUCT
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { user } = await requireAdmin();

    const { id } = await params;
    const productId = Number(id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const product = await productService.updateProduct({
      ...body,
      id: productId,
    });

    await logAudit({
      userId: user.id,
      userEmail: user.email ?? "",
      userRole: user.role,
      action: "PRODUCT_UPDATED",
      entity: "Product",
      entityId: String(productId),
      changes: { after: { name: product.name, price: product.price } },
    });

    return NextResponse.json({
      success: true,
      data: product,
      message: "Service updated successfully",
    });
  } catch (error) {
    return handleAPIError(error);
  }
}

// ✅ DELETE /api/admin/products/[id] - SOFT DELETE
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { user } = await requireAdmin();

    const { id } = await params;
    const productId = Number(id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    await productService.softDeleteProduct(productId);

    await logAudit({
      userId: user.id,
      userEmail: user.email ?? "",
      userRole: user.role,
      action: "PRODUCT_DELETED",
      entity: "Product",
      entityId: String(productId),
    });

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
