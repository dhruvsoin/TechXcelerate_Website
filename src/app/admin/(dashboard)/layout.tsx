// The frame around every signed-in page. The "(dashboard)" folder name is not part of the URL.
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <AdminHeader />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-6">
        {children}
      </main>
    </>
  );
}
