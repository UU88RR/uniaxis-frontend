
export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col justify-between">
      {/* الترويسة المؤقتة */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* شعار مؤقت */}
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
            UA
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800">UniAxis</h1>
            <p className="text-xs text-slate-500">نظام مساعد الأقسام الجامعية</p>
          </div>
        </div>
        <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-semibold">
          صفحة تجريبية أولية (RTL)
        </span>
      </header>

      {/* المحتوى التجريبي */}
      <section className="max-w-2xl mx-auto text-center px-6 py-16">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm">
          UA
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">
          مرحباً بك في نظام UniAxis
        </h2>
        <p className="text-slate-600 leading-relaxed mb-8">
          هذه صفحة رئيسية تجريبية للتحقق من تهيئة مشروع الواجهة الأمامية، ودعم اللغة العربية،
          واتجاه العرض من اليمين إلى اليسار (RTL)، ووضوح الخط العربي المعتمد قبل بدء بناء الشاشات.
        </p>
        <div className="inline-flex flex-wrap justify-center gap-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl p-4">
          <span>اللغة: <strong>العربية (ar)</strong></span>
          <span>•</span>
          <span>الاتجاه: <strong>من اليمين إلى اليسار (RTL)</strong></span>
          <span>•</span>
          <span>الخط: <strong>Cairo</strong></span>
        </div>
      </section>

      {/* التذييل المؤقت */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        UniAxis Frontend Foundation — Zeref Team
      </footer>
    </main>
  );
}