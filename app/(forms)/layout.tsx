import type { Metadata } from 'next';
import { Cinzel, Cinzel_Decorative, Geist } from 'next/font/google';
import WebsiteAnalytics from '@/components/layout/WebsiteAnalytics';
import SmoothScroll from '@/components/scroll/SmoothScroll';
import '../(site)/globals.css';
import '@/components/mobile/site-phone.css';

const display = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const decorative = Cinzel_Decorative({
  variable: '--font-cinzel-deco',
  subsets: ['latin'],
  weight: '700',
});

const sans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'TechXcelerate 2027 · Forms',
  description: 'Event registration, accommodation request, and query forms for TechXcelerate.',
};

export default function FormsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${decorative.variable} ${sans.variable} antialiased`}>
      <body className="min-h-screen bg-navy-950 text-ivory">
        <WebsiteAnalytics />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
