import type { Metadata } from "next";
import "@fontsource-variable/hanken-grotesk/wght.css";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "MEW, one shop for nearly everything", template: "%s | MEW" },
  description: "Lamps, kettles, headphones, beanies and more. A small, careful selection of nearly everything.",
  openGraph: { siteName: "MEW", type: "website", images: ["/hero/og.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body style={{ "--hero": "#d5d8d7" } as React.CSSProperties} className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
