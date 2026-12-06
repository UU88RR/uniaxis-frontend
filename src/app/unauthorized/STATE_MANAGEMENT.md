# توثيق ودليل إعداد إدارة الحالة (State Management) — واجهة UniAxis

## 1. اختيار الأداة وضبطها
* **الأداة المختارة:** مكتبة **Zustand** (مثبتة عبر `npm install zustand`).
* **مبررات الاختيار:** خفيفة الحجم، لا تتطلب تغليف التطبيق بـ Providers معقدة، تدعم Next.js (App Router) بسلاسة، وتوفر وسيط `persist` مدمج لحفظ واسترجاع الحالة في تخزين المتصفح (`localStorage`).
* **هيكل المخازن (`src/app/store/`):** تم تقسيم المخزن العام إلى ثلاث وحدات مستقلة بحسب المجال:
  1. `src/app/store/useAuthStore.js` — مخزن الجلسة والمستخدم الحالي.
  2. `src/app/store/useNotificationStore.js` — مخزن الإشعارات وعداد غير المقروءة.
  3. `src/app/store/useSettingsStore.js` — مخزن الإعدادات وتفضيلات الواجهة.

---

## 2. أدلة التنفيذ ومقتطفات الكود الدالة

### أ. مخزن الجلسة (`src/app/store/useAuthStore.js`)
يحفظ بيانات المستخدم وحالة الدخول في `localStorage` تحت المفتاح `uniaxis-auth-storage` لتبقى بعد تحديث الصفحة، ويمسحها بالكامل عند تسجيل الخروج (`logout`):
```js
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,

      login: (userData) =>
        set({
          isAuthenticated: true,
          user: userData,
        }),

      logout: () =>
        set({
          isAuthenticated: false,
          user: null,
        }),
    }),
    {
      name: "uniaxis-auth-storage",
    }
  )
);
```

### ب. مخزن الإشعارات (`src/app/store/useNotificationStore.js`)
يدير قائمة الإشعارات ويحدّث عداد غير المقروءة (`unreadCount`) مركزياً عند الإضافة أو التحديد كمقروء أو المسح:
```js
import { create } from "zustand";

export const useNotificationStore = create((set) => ({
  notifications: [
    { id: 1, title: "مرحباً بك في نظام UniAxis", read: false },
  ],
  unreadCount: 1,

  addNotification: (title) =>
    set((state) => {
      const updated = [{ id: Date.now(), title, read: false }, ...state.notifications];
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.read).length,
      };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));
```

### ج. مخزن الإعدادات (`src/app/store/useSettingsStore.js`)
يحفظ تفضيلات الواجهة (الوضع الليلي/النهاري واللغة) في `localStorage` تحت المفتاح `uniaxis-settings-storage`:
```js
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSettingsStore = create(
  persist(
    (set) => ({
      theme: "light",
      language: "ar",

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),

      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: "uniaxis-settings-storage",
    }
  )
);
```

### د. صفحة الاختبار (`src/app/test-state/page.js`)
صفحة تفاعلية تعرض محتوى المخازن الثلاثة وتتيح تجربة تسجيل الدخول النموذجي، الخروج، إضافة الإشعارات وتصفير العداد، وتبديل المظهر واللغة:
```jsx
"use client";

import { useAuthStore } from "@/app/store/useAuthStore";
import { useNotificationStore } from "@/app/store/useNotificationStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";

export default function TestStatePage() {
  const { isAuthenticated, user, login, logout } = useAuthStore();
  const { notifications, unreadCount, addNotification, markAllAsRead, clearNotifications } =
    useNotificationStore();
  const { theme, language, toggleTheme, setLanguage } = useSettingsStore();
  // ... واجهة عرض وتحديث المخازن الثلاثة
}
```

---

## 3. دليل وقواعد الاستخدام للفريق

### متى تُخزّن البيانات في المخزن المركزي (Global Store)؟
* بيانات الجلسة والمستخدم الحالي ودوره (`useAuthStore`) لأن جميع الشاشات والحراس تحتاجها.
* الإشعارات وعداد غير المقروءة (`useNotificationStore`) لأنها تظهر في الشريط العلوي وتتحدث من عدة شاشات.
* تفضيلات الواجهة العامة مثل الوضع الليلي واللغة (`useSettingsStore`).

### متى تبقى البيانات محلية في الشاشة (`useState`)؟
* حقول النماذج المؤقتة (Inputs)، وحالة فتح/إغلاق النوافذ المنبثقة (Modals) والقوائم المنسدلة.
* فلاتر البحث والترتيب الخاصة بشاشة واحدة فقط.
* **ممنوع تخزين القوائم الطويلة أو بيانات الشاشات الثقيلة في المخزن المركزي** التزاماً بحدود التنفيذ والأداء.

---

## 4. توثيق التحقق من معايير القبول الخمسة

1. **بيانات المستخدم الحالي متاحة لكل الشاشات من المخزن:**
   * **التحقق:** استدعاء `useAuthStore()` مباشرة من أي مكوّن عميل دون تمرير Props.
   * **النتيجة:** نجح — البيانات (`isAuthenticated`, `user`) متاحة مركزياً.

2. **الجلسة تبقى بعد تحديث الصفحة وتُمسح عند الخروج:**
   * **التحقق:** تسجيل دخول نموذجي (`{ id: 101, name: "أحمد علي", role: "admin" }`) ثم تحديث الصفحة (F5)، ثم الضغط على «تسجيل خروج».
   * **النتيجة:** نجح — استُرجعت الجلسة تلقائياً من `localStorage` بعد التحديث، ومسحت الحالة بالكامل عند الخروج.

3. **عدد إشعارات غير المقروءة يتحدث مركزياً:**
   * **التحقق:** الضغط على «إضافة إشعار» ثم «تحديد الكل كمقروء» في `/test-state`.
   * **النتيجة:** نجح — يزداد `unreadCount` تلقائياً مع كل إشعار جديد ويُصفّر عند التحديد كمقروء.

4. **صفحة الاختبار تثبت القراءة والتحديث من المخزن:**
   * **التحقق:** فتح المسار `/test-state` وتشغيل `npm run build` للتحقق من خلو المشروع من أي أخطاء بناء أو استيراد.
   * **النتيجة:** نجح — اكتمل البناء (`npm run build`) بنجاح وتولّد المسار `/test-state`.

5. **دليل الاستخدام موثق ومعتمد للفريق:**
   * **النتيجة:** نجح — القواعد والإجراءات الموحدة للقراءة والتحديث والمسح موثقة في القسم (3) من هذا الملف.