"use client";

// Catches errors inside a dashboard page, so the header and tabs stay usable.
import { ErrorMessage } from "@/components/admin/ErrorMessage";

export default function DashboardError({ retry }: { retry: () => void }) {
  return <ErrorMessage retry={retry} />;
}
