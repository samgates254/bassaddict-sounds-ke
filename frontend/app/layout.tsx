import type { Metadata } from "next";
import localFont from "next/font/local";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";
import { FavoritesProvider } from "@/context/favorites-context";
import { getMe } from "@/lib/api/auth";
import { getNotificationCount } from "@/lib/api/history";
import { getFavorites } from "@/lib/api/garage";
import { CompareProvider } from "@/context/compare-context";
import { CartProvider } from "@/context/cart-context";
import { getBusiness } from "@/lib/api/business";
import { siteOrigin } from "@/lib/seo";
import { CANONICAL_WHATSAPP_NUMBER } from "@/lib/brand";

import "./globals.css";
import { cn } from "@/lib/utils";

const geist = localFont({src:"./fonts/geist-latin.woff2", variable:"--font-sans", display:"swap", weight:"100 900"});
const display = localFont({src:"./fonts/geist-latin.woff2", variable:"--font-display", display:"swap", weight:"100 900"});
const monoTech = localFont({src:"./fonts/geist-mono-latin.woff2", variable:"--font-mono-tech", display:"swap", weight:"100 900"});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  title: {
    default: "Bassaddict Sounds KE | Premium Car Audio & Professional Installations",
    template: "%s | Bassaddict Sounds KE",
  },
  description:
    "Premium car audio systems, subwoofers, amplifiers, and professional installations. Bassaddict Sounds KE, Ground Floor, New Loitoktok House, Luthuli Avenue, Nairobi.",
  openGraph: {
    type: "website",
    siteName: "Bassaddict Sounds KE",
    locale: "en_KE",
    images: [{url:"/images/hero/candidate-1-hero-bg.webp",alt:"Bassaddict Sounds KE automotive audio"}],
    title: "Bassaddict Sounds KE | Pro Sound. Built To Move You.",
    description:
      "Premium car audio systems, active subwoofers, and custom vehicle sound fabrication on Luthuli Avenue, Nairobi.",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ business }, favorites, me, notifications] = await Promise.all([getBusiness(), getFavorites(), getMe(), getNotificationCount()]);
  const whatsappNumber = business.whatsapp_number || CANONICAL_WHATSAPP_NUMBER;

  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${display.variable} ${monoTech.variable} font-sans antialiased text-[#F4F7EF] bg-[#070A07]`}>
        {/* Accessibility Skip Link */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#A8FF00] focus:px-5 focus:py-3 focus:text-[#070A07] font-semibold"
        >
          Skip to content
        </a>

        {/* Global Cart Provider */}
        <CartProvider>
          <CompareProvider>
          <FavoritesProvider initial={favorites.ok?favorites.data:undefined}>
          <Header business={business} signedIn={me.ok} unread={notifications.ok ? notifications.data.unread : null} />
          <main id="main">{children}</main>
          <Footer business={business} />
          <CartDrawer whatsappNumber={whatsappNumber} />

          </FavoritesProvider>
          </CompareProvider>
        </CartProvider>
      </body>
    </html>
  );
}
