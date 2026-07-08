import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "نظام إدارة المنظمات الدولية في سوريا",
  description: "نظام شامل لإدارة ومراقبة المنظمات الدولية العاملة في سوريا - مشروع تخرج",
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground font-sans">
        {children}
        <Toaster position="top-left" richColors closeButton />
      </body>
    </html>
  );
}