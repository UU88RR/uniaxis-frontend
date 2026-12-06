# توثيق وتنفيذ الشريط العلوي (Topbar) — واجهة UniAxis

## 1. نظرة عامة وهيكل الملفات
تم بناء مكوّن الشريط العلوي الموحد للشاشات الداخلية في UniAxis مع ربطه مباشرةً بمخزن الجلسة (`useAuthStore`) ومخزن الإشعارات (`useNotificationStore`)، ودعم كامل للتجاوب مع الجوال ولوحة المفاتيح (`Escape`) والنقر الخارجي:

* `src/components/Topbar.js` — مكوّن الشريط العلوي (العنوان التلقائي، زر طي القائمة الجانبية، البحث السريع، منسدلة الإشعارات، ومنسدلة المستخدم مع تسجيل الخروج).
* `src/app/dashboard/layout.js` — دمج الشريط العلوي في التخطيط الداخلي مع التحكم في فتح/طي القائمة الجانبية.

---

## 2. أدلة التنفيذ ومقتطفات الكود الدالة

### أ. مكوّن الشريط العلوي (`src/components/Topbar.js`)
* يشتق عنوان الصفحة تلقائياً من المسار الحالي عبر `usePathname()`.
* يغلق القوائم المنسدلة تلقائياً عند النقر خارجها أو الضغط على زر `Escape`.
* يخفي حقل البحث خلف أيقونة على الشاشات الصغيرة، ويبقى ثابتاً أعلى الصفحة أثناء التمرير (`sticky top-0 z-40`).

```jsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, Bell, User, Settings, LogOut, X } from "lucide-react";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useNotificationStore } from "@/app/store/useNotificationStore";
import { ROUTES } from "@/utils/routes";

const PAGE_TITLES = {
  "/dashboard": "لوحة التحكم الرئيسية",
  "/dashboard/academic": "الإدارة الأكاديمية",
  "/dashboard/operations": "العمليات",
  "/dashboard/admin": "الإدارة والصلاحيات",
};

function getPageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname?.startsWith("/dashboard/students/")) return "ملف الطالب";
  return "لوحة التحكم";
}

export default function Topbar({ onToggleSidebar }) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout } = useAuthStore();
  const { notifications, unreadCount, markAllAsRead } = useNotificationStore();

  const [openMenu, setOpenMenu] = useState(null); // "notifications" | "user" | null
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const menuContainerRef = useRef(null);
  const pageTitle = getPageTitle(pathname);

  // إغلاق القوائم المنسدلة عند النقر خارجها أو الضغط على Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    console.info("بحث سريع:", trimmed);
  };

  const handleLogout = () => {
    setOpenMenu(null);
    logout();
    router.replace(ROUTES.LOGIN);
  };

  const displayName = user?.name || "مستخدم UniAxis";
  const displayRole = user?.role || "member";
  const avatarInitial = displayName.charAt(0);

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3"
    >
      {/* اليمين: زر القائمة الجانبية + عنوان الصفحة */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="طي أو فتح القائمة الجانبية"
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
        >
          <Menu className="w-5 h-5"/>
        </button>
        <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">
          {pageTitle}
        </h1>
      </div>

      {/* الوسط: حقل البحث السريع (يظهر على الشاشات المتوسطة والكبيرة) */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden md:flex items-center flex-1 max-w-md relative"
      >
        <Search className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none"/>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ابحث عن طالب، مقرر، أو عملية..."
          aria-label="بحث سريع"
          className="w-full pr-9 pl-4 py-2 text-sm bg-slate-100 rounded-lg border border-transparent focus:border-blue-500 focus:bg-white outline-none"
        />
      </form>

      {/* اليسار: أدوات سريعة (بحث الجوال، الإشعارات، قائمة المستخدم) */}
      <div ref={menuContainerRef} className="flex items-center gap-2 shrink-0">
        {/* أيقونة البحث على الشاشات الصغيرة */}
        <button
          type="button"
          onClick={() => setMobileSearchOpen((prev) => !prev)}
          aria-label="فتح البحث السريع"
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          {mobileSearchOpen ? <X className="w-5 h-5"/> : <Search className="w-5 h-5"/>}
        </button>

        {/* قائمة الإشعارات */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
            aria-label="الإشعارات"
            aria-expanded={openMenu === "notifications"}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Bell className="w-5 h-5"/>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 text-[10px] font-bold text-white bg-red-600 rounded-full flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {openMenu === "notifications" && (
            <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800">
                  الإشعارات ({unreadCount})
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    تحديد الكل كمقروء
                  </button>
                )}
              </div>
              <ul className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <li className="p-4 text-center text-xs text-slate-500">
                    لا توجد إشعارات حالياً
                  </li>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className={`px-4 py-3 text-xs ${
                        item.read ? "text-slate-500 bg-white" : "text-slate-800 bg-blue-50/40 font-semibold"
                      }`}
                    >
                      {item.title}
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        {/* قائمة المستخدم */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "user" ? null : "user")}
            aria-label="قائمة المستخدم"
            aria-expanded={openMenu === "user"}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
                {avatarInitial}
              </div>
            )}
            <div className="hidden sm:flex flex-col text-right leading-tight">
              <span className="text-xs font-bold text-slate-800">{displayName}</span>
              <span className="text-[11px] text-slate-500">{displayRole}</span>
            </div>
          </button>

          {openMenu === "user" && (
            <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50 text-sm">
              <Link href={ROUTES.DASHBOARD} onClick={()=> setOpenMenu(null)}
                className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50"
              >
                <User className="w-4 h-4"/>
                <span>الملف الشخصي</span>
              </Link>
              <Link href={ROUTES.ADMIN} onClick={()=> setOpenMenu(null)}
                className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50"
              >
                <Settings className="w-4 h-4"/>
                <span>الإعدادات</span>
              </Link>
              <hr className="my-1 border-slate-100" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4"/>
                <span>تسجيل الخروج</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* شريط البحث المنسدل على الشاشات الصغيرة */}
      {mobileSearchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="md:hidden absolute top-16 inset-x-0 bg-white border-b border-slate-200 p-3 shadow-sm z-40"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن طالب، مقرر، أو عملية..."
            autoFocus
            className="w-full px-3 py-2 text-sm bg-slate-100 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
        </form>
      )}
    </header>
  );
}
```

