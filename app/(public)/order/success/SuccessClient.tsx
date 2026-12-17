// app/(public)/order/success/SuccessClient.tsx
//
// Presentation only: every value it renders comes from the stored order passed by
// the server component, plus the configured contact destination.
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Clock, Copy, Check, Home, MessageCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface SuccessClientProps {
  order: {
    orderNumber: string;
    customerName: string;
    totalPrice: number;
    paymentMethodLabel: string;
  };
  /** Empty when the business contact is not configured. */
  whatsappNumber: string;
  /** The payment destination chosen at checkout, when the configuration has it. */
  paymentDestination?: {
    name: string;
    accounts: { label: string; value: string; holder?: string }[];
    note: string | null;
  } | null;
}

export default function SuccessClient({
  order,
  whatsappNumber,
  paymentDestination = null,
}: SuccessClientProps) {
  const { t } = useLocale();
  const { orderNumber, customerName, totalPrice, paymentMethodLabel } = order;
  const [copied, setCopied] = useState<string | null>(null);

  // The WhatsApp message body is a customer-facing business message and stays in
  // Indonesian regardless of the UI locale.
  const waMessage = `Halo Admin

Saya *${customerName}* sudah melakukan pembayaran untuk pesanan cuci sepatu:

Total Pembayaran: *${formatCurrency(totalPrice)}*
Metode Pembayaran: *${paymentMethodLabel || "-"}*
Order Number: ${orderNumber}

Saya akan kirim bukti pembayaran di bawah ini. Mohon segera diproses ya. Terima kasih.`;

  const waLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage)}`
    : "";

  async function copyValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied((current) => (current === value ? null : current)), 2000);
    } catch (error) {
      console.error("Clipboard unavailable:", error);
    }
  }

  const accounts = paymentDestination?.accounts ?? [];

  return (
    <div className="container-custom py-8 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto text-center px-4"
      >
        {/* HEADER */}
        <div className="mb-6">
          <div className="mx-auto mb-4 flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-primary/10">
            <Clock className="h-8 w-8 md:h-10 md:w-10 text-primary" />
          </div>

          <h1 className="text-h2 md:text-3xl font-bold mb-2">
            {t("Pesanan diterima, selesaikan pembayaran")}
          </h1>
          <p className="text-body-sm md:text-base text-muted-foreground">
            {t("Terima kasih")} <span className="font-semibold">{customerName}</span>
            {t(", pesanan Anda sudah kami terima")}
          </p>
        </div>

        {/* ORDER DETAILS */}
        <Card className="card-custom mb-6 text-left">
          <CardHeader>
            <CardTitle className="text-h4">{t("Detail Pesanan")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b border-border">
              <span className="text-body-sm text-muted-foreground">
                Order Number
              </span>
              <span className="font-mono font-bold text-primary text-body-sm">
                {orderNumber}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2 border-b border-border">
              <span className="text-body-sm text-muted-foreground">
                {t("Total Pembayaran")}
              </span>
              <span className="text-h4 md:text-xl font-bold text-primary">
                {formatCurrency(totalPrice)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2">
              <span className="text-body-sm text-muted-foreground">
                {t("Metode Pembayaran")}
              </span>
              <span className="font-semibold text-body-sm">
                {paymentMethodLabel || "-"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* PAYMENT DESTINATION */}
        {accounts.length > 0 && (
          <Card className="card-custom mb-6 text-left">
            <CardHeader>
              <CardTitle className="text-h4">{t("Rekening Tujuan")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {accounts.map((account) => (
                <div
                  key={`${account.label}-${account.value}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-caption font-semibold text-muted-foreground uppercase tracking-wide">
                      {account.label}
                    </p>
                    <p className="font-mono font-bold text-h4 text-primary break-all">
                      {account.value}
                    </p>
                    {account.holder && (
                      <p className="text-body-sm text-muted-foreground">
                        {t("Atas Nama")}: {account.holder}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyValue(account.value)}
                    aria-label={`${t("Salin")} ${account.label}`}
                  >
                    {copied === account.value ? (
                      <Check className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    {copied === account.value ? t("Tersalin") : t("Salin")}
                  </Button>
                </div>
              ))}
              {paymentDestination?.note && (
                <p className="text-body-sm text-muted-foreground">
                  {paymentDestination.note}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* NEXT STEP */}
        <p className="text-body-sm md:text-base text-muted-foreground mb-6">
          {t("Selesaikan pembayaran ke tujuan yang dipilih, lalu kirim foto bukti lewat WhatsApp. Pesanan diproses setelah admin mengonfirmasi pembayaran.")}
        </p>

        {/* ACTIONS */}
        <div className="space-y-4">
          {waLink ? (
            <Button asChild className="w-full h-12 text-base" size="lg">
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-5 w-5" />
                {t("Kirim Bukti Bayar via WhatsApp")}
              </a>
            </Button>
          ) : (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3 text-left">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-body font-semibold text-destructive mb-1">
                  {t("Kontak Admin Belum Dikonfigurasi")}
                </p>
                <p className="text-body-sm text-destructive/80">
                  {t("Nomor WhatsApp tujuan belum diatur, jadi tombol kirim bukti bayar belum bisa dipakai. Hubungi admin Crazwash melalui kontak yang Anda kenal.")}
                </p>
              </div>
            </div>
          )}

          <Button asChild variant="outline" className="w-full h-12">
            <Link href="/">
              <Home className="mr-2 h-5 w-5" />
              {t("Kembali ke Home")}
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
