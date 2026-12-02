import type { ReactNode } from "react";
import { EB_Garamond, Spectral_SC, UnifrakturCook } from "next/font/google";

const unifrakturCook = UnifrakturCook({
  variable: "--font-unifraktur",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

const spectralSc = Spectral_SC({
  variable: "--font-spectral-sc",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export default function EventDetailsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${unifrakturCook.variable} ${spectralSc.variable} ${ebGaramond.variable}`}
    >
      {children}
    </div>
  );
}
