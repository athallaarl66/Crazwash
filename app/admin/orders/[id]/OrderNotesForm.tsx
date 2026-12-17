// app/admin/orders/[id]/OrderNotesForm.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateOrderNotesAction } from "@/app/admin/orders/action";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Lets the operator record the internal note and the payment-proof reference. */
export default function OrderNotesForm({
  orderId,
  adminNotes,
  paymentProof,
}: {
  orderId: number;
  adminNotes: string | null;
  paymentProof: string | null;
}) {
  const { t } = useLocale();
  const router = useRouter();
  const [notes, setNotes] = useState(adminNotes ?? "");
  const [proof, setProof] = useState(paymentProof ?? "");
  const [pending, startTransition] = useTransition();

  const dirty = notes !== (adminNotes ?? "") || proof !== (paymentProof ?? "");

  function handleSave() {
    startTransition(async () => {
      const result = await updateOrderNotesAction(orderId, {
        adminNotes: notes,
        paymentProof: proof,
      });

      if (result?.success) {
        toast.success(t("Catatan pesanan disimpan"));
        router.refresh();
        return;
      }

      toast.error(
        result?.error ? t("Gagal menyimpan catatan: {error}", { error: result.error }) : t("Gagal menyimpan catatan"),
      );
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="adminNotes">{t("Catatan Internal")}</Label>
        <Textarea
          id="adminNotes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder={t("Catatan untuk operator, tidak terlihat oleh pelanggan")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="paymentProof">{t("Bukti Pembayaran")}</Label>
        <Input
          id="paymentProof"
          value={proof}
          onChange={(event) => setProof(event.target.value)}
          maxLength={500}
          placeholder={t("Tautan atau referensi bukti transfer")}
        />
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={!dirty || pending}>
          {pending ? t("Menyimpan...") : t("Simpan Catatan")}
        </Button>
      </div>
    </div>
  );
}
