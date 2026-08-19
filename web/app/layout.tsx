import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/chrome/AppShell";
import { StoreProvider } from "@/components/providers/StoreProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dolphin Casino — Social Lounge",
  description:
    "Wallet-first sweepstakes casino lounge with Katipunero Original.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full antialiased">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
