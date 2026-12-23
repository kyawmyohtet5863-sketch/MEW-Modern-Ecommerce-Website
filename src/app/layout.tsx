import type { Metadata } from "next";
import "@fontsource-variable/hanken-grotesk/wght.css";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
