// app/api/admin/service/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminGuardResponse } from "@/lib/api-error-handler";
import * as productService from "@/lib/productService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await adminGuardResponse();
  if (denied) return denied;

  try {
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
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch product" },
      { status: 500 },
    );
  }
}

// ✅ PATCH /api/admin/products/[id] - UPDATE PRODUCT
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await adminGuardResponse();
  if (denied) return denied;

  try {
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

    return NextResponse.json({
      success: true,
      data: product,
      message: "Service updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update product" },
      { status: 400 },
    );
  }
}

// ✅ DELETE /api/admin/products/[id] - SOFT DELETE
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await adminGuardResponse();
  if (denied) return denied;

  try {
    const { id } = await params;
    const productId = Number(id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    await productService.softDeleteProduct(productId);

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete product" },
      { status: 400 },
    );
  }
}
