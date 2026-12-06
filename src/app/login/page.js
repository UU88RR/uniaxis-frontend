import Link from "next/link";
import { ROUTES } from "@/utils/routes";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">تسجيل الدخول — UniAxis</h1>
        <p className="text-sm text-slate-600">صفحة دخول مؤقتة لاختبار التوجيه والحارس.</p>
        <Link
          href={ROUTES.DASHBOARD}
          className="inline-block w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-semibold"
        >
          الدخول إلى لوحة التحكم
        </Link>
      </div>
    </main>
  );
}