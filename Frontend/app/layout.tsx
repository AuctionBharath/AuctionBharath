import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { AuthSync } from "@/components/AuthSync";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Auction Bharat - India's Premier Auction Aggregator",
  description:
    "Discover bank seized properties, residential & commercial real estate, vehicles, gold, machinery and government e-auctions across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthSync />
        <Header />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
