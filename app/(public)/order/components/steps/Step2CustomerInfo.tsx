// app/(public)/order/components/steps/Step2CustomerInfo.tsx
"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, User, Phone, Mail } from "lucide-react";
import { normalizePhone } from "@/lib/utils";
import { useLocale } from "@/components/i18n/LocaleProvider";

interface Step2Props {
  formData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
  };
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onBack: () => void;
  onNext: () => void;
  canProceed: boolean;
}

function Step2CustomerInfo({
  formData,
  onChange,
  onBack,
  onNext,
  canProceed,
}: Step2Props) {
  const { t } = useLocale();
  // The visible prefix is always +62, so the field only ever holds the local part:
  // a pasted "0812..." or "+62812..." is trimmed as it is typed.
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = normalizePhone(e.target.value);
    onChange(e);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="card-custom p-4 md:p-6">
        <h2 className="text-h3 mb-2">{t("Data Diri")}</h2>
        <p className="text-body text-muted-foreground">
          {t("Isi data diri Anda untuk proses pesanan")}
        </p>
      </div>

      {/* Form */}
      <div className="card-custom p-4 md:p-6 space-y-5">
        {/* Nama Lengkap */}
        <div className="space-y-2">
          <label
            htmlFor="customerName"
            className="text-body font-semibold text-card-foreground flex items-center gap-2"
          >
            <User className="h-4 w-4 text-primary" />
            {t("Nama Lengkap")} <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            id="customerName"
            name="customerName"
            value={formData.customerName}
            onChange={onChange}
            placeholder={t("Contoh: Budi Santoso")}
            required
            className="w-full px-4 py-3 rounded-lg border-2 border-border
                     bg-card text-card-foreground
                     focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                     transition-all duration-200 text-body"
          />
        </div>

        {/* Nomor Telepon */}
        <div className="space-y-2">
          <label
            htmlFor="customerPhone"
            className="text-body font-semibold text-card-foreground flex items-center gap-2"
          >
            <Phone className="h-4 w-4 text-primary" />
            {t("Nomor Telepon")} <span className="text-destructive">*</span>
          </label>
          <div className="flex gap-2">
            <div className="px-4 py-3 bg-muted rounded-lg border-2 border-border text-body font-semibold">
              +62
            </div>
            <input
              type="tel"
              id="customerPhone"
              name="customerPhone"
              value={formData.customerPhone}
              onChange={handlePhoneChange}
              placeholder="8123456789"
              required
              className="flex-1 px-4 py-3 rounded-lg border-2 border-border
                       bg-card text-card-foreground
                       focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                       transition-all duration-200 text-body"
            />
          </div>
          <p className="text-body-sm text-muted-foreground">
            {t("Format: 8xxxxxxxxx (tanpa 0 di depan)")}
          </p>
        </div>

        {/* Email (Optional) */}
        <div className="space-y-2">
          <label
            htmlFor="customerEmail"
            className="text-body font-semibold text-card-foreground flex items-center gap-2"
          >
            <Mail className="h-4 w-4 text-primary" />
            Email{" "}
            <span className="text-body-sm text-muted-foreground">
              {t("(Opsional)")}
            </span>
          </label>
          <input
            type="email"
            id="customerEmail"
            name="customerEmail"
            value={formData.customerEmail}
            onChange={onChange}
            placeholder={t("contoh@email.com")}
            className="w-full px-4 py-3 rounded-lg border-2 border-border
                     bg-card text-card-foreground
                     focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                     transition-all duration-200 text-body"
          />
        </div>

        {/* Info Box */}
        <div className="p-4 bg-info/10 border border-info/30 rounded-lg">
          <p className="text-body-sm text-info">
            {t("Data Anda aman dan hanya digunakan untuk proses pemesanan")}
          </p>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onBack}
          className="flex-1 h-12 rounded-lg border-2 border-border bg-card
                   text-card-foreground font-semibold
                   hover:border-primary/40 hover:bg-primary/5
                   transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          {t("Kembali")}
        </button>
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`
            flex-1 h-12 rounded-lg font-semibold
            flex items-center justify-center gap-2
            transition-all duration-200
            ${
              canProceed
                ? "bg-primary text-primary-foreground hover:opacity-90"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }
          `}
          style={{ boxShadow: canProceed ? "var(--shadow-md)" : "none" }}
        >
          {t("Lanjut")}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}

export { Step2CustomerInfo };
