// app/api/admin/service/route.ts
import { NextRequest, NextResponse } from "next/server";
import { handleAPIError, requireAdmin } from "@/lib/api-error-handler";
import { logAudit } from "@/lib/audit";
import * as productService from "@/lib/productService";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);
    const search = searchParams.get("q") ?? undefined;

    const result = await productService.getProductsPage({ page, limit, search });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return handleAPIError(error);
  }
}

// ✅ POST /api/admin/products - CREATE PRODUCT (ADMIN)
export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAdmin();
    const body = await req.json();
    const product = await productService.createProduct(body);

    await logAudit({
      userId: user.id,
      userEmail: user.email ?? "",
      userRole: user.role,
      action: "PRODUCT_CREATED",
      entity: "Product",
      entityId: String(product.id),
      changes: { after: { name: product.name, price: product.price } },
    });

    return NextResponse.json(
      {
        success: true,
        data: product,
        message: "Service created successfully",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("❌ Create product API error:", error);

    // Handle duplicate name error
    if (
      error instanceof Error &&
      (error.message.includes("already exists") ||
        (error as { code?: string }).code === "P2002")
    ) {
      return NextResponse.json(
        { success: false, error: "Service name already exists" },
        { status: 409 },
      );
    }

    return handleAPIError(error);
  }
}
