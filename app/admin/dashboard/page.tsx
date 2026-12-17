// app/admin/dashboard/page.tsx
"use client";

import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Wallet,
  ShoppingBag,
  Users,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import StatCard from "./components/StatsCard";
import TopProducts from "./components/TopProductsTable";
import RevenueBreakdown from "./components/Revenuebreakdown";
import CustomerStats from "./components/Customerstats";
import CategoryBreakdown from "./components/Categorybreakdown";
import SectionHeader from "./components/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { FadeIn } from "@/components/motion/FadeIn";
import Link from "next/link";

// Lazy load heavy charts
const RevenueChart = lazy(() => import("./components/RevenueChart"));
const OrderStatusChart = lazy(() => import("./components/OrderStatusChart"));

interface DashboardData {
  kpis: {
    totalRevenue: { value: number; growth: number };
    totalOrders: { value: number; growth: number };
    totalShoesCleaned: { value: number };
    activeCustomers: { value: number };
    averageOrderValue: { value: number };
  };
  revenueBreakdown: {
    status: string;
    amount: number;
    count: number;
  }[];
  customerStats: {
    total: number;
    new: number;
    returning: number;
    active: number;
  };
  categoryBreakdown: {
    category: string;
    revenue: number;
    orderCount: number;
  }[];
  charts: {
    revenueTrends: { month: string; revenue: number }[];
    statusDistribution: { status: string; count: number }[];
  };
  alerts?: {
    pending: number;
    unpaidWithProof: number;
    ready: number;
    pickupToday: number;
  };
  topProducts: {
    name: string;
    category: string;
    orderCount: number;
    totalShoes: number;
    revenue: number;
  }[];
}

function QueueCard({
  href,
  label,
  count,
}: {
  href: string;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between gap-3 rounded-lg border p-4 transition-colors hover:border-primary ${
        count > 0
          ? "border-primary/40 bg-primary/5 text-foreground"
          : "border-border bg-card text-muted-foreground"
      }`}
    >
      <span className="text-body font-medium">{label}</span>
      <span
        className={`text-h4 font-bold ${count > 0 ? "text-primary" : "text-muted-foreground"}`}
      >
        {count}
      </span>
    </Link>
  );
}

export default function DashboardPage() {
  const { t } = useLocale();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState("30d");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/dashboard?range=${range}`);
      if (!res.ok) throw new Error("Failed to load data");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="container-custom py-8 space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-custom py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t("Error loading dashboard: {error}.", { error })}{" "}
            <button onClick={load} className="underline">
              {t("Retry")}
            </button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!data)
    return (
      <div className="container-custom py-8 text-muted-foreground">
        {t("Data kosong")}
      </div>
    );

  return (
    <FadeIn className="container-custom py-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-h2 text-primary">{t("Dashboard Admin")}</h1>
          <p className="text-muted-foreground">
            {t("Analisis Bisnis Cuci Sepatu")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">{t("7 Hari")}</SelectItem>
              <SelectItem value="30d">{t("30 Hari")}</SelectItem>
              <SelectItem value="90d">{t("90 Hari")}</SelectItem>
              <SelectItem value="6m">{t("6 Bulan")}</SelectItem>
              <SelectItem value="1y">{t("1 Tahun")}</SelectItem>
              <SelectItem value="all">{t("Semua")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {data.alerts && (
        <section className="space-y-3">
          <h2 className="text-h5 text-foreground">{t("Perlu ditangani")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QueueCard
              href="/admin/orders?payment=UNPAID"
              label={t("Bukti bayar menunggu cek")}
              count={data.alerts.unpaidWithProof}
            />
            <QueueCard
              href="/admin/orders?status=PENDING"
              label={t("Menunggu")}
              count={data.alerts.pending}
            />
            <QueueCard
              href="/admin/orders?status=READY"
              label={t("Siap Diambil")}
              count={data.alerts.ready}
            />
            <QueueCard
              href="/admin/orders?status=CONFIRMED"
              label={t("Pickup hari ini")}
              count={data.alerts.pickupToday}
            />
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title={t("Total Penjualan")}
          value={formatCurrency(data.kpis.totalRevenue.value)}
          subtitle={t("{orders} order • {shoes} sepatu dicuci", {
            orders: data.kpis.totalOrders.value,
            shoes: data.kpis.totalShoesCleaned.value,
          })}
          growth={data.kpis.totalRevenue.growth}
          icon={<Wallet className="h-4 w-4" />}
          variant="success"
        />
        <StatCard
          title={t("Total Pesanan")}
          value={data.kpis.totalOrders.value}
          subtitle={t("Rata-rata {avg} sepatu/order", {
            avg: (
              data.kpis.totalShoesCleaned.value / data.kpis.totalOrders.value || 0
            ).toFixed(1),
          })}
          growth={data.kpis.totalOrders.growth}
          icon={<ShoppingBag className="h-4 w-4" />}
          variant="info"
        />
        <StatCard
          title={t("Pelanggan Aktif")}
          value={data.kpis.activeCustomers.value}
          subtitle={t("dari {total} total pelanggan", {
            total: data.customerStats.total,
          })}
          icon={<Users className="h-4 w-4" />}
          variant="default"
        />
        <StatCard
          title={t("Rata-rata Pesanan")}
          value={formatCurrency(data.kpis.averageOrderValue.value)}
          subtitle={t("Per {orders} order", {
            orders: data.kpis.totalOrders.value,
          })}
          icon={<TrendingUp className="h-4 w-4" />}
          variant="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <RevenueChart
            data={data.charts.revenueTrends}
            formatCurrency={formatCurrency}
          />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <OrderStatusChart data={data.charts.statusDistribution} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueBreakdown
          data={data.revenueBreakdown}
          formatCurrency={formatCurrency}
        />
        <CustomerStats data={data.customerStats} />
      </div>

      <SectionHeader title={t("Layanan Terlaris")} />
      <TopProducts data={data.topProducts} />

      <SectionHeader title={t("Breakdown per Kategori")} />
      <CategoryBreakdown
        data={data.categoryBreakdown}
        formatCurrency={formatCurrency}
      />
    </FadeIn>
  );
}
