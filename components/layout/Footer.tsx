// components/layout/Footer.tsx
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";
import { getT } from "@/lib/i18n/server";

export async function Footer() {
  const currentYear = new Date().getFullYear();
  const t = await getT();

  return (
    <footer className="border-t border-border bg-muted">
      <div className="container-custom py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <Image
                src="/crazwash.svg"
                alt="Crazwash"
                width={42}
                height={42}
              />
              <span className="text-h5 text-foreground">
                Crazwash<span className="text-accent">.</span>
              </span>
            </div>

            <p className="text-body-sm text-muted-foreground leading-relaxed">
              {t(
                "Layanan cuci sepatu profesional dengan hasil maksimal dan harga terjangkau.",
              )}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1">
            <h3 className="font-semibold text-foreground mb-4 text-body">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/"
                  className="text-body-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-body-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  {t("Layanan")}
                </Link>
              </li>
              <li>
                <Link
                  href="/order"
                  className="text-body-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  {t("Pesan Sekarang")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Layanan */}
          <div className="md:col-span-1">
            <h3 className="font-semibold text-foreground mb-4 text-body">
              {t("Layanan")}
            </h3>
            <ul className="space-y-2.5">
              <li className="text-body-sm text-muted-foreground">Basic Wash</li>
              <li className="text-body-sm text-muted-foreground">
                Premium Clean
              </li>
              <li className="text-body-sm text-muted-foreground">
                Deep Cleaning
              </li>
              <li className="text-body-sm text-muted-foreground">
                {t("Treatment Khusus")}
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-1">
            <h3 className="font-semibold text-foreground mb-4 text-body">
              {t("Kontak")}
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-body-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-accent" />
                <span>Bandung, Arcamanik</span>
              </li>
              <li className="flex items-center gap-2 text-body-sm text-muted-foreground">
                <Phone className="h-4 w-4 flex-shrink-0 text-accent" />
                <a
                  href="tel:+6285863884877"
                  className="hover:text-accent transition-colors"
                >
                  +62 858-6388-4877
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-body-sm text-muted-foreground">
              © {currentYear} Crazwash. All rights reserved.
            </p>

            <div className="flex flex-wrap gap-6">
              <Link
                href="#"
                className="text-body-sm text-muted-foreground hover:text-accent transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="#"
                className="text-body-sm text-muted-foreground hover:text-accent transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
