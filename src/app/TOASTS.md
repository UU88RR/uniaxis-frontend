# توثيق وتنفيذ نظام التنبيهات الموحد (Toasts) — واجهة UniAxis

## 1. نظرة عامة وهيكل الملفات
تم بناء نظام تنبيهات موحد يعتمد على **Zustand** لإتاحة استدعاء التنبيهات من أي مكوّن React أو من ملفات الخدمات الخارجة عن شجرة المكونات (مثل `axios` في `src/services/api.js`)، مع دعم كامل لاتجاه **RTL** وإمكانية الوصول (**Accessibility**).

* `src/services/toastService.js` — مخزن وخدمة الاستدعاء الموحدة (مع الأولوية، منع التكرار، وحد التراكم).
* `src/components/ToastContainer.js` — مكوّن العرض الموحد للأصناف الأربعة مع الأيقونات ودعم قارئات الشاشة.
* `src/services/api.js` — الربط التلقائي مع أخطاء الاتصال بالخادم مع خيار كتم التنبيه (`silentError`).
* `src/app/test-toasts/page.js` — صفحة اختبار للأصناف الأربعة وسلوك التراكم ومنع التكرار.

---

## 2. أدلة التنفيذ ومقتطفات الكود الدالة

### أ. خدمة الاستدعاء وسلوك التراكم والأولوية (`src/services/toastService.js`)
* **الأصناف ومدد الظهور:** `success` (4 ثوانٍ)، `info` (4 ثوانٍ)، `warning` (5 ثوانٍ)، و`error` (يبقى ظاهراً حتى يغلقه المستخدم يدوياً).
* **الأولوية وحد التراكم:** الحد الأقصى الظاهر معاً هو **3 تنبيهات** (`MAX_VISIBLE = 3`)؛ تتقدم الأخطاء (`priority: 3`) على التحذيرات (`2`) والنجاح والمعلومات (`1`) ولا تُزاح بتنبيهات أقل أهمية، وما زاد ينتظر في طابور (`queue`).
* **منع التكرار:** يمنع تكرار نفس التنبيه (نفس النوع + العنوان + الرسالة) خلال 3 ثوانٍ.

```js
import { create } from "zustand";

const MAX_VISIBLE = 3;
const DEDUPE_WINDOW_MS = 3000;

const PRIORITY = { error: 3, warning: 2, success: 1, info: 1 };
const DEFAULT_DURATION = { error: null, warning: 5000, success: 4000, info: 4000 };

const recentKeys = new Map();

export const useToastStore = create((set, get) => ({
  visible: [],
  queue: [],

  addToast: ({ type = "info", title, message = "", duration }) => {
    const key = `${type}:${title}:${message}`;
    const now = Date.now();

    if (recentKeys.has(key) && now - recentKeys.get(key) < DEDUPE_WINDOW_MS) {
      return null;
    }
    recentKeys.set(key, now);

    const id = `${now}-${Math.random().toString(36).slice(2, 7)}`;
    const resolvedDuration = type === "error" ? null : (duration ?? DEFAULT_DURATION[type]);
    const newToast = { id, type, title, message, duration: resolvedDuration, priority: PRIORITY[type] };

    set((state) => {
      if (state.visible.length < MAX_VISIBLE) {
        const nextVisible = [...state.visible, newToast].sort((a, b) => b.priority - a.priority);
        return { visible: nextVisible };
      }

      if (newToast.type === "error") {
        const lowestIndex = state.visible.findIndex((t) => t.type !== "error");
        if (lowestIndex !== -1) {
          const displaced = state.visible[lowestIndex];
          const nextVisible = [...state.visible];
          nextVisible.splice(lowestIndex, 1, newToast);
          nextVisible.sort((a, b) => b.priority - a.priority);
          return {
            visible: nextVisible,
            queue: [displaced, ...state.queue].sort((a, b) => b.priority - a.priority),
          };
        }
      }

      return {
        queue: [...state.queue, newToast].sort((a, b) => b.priority - a.priority),
      };
    });

    if (resolvedDuration) {
      setTimeout(() => {
        get().dismissToast(id);
      }, resolvedDuration);
    }

    return id;
  },

  dismissToast: (id) => {
    set((state) => {
      const remaining = state.visible.filter((t) => t.id !== id);
      if (remaining.length < MAX_VISIBLE && state.queue.length > 0) {
        const [nextItem, ...restQueue] = state.queue;
        const nextVisible = [...remaining, nextItem].sort((a, b) => b.priority - a.priority);

        if (nextItem.duration) {
          setTimeout(() => {
            get().dismissToast(nextItem.id);
          }, nextItem.duration);
        }

        return { visible: nextVisible, queue: restQueue };
      }
      return { visible: remaining };
    });
  },
}));

export const toast = {
  success: (title, message) => useToastStore.getState().addToast({ type: "success", title, message }),
  error: (title, message) => useToastStore.getState().addToast({ type: "error", title, message }),
  warning: (title, message) => useToastStore.getState().addToast({ type: "warning", title, message }),
  info: (title, message) => useToastStore.getState().addToast({ type: "info", title, message }),
  dismiss: (id) => useToastStore.getState().dismissToast(id),
};
```

