// app/api/admin/service/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminGuardResponse } from "@/lib/api-error-handler";
import * as productService from "@/lib/productService";

export async function GET(req: NextRequest) {
  const denied = await adminGuardResponse();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);
    const search = searchParams.get("q") ?? undefined;

    const result = await productService.getProductsPage({ page, limit, search });
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("GET Admin Products Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch products" },
      { status: 500 },
    );
  }
}

// ✅ POST /api/admin/products - CREATE PRODUCT (ADMIN)
export async function POST(req: NextRequest) {
  const denied = await adminGuardResponse();
  if (denied) return denied;

  try {
    const body = await req.json();
    const product = await productService.createProduct(body);

    return NextResponse.json(
      {
        success: true,
        data: product,
        message: "Service created successfully",
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("❌ Create product API error:", error);

    // Handle duplicate name error
    if (error.message.includes("already exists") || error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Service name already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 400 },
    );
  }
}
