// app/not-found.tsx
import Link from "next/link";
import { SearchX } from "lucide-react";

import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();

  return (
    <div className="container-custom py-20">
      <div className="max-w-md mx-auto text-center card-custom p-8 space-y-4">
        <SearchX className="h-12 w-12 text-muted-foreground mx-auto" />
        <h1 className="text-h3">{t("Halaman Tidak Ditemukan")}</h1>
        <p className="text-body text-muted-foreground">
          {t("Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.")}
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          {t("Kembali ke Home")}
        </Link>
      </div>
    </div>
  );
}
