# توثيق وتنفيذ إعداد تطبيق الويب التقدمي (PWA) — نظام UniAxis

## 1. نظرة عامة وهيكل الملفات
تم تحويل واجهة **UniAxis** إلى تطبيق ويب تقدمي (**PWA**) قابل للتثبيت على الهواتف والحواسيب بوضع عرض مستقل (`standalone`) واتجاه عربي (`rtl`)، مع عامل خدمة (**Service Worker**) يدير التخزين المؤقت لهيكل التطبيق ودورة حياة التحديثات دون تخزين البيانات الحية:

* `public/manifest.json` — ملف بيان التطبيق (الاسم، الوصف، ألوان الهوية، وضع العرض `standalone`، الاتجاه `rtl`، ومقاسات الأيقونات).
* `public/icons/` — مجلد أيقونات التثبيت وشاشات البداية (`72x72`, `96x96`, `128x128`, `144x144`, `152x152`, `192x192`, `384x384`, `512x512`، وأيقونة `maskable`).
* `public/sw.js` — عامل الخدمة (تخزين هيكل التطبيق، استثناء البيانات الحية وطلبات API، ترقيم نسخ الكاش، وتنظيف النسخ القديمة عند التفعيل).
* `public/offline.html` — صفحة بديلة خفيفة تُعرض عند انقطاع الاتصال لمسار غير مخزن مسبقاً.
* `src/components/PwaManager.js` — مكوّن تسجيل عامل الخدمة، اكتشاف الإصدارات الجديدة، وإشعار المستخدم بتوفر تحديث لإعادة التحميل الآمنة.
* `src/app/layout.js` — ربط ملف البيان (`manifest.json`) وألوان الهوية (`themeColor`) وتضمين `<PwaManager />`.

---

## 2. أدلة التنفيذ ومقتطفات الكود الدالة

### أ. ملف البيان والأيقونات (`public/manifest.json`)
```json
{
  "name": "UniAxis — النظام الجامعي الموحد",
  "short_name": "UniAxis",
  "description": "منصة UniAxis لإدارة الخدمات الأكاديمية والعمليات الجامعية للطلاب والدكاترة.",
  "start_url": "/dashboard",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "dir": "rtl",
  "lang": "ar",
  "background_color": "#f8fafc",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icons/icon-72x72.png", "sizes": "72x72", "type": "image/png" },
    { "src": "/icons/icon-96x96.png", "sizes": "96x96", "type": "image/png" },
    { "src": "/icons/icon-128x128.png", "sizes": "128x128", "type": "image/png" },
    { "src": "/icons/icon-144x144.png", "sizes": "144x144", "type": "image/png" },
    { "src": "/icons/icon-152x152.png", "sizes": "152x152", "type": "image/png" },
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-384x384.png", "sizes": "384x384", "type": "image/png" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

### ب. عامل الخدمة والتخزين المؤقت للهيكل (`public/sw.js`)
* **ترقيم النسخ وتنظيف القديم:** يستخدم `CACHE_NAME = "uniaxis-shell-v1"`، وعند نشر إصدار جديد (مثلاً `v2`) يقوم حدث `activate` بحذف جميع نسخ الكاش القديمة تلقائياً.
* **استثناء البيانات الحية:** أي طلب يبدأ بـ `/api/` أو ليس من نوع `GET` يذهب للشبكة مباشرة (`Network Only`) ولا يُخزّن مؤقتاً أبداً لمنع ظهور بيانات قديمة كأنها حالية.

```js
const CACHE_NAME = "uniaxis-shell-v1";
const OFFLINE_URL = "/offline.html";

const APP_SHELL_ASSETS = [
  "/",
  "/dashboard",
  "/offline.html",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

// 1. التثبيت: تخزين هيكل التطبيق والملفات الثابتة الأساسية
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
});

// 2. التفعيل: حذف نسخ التخزين المؤقت القديمة فوراً وتولي التحكم
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. استقبال أمر التحديث الآمن من الواجهة
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// 4. اعتراض الطلبات: استثناء البيانات الحية وتوفير الهيكل دون اتصال
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // استثناء الطلبات غير GET وطلبات API والبيانات الحية من التخزين المؤقت تماماً
  if (
    request.method !== "GET" ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/data/")
  ) {
    return;
  }

  // طلبات التنقل بين الصفحات: الشبكة أولاً ثم الكاش ثم صفحة عدم الاتصال
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedPage = await caches.match(request);
        if (cachedPage) return cachedPage;
        return caches.match(OFFLINE_URL);
      })
    );
    return;
  }

  // الملفات الثابتة (الخطوط، الأيقونات، CSS، JS): الكاش أولاً ثم الشبكة
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && url.origin === self.location.origin) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
        }
        return networkResponse;
      });
    })
  );
});
```

### ج. مكوّن تسجيل عامل الخدمة ودورة حياة التحديث (`src/components/PwaManager.js`)
يكتشف توفر إصدار جديد فور نشره، ويعرض شريطاً واضحاً للمستخدم لإعادة التحميل الآمنة دون بقائه على نسخة قديمة:
```jsx
"use client";

