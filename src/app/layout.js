import { Cairo } from "next/font/google";
import PwaManager from "@/components/PwaManager";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "UniAxis - نظام مساعد الأقسام الجامعية",
  description: "الواجهة الأمامية المبدئية لنظام UniAxis لإدارة الشؤون الأكاديمية والحضور والاختبارات.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} bg-slate-50 text-slate-900 antialiased`}>
        {children}
        <PwaManager />
      </body>
    </html>
  );
}