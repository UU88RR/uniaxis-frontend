import Link from "next/link";
import { ROUTES } from "@/utils/routes";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
        <h1 className="text-5xl font-bold text-red-600">403</h1>
        <h2 className="text-xl font-bold text-slate-900">غير مصرح بالوصول</h2>
        <p className="text-sm text-slate-600">
          لا تملك الصلاحية الكافية لفتح هذا المسار حسب دورك الحالي.
        </p>
        <Link
          href={ROUTES.DASHBOARD}
          className="inline-block bg-slate-800 hover:bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          العودة للوحة التحكم
        </Link>
      </div>
    </main>
  );
}