import { Calendar, CheckCircle2 } from "lucide-react";
import { formatArabicDate } from "@/utils/date";

export default function TestLibsPage() {
const today = formatArabicDate("2026-11-24");
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm space-y-6">
        <div className="flex justify-center">
          <CheckCircle2 className="w-12 h-12 text-blue-600" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          صفحة اختبار المكتبات
        </h1>

        <div className="flex items-center justify-center gap-2 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>{today}</span>
        </div>

        <button
          type="button"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition"
        >
          زر تجريبي (Tailwind CSS)
        </button>
      </div>
    </main>
  );
}