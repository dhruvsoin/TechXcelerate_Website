import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./admin.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "TechXcelerate Admin",
    template: "%s | TechXcelerate Admin",
  },
  robots: { index: false, follow: false },
};

// The admin area has its own root layout, separate from the public site's in app/(site).
// That keeps the public header, smooth scrolling and sound button out of the dashboard.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <div className={`admin ${geist.className} flex flex-1 flex-col`}>{children}</div>
      </body>
    </html>
  );
}
