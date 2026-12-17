// app/admin/customers/page.tsx
import { getCustomersPage, getCustomersSummary } from "@/lib/customerService";
import CustomersClient from "./components/CustomersClient";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { getT } from "@/lib/i18n/server";

const PAGE_SIZE = 10;

type PageProps = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

export default async function CustomersPage({ searchParams }: PageProps) {
  const t = await getT();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const page = Number(params.page ?? 1);

  let result;
  let allCustomers;
  try {
    [result, allCustomers] = await Promise.all([
      getCustomersPage({ page, limit: PAGE_SIZE, search: query }),
      getCustomersSummary(query),
    ]);
  } catch (error) {
    return (
      <div className="container-custom py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t("Error loading customers:")}{" "}
            {error instanceof Error ? error.message : t("Unknown error")}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <CustomersClient
        customers={result.data}
        allCustomers={allCustomers}
        page={result.page}
        totalPages={result.totalPages}
        summary={result.summary}
        query={query}
      />
    </div>
  );
}
