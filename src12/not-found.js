import Link from "next/link";
import { ROUTES } from "@/utils/routes";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
        <h1 className="text-5xl font-bold text-blue-600">404</h1>
        <h2 className="text-xl font-bold text-slate-900">الصفحة غير موجودة</h2>
        <p className="text-sm text-slate-600">
          المسار الذي تحاول الوصول إليه غير متوفر في نظام UniAxis.
        </p>
        <Link
          href={ROUTES.HOME}
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          العودة للرئيسية
        </Link>
      </div>
    </main>
  );
}