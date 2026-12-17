// app/admin/orders/components/OrdersClient.tsx
"use client";

import OrdersTable from "./OrdersTable";
import OrderFilters from "./OrderFilters";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import type { OrderWithServices } from "@/lib/orderService";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { FadeIn } from "@/components/motion/FadeIn";

export default function OrdersClient({
  orders,
  page,
  totalPages,
}: {
  orders: OrderWithServices[];
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();

  function setPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.push(`/admin/orders?${params.toString()}`);
  }

  return (
    <FadeIn className="space-y-6">
      <OrderFilters />

      <OrdersTable orders={orders} />

      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          {t("Prev")}
        </Button>

        <span className="text-body-sm text-muted-foreground">
          {t("Page {page} of {totalPages}", { page, totalPages })}
        </span>

        <Button
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
        >
          {t("Next")}
        </Button>
      </div>
    </FadeIn>
  );
}
