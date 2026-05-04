import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { AdminShell } from "@/components/admin/admin-shell";
import { Toaster } from "sonner";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dashboard de Supervision · CFO",
  description: "Dashboard de supervision et audits IA pour votre SaaS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground antialiased">
        <AdminShell>{children}</AdminShell>
        <Toaster richColors closeButton position="top-center" theme="dark" />
      </body>
    </html>
  );
}
