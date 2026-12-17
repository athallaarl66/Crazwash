// app/admin/error.tsx
"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLocale();

  return (
    <div className="container-custom py-16">
      <div className="max-w-md mx-auto card-custom p-8 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
        <h1 className="text-h4">{t("Terjadi kesalahan di halaman admin")}</h1>
        <p className="text-body-sm text-muted-foreground">
          {t("Muat ulang halaman. Kalau masih gagal, periksa koneksi database lalu coba lagi.")}
        </p>
        {error.digest && (
          <p className="text-caption text-muted-foreground font-mono">{error.digest}</p>
        )}
        <Button onClick={reset} className="mx-auto">
          <RotateCcw className="h-4 w-4 mr-2" />
          {t("Coba Lagi")}
        </Button>
      </div>
    </div>
  );
}