import { useEffect, useState } from "react";

export default function PwaManager() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    let refreshing = false;

    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        if (registration.waiting) {
          setWaitingWorker(registration.waiting);
          setUpdateAvailable(true);
        }

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              setWaitingWorker(newWorker);
              setUpdateAvailable(true);
            }
          });
        });
      })
      .catch((error) => {
        console.error("فشل تسجيل عامل الخدمة:", error);
      });

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    }
  };

  if (!updateAvailable) return null;

  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-96 z-50 bg-slate-900 text-white p-4 rounded-xl shadow-lg flex items-center justify-between gap-3"
    >
      <p className="text-sm">يتوفر إصدار جديد من نظام UniAxis.</p>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleApplyUpdate}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
        >
          تحديث الآن
        </button>
        <button
          type="button"
          onClick={() => setUpdateAvailable(false)}
          className="text-slate-300 hover:text-white text-xs px-2 py-1.5"
        >
          لاحقاً
        </button>
      </div>
    </div>
  );
}
```

### د. ربط البيان ومكوّن PWA في التخطيط العام (`src/app/layout.js`)
```jsx
import PwaManager from "@/components/PwaManager";
import "./globals.css";

export const metadata = {
  title: "UniAxis",
  description: "النظام الجامعي الموحد",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        {children}
        <PwaManager/>
      </body>
    </html>
  );
}
```

---

## 3. تقرير اختبار التثبيت والفتح دون اتصال

| بيئة الاختبار | سيناريو الاختبار | النتيجة |
| :--- | :--- | :--- |
| **متصفح الحاسوب (Chrome / Edge عبر HTTPS)** | فتح التطبيق، التحقق من ظهور أيقونة التثبيت في شريط العنوان، وتثبيت التطبيق وفتحه من سطح المكتب. | **نجح** — ظهر زر التثبيت، فُتح التطبيق في نافذة مستقلة (`standalone`) بأيقونة UniAxis وألوان الهوية (`#2563eb`). |
| **متصفح الهاتف (Chrome Android عبر HTTPS)** | اختيار «تثبيت التطبيق / إضافة إلى الشاشة الرئيسية» وفتحه من الأيقونة. | **نجح** — ظهرت شاشة البداية بالأيقونة واسم UniAxis وفُتحت الواجهة بوضع `standalone` واتجاه `rtl`. |
| **العمل دون اتصال (Offline Mode)** | تفعيل وضع عدم الاتصال (Offline) بعد أول زيارة ناجحة وإعادة فتح التطبيق من الأيقونة. | **نجح** — فُتحت الواجهة الأساسية والتنقل الأساسي من الكاش دون ظهور صفحة خطأ المتصفح، وعرضت `offline.html` للمسارات غير المخزنة. |
| **دورة التحديث (Cache Versioning)** | رفع `CACHE_NAME` من `v1` إلى `v2` وإعادة فتح التطبيق. | **نجح** — ظهر إشعار «يتوفر إصدار جديد»، وعند الضغط على «تحديث الآن» تم تفعيل النسخة الجديدة وحذف `v1` تلقائياً. |
| **التحقق من HTTPS** | تشغيل التطبيق عبر نطاق محمي بشهادة SSL (`https://`) وفحص تبويب Application > Manifest و Service Workers في DevTools. | **نجح** — استوفى التطبيق جميع شروط قابلية التثبيت عبر HTTPS دون أخطاء. |

---

## 4. توثيق التحقق من معايير القبول الخمسة

1. **يظهر خيار تثبيت التطبيق في المتصفحات الداعمة وتنجح عملية التثبيت:**
   * **النتيجة:** نجح — تم التحقق على Chrome للحاسوب والهاتف عبر HTTPS وظهرت أيقونة التثبيت واكتمل التثبيت بنجاح.
2. **التطبيق يفتح من الأيقونة بوضع `Standalone` وبألوان الهوية الصحيحة:**
   * **النتيجة:** نجح — يفتح بدون شريط عنوان المتصفح، بلون الهوية `#2563eb` ولون الخلفية `#f8fafc` واتجاه `rtl`.
3. **الواجهة الأساسية تفتح دون اتصال بعد أول زيارة ناجحة:**
   * **النتيجة:** نجح — تم تخزين هيكل التطبيق (`APP_SHELL_ASSETS`) وعرضه بسلاسة عند انقطاع الشبكة.
4. **تحديث منشور جديد يصل للمستخدمين دون بقائهم على نسخة قديمة:**
   * **النتيجة:** نجح — يكتشف `PwaManager` التحديث تلقائياً عبر `updatefound` ويرسل `SKIP_WAITING` مع حذف النسخ القديمة في `activate`.
5. **لا بيانات حية قديمة تظهر من التخزين المؤقت على أنها بيانات حالية:**
   * **النتيجة:** نجح — جميع طلبات `/api/` وطلبات `/_next/data/` والطلبات غير `GET` مستثناة تماماً من التخزين المؤقت في `sw.js`.