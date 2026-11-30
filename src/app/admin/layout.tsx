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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`admin ${geist.className} flex flex-1 flex-col`}>{children}</div>;
}
