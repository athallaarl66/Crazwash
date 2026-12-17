// app/admin/service/[id]/ProductStatusToggle.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EyeOff, Eye, Loader2 } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Toggles a service between active and hidden straight from the detail page. */
export default function ProductStatusToggle({
  productId,
  isActive,
}: {
  productId: number;
  isActive: boolean;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    setError("");
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/service/${productId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !isActive }),
        });

        if (!res.ok) {
          toast.error(t("Gagal mengubah status layanan"));
          return;
        }

        toast.success(isActive ? t("Layanan dinonaktifkan") : t("Layanan diaktifkan"));
        router.refresh();
      } catch {
        setError(t("Gagal mengubah status layanan: koneksi bermasalah"));
        toast.error(t("Gagal mengubah status layanan: koneksi bermasalah"));
      }
    });
  }

  return (
    <Button
      variant="outline"
      onClick={toggle}
      disabled={pending}
      aria-busy={pending}
      className={
        isActive
          ? "w-full justify-start gap-3 h-12 text-destructive hover:text-destructive hover:bg-destructive/10"
          : "w-full justify-start gap-3 h-12"
      }
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isActive ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
      <div className="text-left">
        <p className="font-medium">
          {isActive ? t("Nonaktifkan") : t("Aktifkan")}
        </p>
        <p className="text-caption text-muted-foreground">
          {isActive
            ? t("Sembunyikan dari pelanggan")
            : t("Tampilkan lagi ke pelanggan")}
        </p>
      </div>
      {error && <span className="sr-only">{error}</span>}
    </Button>
  );
}
