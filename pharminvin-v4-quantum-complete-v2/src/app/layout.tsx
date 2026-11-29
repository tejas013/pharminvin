import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "Pharminvin Quantum OS — Autonomous 3D Pharmacy Inventory & Supply Chain Engine",
  description:
    "Next-generation 3D spatial pharmacy store operations: Pick-to-Light 3D Drawer Twin, B2B Expiry-Rescue Swap Exchange, Loose-Strip Margin Arbitrage, CDSCO Schedule H1 & GS1 Shield, and IoT Cold-Chain Telemetry.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} font-sans min-h-screen overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
