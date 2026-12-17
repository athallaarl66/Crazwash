// app/admin/service/ProductsTable.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "sonner";
import { Edit, MoreVertical, Trash2, Eye, EyeOff } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_LABELS, formatDuration } from "@/lib/constants";
import type { ProductListItem } from "@/lib/productService";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface ProductsTableProps {
  products: ProductListItem[];
  onRefresh?: () => void;
  selected?: number[];
  setSelected?: (ids: number[]) => void;
}

export default function ProductsTable({
  products,
  onRefresh,
  selected = [],
  setSelected,
}: ProductsTableProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    productId: number | null;
    productName: string;
  }>({ open: false, productId: null, productName: "" });
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);

  const handleDelete = async () => {
    if (!deleteDialog.productId) return;
    try {
      const res = await fetch(`/api/admin/service/${deleteDialog.productId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success(t("Layanan dihapus"));
        onRefresh?.();
        setDeleteDialog({ open: false, productId: null, productName: "" });
      } else {
        toast.error(t("Gagal menghapus layanan"));
      }
    } catch {
      toast.error(t("Gagal menghapus layanan: koneksi bermasalah"));
    }
  };

  const handleToggleStatus = async (id: number, status: boolean) => {
    try {
      const res = await fetch(`/api/admin/service/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !status }),
      });
      if (res.ok) {
        toast.success(
          status ? t("Layanan dinonaktifkan") : t("Layanan diaktifkan"),
        );
        onRefresh?.();
      } else {
        toast.error(t("Gagal mengubah status layanan"));
      }
    } catch {
      toast.error(t("Gagal mengubah status layanan: koneksi bermasalah"));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setSelected?.(checked ? products.map((p) => p.id) : []);
  };

  const handleSelect = (id: number, checked: boolean) => {
    setSelected?.(
      checked ? [...selected, id] : selected.filter((s) => s !== id),
    );
  };

  const handleBulkDelete = async () => {
    if (!selected.length) return;
    setBulkDialogOpen(false);

    try {
      const res = await fetch("/api/admin/service/bulk-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selected }),
      });

      // The response decides the outcome: the console used to refresh as if the
      // operation had succeeded whatever came back.
      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.success) {
        toast.error(
          t("Gagal menghapus layanan terpilih: {error}", {
            error: result?.error ?? t("error {status}", { status: res.status }),
          }),
        );
        return;
      }

      toast.success(
        t("{count} layanan dihapus", { count: selected.length }),
      );
      onRefresh?.();
      setSelected?.([]);
    } catch {
      toast.error(t("Gagal menghapus layanan terpilih: koneksi bermasalah"));
    }
  };

  return (
    <>
      {selected.length > 0 && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-body-sm text-muted-foreground">
            {t("{count} dipilih", { count: selected.length })}
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setBulkDialogOpen(true)}
          >
            {t("Hapus")}
          </Button>
        </div>
      )}

      <div className="rounded-lg border overflow-x-auto">
        <table className="w-full text-body-sm">
          <thead className="bg-muted">
            <tr>
              {setSelected && (
                <th className="p-3">
                  <Checkbox
                    checked={
                      selected.length === products.length && products.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              <th className="text-left p-3 font-medium text-foreground">
                {t("Nama Layanan")}
              </th>
              <th className="text-left p-3 font-medium text-foreground">
                {t("Kategori")}
              </th>
              <th className="text-left p-3 font-medium text-foreground">
                {t("Harga")}
              </th>
              <th className="text-left p-3 font-medium text-foreground">
                {t("Durasi")}
              </th>
              <th className="text-left p-3 font-medium text-foreground">
                {t("Status")}
              </th>
              <th className="text-left p-3 font-medium text-foreground">
                {t("Dibuat")}
              </th>
              <th className="text-right p-3 font-medium text-foreground">
                {t("Aksi")}
              </th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={setSelected ? 8 : 7}
                  className="p-8 text-center text-muted-foreground text-body"
                >
                  {t("Tidak ada layanan")}
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-t hover:bg-muted/50">
                  {setSelected && (
                    <td className="p-3">
                      <Checkbox
                        checked={selected.includes(product.id)}
                        onCheckedChange={(checked) =>
                          handleSelect(product.id, !!checked)
                        }
                      />
                    </td>
                  )}
                  <td className="p-3">
                    <div className="font-medium text-foreground">
                      {product.name}
                    </div>
                    {product.description && (
                      <div className="text-caption text-muted-foreground truncate max-w-xs">
                        {product.description}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className="border-border">
                      {t(CATEGORY_LABELS[product.category])}
                    </Badge>
                  </td>
                  <td className="p-3 font-medium text-foreground">
                    {formatCurrency(parseFloat(product.price))}
                  </td>
                  <td className="p-3 text-foreground">
                    {t(formatDuration(product.duration))}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant={product.isActive ? "default" : "secondary"}
                      className={
                        product.isActive
                          ? "bg-success text-success-foreground"
                          : "bg-muted text-muted-foreground"
                      }
                    >
                      {product.isActive ? t("Aktif") : t("Nonaktif")}
                    </Badge>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {formatDate(product.createdAt)}
                  </td>
                  <td className="p-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            router.push(`/admin/service/${product.id}`)
                          }
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          {t("Edit")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            handleToggleStatus(product.id, product.isActive)
                          }
                        >
                          {product.isActive ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-2" />
                              {t("Nonaktifkan")}
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-2" />
                              {t("Aktifkan")}
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() =>
                            setDeleteDialog({
                              open: true,
                              productId: product.id,
                              productName: product.name,
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t("Hapus")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={bulkDialogOpen}
        onOpenChange={setBulkDialogOpen}
        title={t("Hapus layanan terpilih?")}
        description={t(
          "{count} layanan akan dihapus dan disembunyikan dari katalog. Tindakan ini tidak bisa dibatalkan dari sini.",
          { count: selected.length },
        )}
        confirmLabel={t("Hapus")}
        destructive
        onConfirm={handleBulkDelete}
      />

      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Hapus Layanan")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('Yakin hapus "{name}"? Gak bisa balik.', {
                name: deleteDialog.productName,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Batal")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              {t("Hapus")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
