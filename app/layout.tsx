// app/layout.tsx
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { getLocale } from "@/lib/i18n/server";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const en = locale === "en";

  return {
    title: en
      ? "Crazwash - Shoe & Bag Care in Bandung"
      : "Crazwash - Cuci Sepatu & Tas di Bandung",
    description: en
      ? "Professional shoe and bag care service in East Bandung. Deep clean, leather care, suede care, with free pickup and delivery in selected areas."
      : "Jasa cuci sepatu dan tas profesional di Bandung Timur. Deep clean, leather care, suede care, dengan layanan pickup delivery gratis area tertentu.",
    keywords: en
      ? "bandung shoe cleaning, bag cleaning, shoe deep clean, leather care, suede care, east bandung shoe cleaning service"
      : "cuci sepatu bandung, cuci tas, deep clean sepatu, leather care, suede care, jasa cuci sepatu bandung timur",
    authors: [{ name: "Crazwash" }],
    openGraph: {
      title: en
        ? "Crazwash - Shoe & Bag Care in Bandung"
        : "Crazwash - Cuci Sepatu & Tas di Bandung",
      description: en
        ? "Make your shoes and bags look new again. Professional deep clean plus trusted pickup and delivery."
        : "Bikin sepatu & tas kembali seperti baru. Deep clean profesional + pickup delivery terpercaya.",
      url: "https://crazwash.vercel.app",
      siteName: "Crazwash",
      images: [
        {
          url: "/images/crazwash.jpg",
          width: 800,
          height: 600,
          alt: en
            ? "Crazwash - Shoe & Bag Care Bandung"
            : "Crazwash - Cuci Sepatu & Tas Bandung",
        },
      ],
      locale: en ? "en_US" : "id_ID",
      type: "website",
    },
    icons: {
      icon: "/images/crazwash.jpg",
      apple: "/images/crazwash.jpg",
    },
    manifest: "/site.webmanifest",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <head>
        <link
          rel="icon"
          href="/images/crazwash.jpg"
          type="image/jpeg"
          sizes="32x32"
        />
        <link rel="apple-touch-icon" href="/images/crazwash.jpg" />
      </head>
      <body
        className={`${plusJakarta.variable} font-sans antialiased min-h-screen bg-background text-foreground`}
      >
        <LocaleProvider initialLocale={locale}>
          <MotionProvider>{children}</MotionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
