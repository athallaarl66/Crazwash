"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, FilterX, Filter } from "lucide-react";
import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from "@/lib/constants";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Both option lists come from the canonical definitions in lib/constants.ts, so the
// filter offers exactly the statuses and payment states the data model defines. The
// status filter used to list five of the seven statuses with its own labels.
const STATUS_OPTIONS = [
  { value: "ALL", label: "Semua Status" },
  ...ORDER_STATUS_OPTIONS,
];

const PAYMENT_OPTIONS = [
  { value: "ALL", label: "Semua Pembayaran" },
  ...PAYMENT_STATUS_OPTIONS,
];

export default function OrderFilters() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [searchValue, setSearchValue] = useState(urlSearch);

  // The header search can change the query too, so the field follows the URL.
  useEffect(() => {
    setSearchValue(urlSearch);
  }, [urlSearch]);

  function updateParam(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    if (!value || value === "ALL") params.delete(key);
    else params.set(key, value);

    router.push(`/admin/orders?${params.toString()}`);
  }

  // Typing should not fire a round trip per keystroke.
  useEffect(() => {
    if (searchValue === urlSearch) return;

    const timer = setTimeout(() => {
      updateParam("search", searchValue.trim() || undefined);
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue, urlSearch]);

  const handleSearch = (value: string) => {
    setSearchValue(value);
  };

  const clearFilters = () => {
    router.push("/admin/orders");
    setSearchValue("");
  };

  const currentPayment = searchParams.get("payment") as PaymentStatus | null;
  const currentStatus = searchParams.get("status") as OrderStatus | null;

  const hasActiveFilters =
    searchParams.get("search") ||
    searchParams.get("payment") ||
    searchParams.get("status");

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={t("Cari order ID, nama, atau telepon...")}
            value={searchValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            <span>{t("Filter:")}</span>
          </div>

          <Select
            value={currentPayment || "ALL"}
            onValueChange={(value) => updateParam("payment", value)}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={t("Pembayaran")} />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={currentStatus || "ALL"}
            onValueChange={(value) => updateParam("status", value)}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={t("Status Order")} />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t(option.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-9"
            >
              <FilterX className="h-4 w-4 mr-2" />
              {t("Clear")}
            </Button>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {searchParams.get("search") && (
            <div className="inline-flex items-center gap-1 px-3 py-1 text-caption bg-chart-1/10 text-chart-1 rounded-full">
              <Search className="h-3 w-3" />
              {t('Search: "{query}"', {
                query: searchParams.get("search") ?? "",
              })}
            </div>
          )}
          {currentPayment && (
            <div className="inline-flex items-center gap-1 px-3 py-1 text-caption bg-success/10 text-success rounded-full">
              {t("Payment:")}{" "}
              {t(PAYMENT_OPTIONS.find((o) => o.value === currentPayment)?.label ?? "")}
            </div>
          )}
          {currentStatus && (
            <div className="inline-flex items-center gap-1 px-3 py-1 text-caption bg-chart-2/10 text-chart-2 rounded-full">
              {t("Status:")}{" "}
              {t(STATUS_OPTIONS.find((o) => o.value === currentStatus)?.label ?? "")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
