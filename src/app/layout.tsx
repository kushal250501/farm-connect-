import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SetupBanner from "@/components/shared/SetupBanner";
import CartDrawer from "@/components/cart/CartDrawer";
import ToastViewport from "@/components/ui/Toast";
import "./globals.css";

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const displayFont = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "farm-connect — Fresh from the Farms & Orchards of Karnataka",
  description:
    "Buy directly from independent farmers and organic growers across Karnataka — Coorg, Chikmagalur, Mysuru, Hassan & Western Ghats with real-time stock and zero middlemen.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <SetupBanner />
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <CartDrawer />
        <ToastViewport />
      </body>
    </html>
  );
}
