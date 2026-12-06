<!-- This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details. -->


# UniAxis — مشروع الواجهة الأمامية (Frontend)

مشروع الواجهة الأمامية لنظام **UniAxis (نظام مساعد الأقسام الجامعية)**، مهيأ للعمل محلياً لدى جميع أعضاء الفريق بنفس الإعدادات مع دعم كامل للغة العربية واتجاه **RTL**.

---

## 1. المتطلبات الأساسية
* **Node.js** الإصدار 18.17 أو أحدث (مختبر على v22.13.1).
* مدير الحزم **npm** (يُثبّت تلقائياً مع Node.js).

---

## 2. هيكل مجلدات المشروع
```text
uniaxis-frontend/
├── .env.example          # ملف مثال لمتغيرات البيئة الخاصة بالاتصال بالخادم
├── package.json          # إعدادات المشروع وسكربتات التشغيل والبناء
├── README.md             # دليل التثبيت والتشغيل وهيكل المشروع
└── src/
    ├── app/              # الصفحات والتخطيط العام (Pages & Layout - App Router)
    ├── components/       # المكونات المشتركة القابلة لإعادة الاستخدام
    ├── services/         # خدمات الاتصال بواجهات برمجة التطبيقات (API)
    ├── utils/            # الدوال والأدوات المساعدة
    └── assets/           # الأصول الثابتة (الصور، الأيقونات، الخطوط)