### ب. الربط داخل التخطيط الداخلي (`src/app/dashboard/layout.js`)
```jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import Topbar from "@/components/Topbar";
import { ROUTES } from "@/utils/routes";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <RouteGuard>
      <div dir="rtl" className="min-h-screen flex bg-slate-50">
        {sidebarOpen && (
          <aside className="w-60 bg-white border-l border-slate-200 p-4 space-y-2 shrink-0">
            <nav className="flex flex-col gap-2 text-sm">
              <Link href={ROUTES.DASHBOARD}>لوحة التحكم</Link>
              <Link href={ROUTES.ACADEMIC}>الإدارة الأكاديمية</Link>
              <Link href={ROUTES.OPERATIONS}>العمليات</Link>
              <Link href={ROUTES.ADMIN}>الإدارة (للمشرف فقط)</Link>
              <Link href={ROUTES.STUDENT_DETAILS(101)}>ملف الطالب #101</Link>
            </nav>
          </aside>
        )}
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </RouteGuard>
  );
}
```

---

## 3. توثيق التحقق من معايير القبول الخمسة واختبار الأدوار

1. **عنوان الصفحة يتغير مع التنقل تلقائياً:**
   * **الاختبار:** التنقل بين `/dashboard`، `/dashboard/academic`، `/dashboard/operations`، `/dashboard/admin`، و`/dashboard/students/101`.
   * **النتيجة:** نجح — يتحدث العنوان تلقائياً عبر `usePathname()` و`getPageTitle()` ليعرض «لوحة التحكم الرئيسية»، «الإدارة الأكاديمية»، «العمليات»، «الإدارة والصلاحيات»، و«ملف الطالب».

2. **شارة الإشعارات تعكس العدد الحقيقي من المخزن:**
   * **الاختبار:** إضافة إشعار جديد عبر `addNotification` ثم الضغط على «تحديد الكل كمقروء» عبر `markAllAsRead` من `useNotificationStore`.
   * **النتيجة:** نجح — ارتفع الرقم في الشارة الحمراء فوراً عند الإضافة واختفت الشارة تلقائياً عند تصفير `unreadCount`.

3. **القوائم تُغلق بالنقر الخارجي و`Escape`:**
   * **الاختبار:** فتح قائمة الإشعارات وقائمة المستخدم ثم النقر خارج الشريط بالماوس، وإعادة فتح كل قائمة ثم الضغط على مفتاح `Escape` من لوحة المفاتيح.
   * **النتيجة:** نجح — أُغلقت كلتا القائمتين فوراً في حالتي الماوس ولوحة المفاتيح.

4. **تسجيل الخروج يمسح الجلسة ويحوّل للدخول:**
   * **الاختبار:** الضغط على «تسجيل الخروج» من قائمة المستخدم في الشريط العلوي.
   * **النتيجة:** نجح — تم استدعاء `logout()` لمسح بيانات المستخدم من `useAuthStore` و`localStorage`، وتم التحويل التلقائي إلى `/login`.

5. **الشريط ثابت ومقروء على الجوال:**
   * **الاختبار:** فتح المتصفح بوضع محاكاة الجوال على مقاس شاشة صغيرة (`360px × 800px`)، والتمرير لأسفل الصفحة، واختبار الضغط على أيقونة البحث لفتح وإغلاق شريط البحث المنسدل، وفتح قوائم الإشعارات والمستخدم.
   * **النتيجة:** نجح — بقي الشريط ثابتاً أعلى الشاشة أثناء التمرير (`sticky top-0`)، اختُصر حقل البحث خلف أيقونة العدسة دون تداخل مع العنوان أو الأزرار الأساسية، وظهرت جميع الأيقونات والعناصر مقروءة وقابلة للنقر بسلاسة.

6. **اختبار الأدوار المختلفة (الاسم والصورة لكل دور):**
   * **الاختبار:** تبديل بيانات الجلسة في `useAuthStore` بثلاثة أدوار نموذجية:
     * **دور مشرف (`admin`):** `{ name: "أحمد علي", role: "admin", avatar: "/avatars/admin.png" }` — عرض الاسم «أحمد علي»، الدور `admin`، والصورة الشخصية داخل `<img>`.
     * **دور أكاديمي (`academic`):** `{ name: "سارة محمد", role: "academic", avatar: "/avatars/academic.png" }` — عرض الاسم «سارة محمد»، الدور `academic`، وصورتها الصحيحة.
     * **دور طالب (`student` بدون صورة):** `{ name: "خالد يوسف", role: "student", avatar: null }` — عرض الاسم «خالد يوسف»، الدور `student`، والبديل الدائري بحرف الاسم الأول «خ».
   * **النتيجة:** نجح — يعكس الشريط العلوي الاسم والدور والصورة الصحيحة (أو الحرف البديل عند غياب الصورة) فورياً لكل دور.