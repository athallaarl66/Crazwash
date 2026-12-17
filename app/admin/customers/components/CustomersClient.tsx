// app/admin/customers/components/CustomersClient.tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search } from "lucide-react";
import CustomersTable from "./CustomerTable";
import { Customer } from "../types";
import ExportButton from "@/components/ui/export-button";
import { formatCurrency } from "@/lib/utils";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { FadeIn } from "@/components/motion/FadeIn";

export default function CustomersClient({
  customers,
  allCustomers,
  page,
  totalPages,
  summary,
  query,
}: {
  customers: Customer[];
  allCustomers: Customer[];
  page: number;
  totalPages: number;
  summary: {
    totalCustomers: number;
    totalOrders: number;
    totalRevenue: number;
  };
  query: string;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(query);

  function navigate(nextPage: number, nextQuery: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    else params.delete("q");

    if (nextPage > 1) params.set("page", String(nextPage));
    else params.delete("page");

    const suffix = params.toString();
    router.push(`/admin/customers${suffix ? `?${suffix}` : ""}`);
  }

  return (
    <FadeIn className="space-y-6">
      <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
        <div>
          <h1 className="text-h2 text-primary">{t("Customers")}</h1>
          <p className="text-muted-foreground">
            {t("Kelola data pelanggan dan riwayat pembelian")}
          </p>
        </div>

        <ExportButton
          data={allCustomers}
          filename={`customers_${new Date().toISOString().split("T")[0]}`}
          type="customers"
        />
      </div>

      <form
        className="flex gap-2 max-w-md"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(1, search);
        }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("Cari customer (nama, email, telepon)...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button type="submit" variant="outline">
          {t("Cari")}
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-custom">
          <CardContent className="pt-6">
            <p className="text-body-sm font-medium text-muted-foreground">
              {t("Total Customers")}
            </p>
            <p className="text-2xl font-bold text-primary">
              {summary.totalCustomers}
            </p>
          </CardContent>
        </Card>
        <Card className="card-custom">
          <CardContent className="pt-6">
            <p className="text-body-sm font-medium text-muted-foreground">
              {t("Total Orders")}
            </p>
            <p className="text-2xl font-bold text-primary">
              {summary.totalOrders}
            </p>
          </CardContent>
        </Card>
        <Card className="card-custom">
          <CardContent className="pt-6">
            <p className="text-body-sm font-medium text-muted-foreground">
              {t("Total Revenue")}
            </p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(summary.totalRevenue)}
            </p>
          </CardContent>
        </Card>
      </div>

      <CustomersTable customers={customers} />

      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => navigate(page - 1, query)}
        >
          {t("Prev")}
        </Button>

        <span className="text-body-sm text-muted-foreground">
          {t("Page {page} of {totalPages}", { page, totalPages })}
        </span>

        <Button
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => navigate(page + 1, query)}
        >
          {t("Next")}
        </Button>
      </div>
    </FadeIn>
  );
}
