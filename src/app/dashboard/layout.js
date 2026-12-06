import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import { ROUTES } from "@/utils/routes";

export default function DashboardLayout({ children }) {
  return (
    <RouteGuard>
      <div className="min-h-screen flex bg-slate-50">
        {/* القائمة الجانبية */}
        <aside className="w-60 bg-white border-l border-slate-200 p-4 space-y-2">
          <div className="font-bold text-lg text-blue-600 pb-4 border-b border-slate-200">
            UniAxis
          </div>
          <nav className="flex flex-col gap-2 text-sm">
            <Link href={ROUTES.DASHBOARD} className="p-2 rounded-lg hover:bg-slate-100">
              لوحة التحكم
            </Link>
            <Link href={ROUTES.ACADEMIC} className="p-2 rounded-lg hover:bg-slate-100">
              الإدارة الأكاديمية
            </Link>
            <Link href={ROUTES.OPERATIONS} className="p-2 rounded-lg hover:bg-slate-100">
              العمليات
            </Link>
            <Link href={ROUTES.ADMIN} className="p-2 rounded-lg hover:bg-slate-100">
              الإدارة (للمشرف فقط)
            </Link>
            <Link href={ROUTES.STUDENT_DETAILS(101)} className="p-2 rounded-lg hover:bg-slate-100">
              ملف الطالب #101 (ديناميكي)
            </Link>
          </nav>
        </aside>

        {/* المحتوى والشريط العلوي */}
        <div className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
            <span className="font-semibold text-slate-800">منطقة لوحة التحكم</span>
            <Link href={ROUTES.LOGIN} className="text-xs text-red-600 hover:underline">
              صفحة الدخول
            </Link>
          </header>
          <main className="p-6">{children}</main>
        </div>
      </div>
    </RouteGuard>
  );
}