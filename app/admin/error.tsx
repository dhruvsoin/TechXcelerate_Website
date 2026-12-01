"use client";

// Catches errors in the frame around the pages (for example while checking who you are).
import { ErrorMessage } from "@/components/admin/ErrorMessage";

export default function AdminError({ retry }: { retry: () => void }) {
  return <ErrorMessage retry={retry} />;
}