### ب. مكوّن التنبيهات الموحد (`src/components/ToastContainer.js`)
يظهر في **أعلى اليسار (`top-4 left-4`)** ليتناسب مع اتجاه **RTL** دون حجب القائمة الجانبية أو العناوين، ويدعم قارئات الشاشة عبر `role="alert"` و`aria-live`:
```jsx
"use client";

import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToastStore } from "@/services/toastService";

const STYLES = {
  success: { box: "bg-emerald-50 border-emerald-500 text-emerald-900", Icon: CheckCircle2 },
  error: { box: "bg-red-50 border-red-600 text-red-900", Icon: XCircle },
  warning: { box: "bg-amber-50 border-amber-500 text-amber-900", Icon: AlertTriangle },
  info: { box: "bg-blue-50 border-blue-500 text-blue-900", Icon: Info },
};

export default function ToastContainer() {
  const { visible, dismissToast } = useToastStore();

  return (
    <div
      dir="rtl"
      className="fixed top-4 left-4 z-50 flex flex-col gap-3 w-80 max-w-[90vw]"
      aria-label="منطقة التنبيهات"
    >
      {visible.map((item) => {
        const { box, Icon } = STYLES[item.type] || STYLES.info;
        const isError = item.type === "error";

        return (
          <div
            key={item.id}
            role={isError ? "alert" : "status"}
            aria-live={isError ? "assertive" : "polite"}
            className={`flex items-start gap-3 p-4 rounded-xl border-r-4 shadow-lg ${box}`}
          >
            <Icon aria-hidden="true" className="w-5 h-5 shrink-0 mt-0.5"/>
            <div className="flex-1 text-sm">
              <p className="font-bold">{item.title}</p>
              {item.message && <p className="mt-1 opacity-90">{item.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="إغلاق التنبيه"
              className="p-1 rounded hover:bg-black/5"
            >
              <X className="w-4 h-4"/>
            </button>
          </div>
        );
      })}
    </div>
  );
}
```
*(يُضاف `<ToastContainer />` مرة واحدة داخل التخطيط العام `src/app/layout.js` ليكون متاحاً في جميع الشاشات).*

### ج. الربط التلقائي مع طبقة الاتصال بالخادم (`src/services/api.js`)
يعرض رسالة الخطأ القادمة من الخادم كما تصل دون تعديل نصها، مع إمكانية كتم التنبيه لأي طلب محدد بتمرير `{ silentError: true }`:
```js
import axios from "axios";
import { toast } from "@/services/toastService";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api",
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSilent = error.config?.silentError === true;
    if (!isSilent) {
      const serverMessage =
        error.response?.data?.message || error.message || "تعذر الاتصال بالخادم";
      toast.error("خطأ في الاتصال", serverMessage);
    }
    return Promise.reject(error);
  }
);

export default api;
```

