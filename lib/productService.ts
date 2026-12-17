// lib/productService.ts
import { prisma } from "./prisma";
import { Product, ProductCategory } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import {
  SERVICE_DURATION_MAX_DAYS,
  SERVICE_DURATION_MIN_DAYS,
  SERVICE_DURATION_RANGE_LABEL,
} from "./constants";

// ============================================
// TYPES
// ============================================

export interface ProductInput {
  name: string;
  description?: string | null;
  price: number | string | Decimal;
  category: ProductCategory;
  duration: number;
  isActive?: boolean;
}

export interface UpdateProductInput extends Partial<ProductInput> {
  id: number;
}

export type SerializedProduct = Omit<Product, "price"> & {
  price: string; // Decimal to string for JSON
};

/**
 * Narrowings of the generated model for the surfaces that read products. Each one
 * is derived from the Prisma model, so a schema change that removes a field - the
 * `stock` field the hand-written types kept for months - fails the typecheck here
 * instead of drifting silently.
 */
type ProductBase = Pick<Product, "id" | "name" | "description" | "category">;

/** The order flow receives prices already converted to numbers. */
export type ProductWithNumericPrice = ProductBase & { price: number };

/** The public services page renders the catalogue, price as serialized. */
export type ServiceCatalogItem = ProductBase & { price: string; duration: number };

/** One row of the admin services console. */
export type ProductListItem = ServiceCatalogItem & {
  isActive: boolean;
  createdAt: string;
};

/** What the admin edit form is initialized with. */
export type ProductFormData = Omit<ProductListItem, "createdAt">;

// ============================================
// UTILITIES
// ============================================

function serializeProduct(product: Product): SerializedProduct {
  return {
    ...product,
    price: product.price.toString(),
  };
}

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}

/**
 * A service's duration is stored in days on every surface. Anything that is not a
 * whole number of days inside the supported range is refused with a message that
 * names the field and the accepted range, so an operator can act on it.
 */
export function parseDurationDays(value: unknown): number {
  if (value === null || value === undefined || value === "") {
    throw new Error(
      `Duration is required: enter a whole number between ${SERVICE_DURATION_MIN_DAYS} and ${SERVICE_DURATION_MAX_DAYS} days.`,
    );
  }

  const duration = Number(value);

  if (
    !Number.isInteger(duration) ||
    duration < SERVICE_DURATION_MIN_DAYS ||
    duration > SERVICE_DURATION_MAX_DAYS
  ) {
    throw new Error(
      `Invalid duration: enter a whole number between ${SERVICE_DURATION_MIN_DAYS} and ${SERVICE_DURATION_MAX_DAYS} days.`,
    );
  }

  return duration;
}

// ============================================
// PUBLIC FUNCTIONS (for customers)
// ============================================

export async function getActiveProducts(): Promise<SerializedProduct[]> {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      deletedAt: null,
    },
    orderBy: { name: "asc" },
  });

  return products.map(serializeProduct);
}

export async function getProductById(
  id: number,
): Promise<SerializedProduct | null> {
  const product = await prisma.product.findUnique({
    where: {
      id,
      deletedAt: null,
    },
  });

  return product ? serializeProduct(product) : null;
}

// ============================================
// ADMIN FUNCTIONS (for admin panel)
// ============================================

export async function getAllProducts(): Promise<SerializedProduct[]> {
  const products = await prisma.product.findMany({
    where: {
      deletedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  return products.map(serializeProduct);
}

export async function createProduct(
  data: ProductInput,
): Promise<SerializedProduct> {
  // Validate required fields
  if (!data.name || !data.price || !data.category) {
    throw new Error(
      "Name, price, category, and duration are required",
    );
  }

  // The declared unit is days; an out-of-range or missing value never reaches storage.
  const duration = parseDurationDays(data.duration);

  // Validate category
  if (!Object.values(ProductCategory).includes(data.category)) {
    throw new Error(
      `Invalid category. Choose: ${Object.values(ProductCategory).join(", ")}`,
    );
  }

  const product = await prisma.product.create({
    data: {
      name: data.name.trim(),
      slug: generateSlug(data.name),
      description: data.description?.trim() || null,
      price: new Decimal(data.price),
      category: data.category,
      duration,
      isActive: data.isActive ?? true,
    },
  });

  return serializeProduct(product);
}

export async function updateProduct(
  data: UpdateProductInput,
): Promise<SerializedProduct> {
  const existing = await prisma.product.findFirst({
    where: { id: data.id, deletedAt: null },
  });

  if (!existing) {
    throw new Error("Product not found");
  }

  const updateData: any = {};

  // A rename has to move the slug with it.
  if (data.name !== undefined) {
    updateData.name = data.name.trim();
    updateData.slug = generateSlug(data.name);
  }
  if (data.description !== undefined)
    updateData.description = data.description?.trim() || null;
  if (data.price !== undefined) updateData.price = new Decimal(data.price);
  if (data.category !== undefined) updateData.category = data.category;
  if (data.duration !== undefined)
    updateData.duration = parseDurationDays(data.duration);
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  const product = await prisma.product.update({
    where: { id: data.id },
    data: updateData,
  });

  return serializeProduct(product);
}

export async function softDeleteProduct(id: number): Promise<void> {
  const existing = await prisma.product.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new Error("Product not found");
  }

  await prisma.product.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isActive: false,
    },
  });
}

export async function bulkSoftDeleteProducts(ids: number[]): Promise<void> {
  await prisma.product.updateMany({
    where: { id: { in: ids }, deletedAt: null },
    data: {
      deletedAt: new Date(),
      isActive: false,
    },
  });
}

export async function toggleProductStatus(
  id: number,
): Promise<SerializedProduct> {
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  const updated = await prisma.product.update({
    where: { id },
    data: { isActive: !product.isActive },
  });

  return serializeProduct(updated);
}

// Statistics
export async function getProductStats() {
  const [total, active, inactive] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.product.count({ where: { deletedAt: null, isActive: true } }),
    prisma.product.count({ where: { deletedAt: null, isActive: false } }),
  ]);

  return { total, active, inactive };
}
