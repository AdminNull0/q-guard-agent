import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Q-Guard Agent — Post-Quantum Scoped AI Treasury",
  description:
    "Fail-closed SpendingRule + ML-DSA-87 hybrid attestation & Q-Day Drill on QoreChain Diana Testnet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