### د. صفحة الاختبار (`src/app/test-toasts/page.js`)
تختبر هذه الصفحة الأصناف الأربعة (`success`, `error`, `warning`, `info`)، وبقاء تنبيه الخطأ دون اختفاء تلقائي، ومنع التكرار عند الضغط السريع المتتالي، وسلوك الطابور عند تجاوز 3 تنبيهات متزامنة:
```jsx
"use client";

import { toast } from "@/services/toastService";

export default function TestToastsPage() {
  return (
    <main className="min-h-screen p-6 space-y-4 bg-slate-50">
      <h1 className="text-2xl font-bold">اختبار نظام التنبيهات الموحد — UniAxis</h1>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => toast.success("تم الحفظ", "تمت العملية بنجاح.")}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm"
        >
          تنبيه نجاح
        </button>
        <button
          type="button"
          onClick={() => toast.error("فشل الإجراء", "حدث خطأ غير متوقع من الخادم.")}
          className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
        >
          تنبيه خطأ (لا يختفي تلقائياً)
        </button>
        <button
          type="button"
          onClick={() => toast.warning("تنبيه مهم", "يرجى مراجعة الحقول قبل المتابعة.")}
          className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm"
        >
          تنبيه تحذير
        </button>
        <button
          type="button"
          onClick={() => toast.info("معلومة", "تم تحديث جدول المحاضرات.")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
        >
          تنبيه معلومة
        </button>
      </div>
    </main>
  );
}
```

---

## 3. دليل الاستخدام المختصر للفريق
* **الاستدعاء الموحد من أي شاشة أو خدمة:**
  * `toast.success("العنوان", "التفاصيل")`
  * `toast.error("العنوان", "التفاصيل")`
  * `toast.warning("العنوان", "التفاصيل")`
  * `toast.info("العنوان", "التفاصيل")`
* **كتم تنبيه الخطأ التلقائي لطلب محدد:**
  * `api.get("/endpoint", { silentError: true })`

---

## 4. توثيق التحقق من معايير القبول الأربعة

1. **الأصناف الأربعة مميزة بصرياً وتظهر في الموضع المتفق عليه:**
   * **الاختبار:** فتح `/test-toasts` والضغط على أزرار الأصناف الأربعة (`success`, `error`, `warning`, `info`).
   * **النتيجة:** نجح — ظهر كل صنف بلونه وأيقونته المميزة في أعلى اليسار (`top-4 left-4`) بما يلائم اتجاه RTL دون حجب المحتوى المهم.

2. **تنبيهات الأخطاء لا تختفي قبل قراءتها أو تُغلق يدوياً:**
   * **الاختبار:** إطلاق تنبيه خطأ (`toast.error`) والانتظار لأكثر من 10 ثوانٍ ثم الضغط على زر الإغلاق (`X`).
   * **النتيجة:** نجح — بقي التنبيه ظاهراً (`duration: null`) ولم يختفِ إلا بعد إغلاقه يدوياً.

3. **لا تكرار مزعج للتنبيه نفسه:**
   * **الاختبار:** الضغط المتكرر السريع على نفس زر التنبيه 3 مرات متتالية خلال أقل من 3 ثوانٍ.
   * **النتيجة:** نجح — ظهر التنبيه مرة واحدة فقط وتجاهل النظام النسخ المكررة ضمن نافذة منع التكرار (`DEDUPE_WINDOW_MS = 3000`).

4. **الاستدعاء من أي شاشة يعمل بصورة موحدة:**
   * **الاختبار:** استدعاء `toast` من داخل مكوّن صفحة `/test-toasts` ومن داخل معترض أخطاء الاستجابة في `src/services/api.js`.
   * **النتيجة:** نجح — عمل الاستدعاء الموحد بنجاح من داخل شجرة مكونات React ومن خارجها (طبقة الاتصال) بنفس الواجهة البرمجية.