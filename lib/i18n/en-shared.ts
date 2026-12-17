// lib/i18n/en-shared.ts
// English copy for strings shared across surfaces (navigation, dialogs, common verbs).

/** `formatDuration` (lib/constants.ts) returns "<n> hari"; these cover its range. */
const durationDays: Record<string, string> = {};
for (let days = 1; days <= 30; days += 1) {
  durationDays[`${days} hari`] = days === 1 ? "1 day" : `${days} days`;
}

export const enShared: Record<string, string> = {
  ...durationDays,
  "1-30 hari": "1-30 days",
  "Ganti bahasa": "Change language",
  "Layanan": "Services",
  "Pesan Sekarang": "Order Now",
  "Login Admin": "Admin Login",
  "Layanan cuci sepatu profesional dengan hasil maksimal dan harga terjangkau.":
    "Professional shoe cleaning service with maximum results and affordable prices.",
  "Treatment Khusus": "Special Treatment",
  "Kontak": "Contact",
  "Lihat Website": "Public Site",
  "Keluar": "Logout",
  "Keluar...": "Logging out...",
  "Batal": "Cancel",
  "Lanjutkan": "Continue",
  "Gagal mengexport data": "Failed to export data",
  "Nama": "Name",
  "Alamat": "Address",
  "Kota": "City",
  "Tanggal": "Date",
};
