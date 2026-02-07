import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/context/cart-context";
import CartPanel from "@/components/CartPanel";
import AppearanceProvider from "@/components/AppearanceProvider";
import { Inter } from "next/font/google";
import PageTransition from "@/components/PageTransition";
import QuickActionFAB from "@/components/QuickActionFAB";
import SystemSettingsProvider from "@/components/SystemSettingsProvider";

import ChatWidget from "@/components/chat/ChatWidget";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Console Zone | Buy, Sell & Rent PS5, Xbox, Switch & PC Gear",
  description: "India's most trusted gaming ecosystem. Buy & Sell New or Pre-owned Consoles, Games, and PC Components. Instant cash, store credit, and premium rentals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <CartProvider>
          <AppearanceProvider>
            <SystemSettingsProvider>
              <Navbar />
              <PageTransition>
                {children}
              </PageTransition>
              <ChatWidget />
              <Footer />
              <CartPanel />
            </SystemSettingsProvider>
          </AppearanceProvider>
        </CartProvider>
      </body>
    </html>
  );
}
