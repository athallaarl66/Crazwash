import { Suspense } from "react";
import LoginView from "./LoginView";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t("Login | Cuci Sepatu App"),
    description: t("Login ke admin dashboard"),
  };
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Suspense fallback={null}>
        <LoginView />
      </Suspense>
    </div>
  );
}
