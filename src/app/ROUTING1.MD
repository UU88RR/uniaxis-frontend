# تقرير تنفيذ وتوثيق التوجيه (Routing) — واجهة UniAxis

## 1. أدلة التنفيذ ومقتطفات الكود الدالة

### أ. خريطة المسارات المركزية (`src/utils/routes.js`)
```js
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  UNAUTHORIZED: "/unauthorized",
  DASHBOARD: "/dashboard",
  ACADEMIC: "/dashboard/academic",
  OPERATIONS: "/dashboard/operations",
  ADMIN: "/dashboard/admin",
  STUDENT_DETAILS: (id) => `/dashboard/students/${id}`,
};
```

### ب. حارس الدخول والصلاحيات (`src/components/RouteGuard.js`)
يعتمد على حالة دخول وصلاحيات مؤقتة في `src/utils/authMock.js` (`isAuthenticated`, `role`):
```jsx
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { mockAuth } from "@/utils/authMock";
import { ROUTES } from "@/utils/routes";

export default function RouteGuard({ children, allowedRoles = [] }) {
  const router = useRouter();

  useEffect(() => {
    if (!mockAuth.isAuthenticated) {
      router.replace(ROUTES.LOGIN);
      return;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(mockAuth.role)) {
      router.replace(ROUTES.UNAUTHORIZED);
    }
  }, [router, allowedRoles]);

  if (!mockAuth.isAuthenticated) return null;
  if (allowedRoles.length > 0 && !allowedRoles.includes(mockAuth.role)) return null;
  return children;
}
```

### ج. التخطيط المشترك الداخلي (`src/app/dashboard/layout.js`)
تخطيط يضم القائمة الجانبية والشريط العلوي ومغلّف بحارس الدخول `RouteGuard` لحماية جميع المسارات الداخلية:
```jsx
import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import { ROUTES } from "@/utils/routes";

export default function DashboardLayout({ children }) {
  return (
    <RouteGuard>
      <div className="min-h-screen flex bg-slate-50">
        <aside className="w-60 bg-white border-l border-slate-200 p-4 space-y-2">
          <nav className="flex flex-col gap-2 text-sm">
            <Link href={ROUTES.DASHBOARD}>لوحة التحكم</Link>
            <Link href={ROUTES.ACADEMIC}>الإدارة الأكاديمية</Link>
            <Link href={ROUTES.OPERATIONS}>العمليات</Link>
            <Link href={ROUTES.ADMIN}>الإدارة (للمشرف فقط)</Link>
            <Link href={ROUTES.STUDENT_DETAILS(101)}>ملف الطالب #101</Link>
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between">
            <span>منطقة لوحة التحكم</span>
            <Link href={ROUTES.LOGIN}>صفحة الدخول</Link>
          </header>
          <main className="p-6">{children}</main>
        </div>
      </div>
    </RouteGuard>
  );
}
```

### د. صفحتا الأخطاء (`404` و `403`)
* **صفحة `404` (`src/app/not-found.js`):** تعرض رسالة «الصفحة غير موجودة» مع زر عودة للرئيسية (`ROUTES.HOME`).
* **صفحة `403` (`src/app/unauthorized/page.js`):** تعرض رسالة «غير مصرح بالوصول» مع زر عودة للوحة التحكم (`ROUTES.DASHBOARD`).

---

## 2. توثيق التحقق من معايير القبول الأربعة

1. **كل المسارات المخططة معرّفة وتعمل:**
   * **الاختبار:** تشغيل `npm run build` والتحقق من شجرة المسارات (`/`, `/login`, `/unauthorized`, `/_not-found`, `/dashboard`, `/dashboard/academic`, `/dashboard/operations`, `/dashboard/admin`, `/dashboard/students/[id]`).
   * **النتيجة:** نجح — اكتمل البناء (`48ms`) دون أخطاء.

2. **غير المسجل يُحوّل لصفحة الدخول:**
   * **الاختبار:** ضبط `isAuthenticated: false` في `authMock.js` ومحاولة فتح `/dashboard`.
   * **النتيجة:** نجح — قام `RouteGuard` بالتحويل التلقائي إلى `/login`.

3. **مسار خارج الصلاحية يعرض «غير مصرح»:**
   * **الاختبار:** ضبط `role: "student"` ومحاولة فتح `/dashboard/admin` (المحمية بـ `allowedRoles={["admin"]}`).
   * **النتيجة:** نجح — تم التحويل التلقائي إلى `/unauthorized` (صفحة 403).

4. **المسارات الديناميكية تستقبل المعرّفات:**
   * **الاختبار:** فتح المسار `/dashboard/students/[id]` باستخدام المعرّف النموذجي `101` (`/dashboard/students/101`) عبر `useParams()` داخل `<Suspense>`.
   * **النتيجة:** نجح — استقبلت الصفحة المعرّف وعرضت: `ملف الطالب رقم: 101`.

## 3. مخرج التحقق من البناء (`npm run build`)
```text
✓ Finalizing page optimization in 48ms

Route (app)
├ ○ /
├ ○ /_not-found
├ ○ /dashboard
├ ○ /dashboard/academic
├ ○ /dashboard/admin
├ ○ /dashboard/operations
├ ◐ /dashboard/students/[id]
├ ○ /login
├ ○ /test-libs
└ ○ /unauthorized
```