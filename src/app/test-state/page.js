"use client";

import { useAuthStore } from "@/app/store/useAuthStore";
import { useNotificationStore } from "@/app/store/useNotificationStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";

export default function TestStatePage() {
  const { isAuthenticated, user, login, logout } = useAuthStore();
  const { notifications, unreadCount, addNotification, markAllAsRead, clearNotifications } =
    useNotificationStore();
  const { theme, language, toggleTheme, setLanguage } = useSettingsStore();

  return (
    <main className="min-h-screen p-6 space-y-6 bg-slate-50 text-slate-900">
      <h1 className="text-2xl font-bold">اختبار إدارة الحالة (State Management) — UniAxis</h1>

      {/* 1. مخزن الجلسة */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="text-lg font-bold">1. مخزن الجلسة (Auth Store)</h2>
        <p className="text-sm">
          الحالة: <strong>{isAuthenticated ? "مسجل دخول" : "غير مسجل"}</strong>
        </p>
        {user && (
          <p className="text-sm">
            المستخدم: <strong>{user.name}</strong> — الدور: <strong>{user.role}</strong>
          </p>
        )}
        <div className="flex gap-2">
          <button
            onClick={() => login({ id: 101, name: "أحمد علي", role: "admin" })}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            تسجيل دخول نموذجي
          </button>
          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            تسجيل خروج (مسح الحالة)
          </button>
        </div>
      </section>

      {/* 2. مخزن الإشعارات */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="text-lg font-bold">
          2. مخزن الإشعارات (غير المقروءة: {unreadCount})
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => addNotification(`إشعار جديد #${notifications.length + 1}`)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            إضافة إشعار
          </button>
          <button
            onClick={markAllAsRead}
            className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm"
          >
            تحديد الكل كمقروء
          </button>
          <button
            onClick={clearNotifications}
            className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg text-sm"
          >
            مسح الكل
          </button>
        </div>
        <ul className="text-sm space-y-1">
          {notifications.map((n) => (
            <li key={n.id} className={n.read ? "text-slate-400" : "font-semibold"}>
              • {n.title} {n.read ? "(مقروء)" : "(جديد)"}
            </li>
          ))}
        </ul>
      </section>

      {/* 3. مخزن الإعدادات */}
      <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h2 className="text-lg font-bold">3. مخزن الإعدادات (Settings Store)</h2>
        <p className="text-sm">
          المظهر: <strong>{theme}</strong> | اللغة: <strong>{language}</strong>
        </p>
        <div className="flex gap-2">
          <button
            onClick={toggleTheme}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            تبديل الوضع الليلي/النهاري
          </button>
          <button
            onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            className="bg-slate-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            تبديل اللغة (ar / en)
          </button>
        </div>
      </section>
    </main>
  );
}