# تفعيل تحليلات نَفَس

تم تجهيز الموقع ليتكامل مع Google Analytics 4 وMicrosoft Clarity، مع إشعار موافقة لا يحمّل أي أداة قبل سماح الزائر. لا تُرسل الصفحة البريد الإلكتروني أو معلومات شخصية إلى أي من الأداتين.

## التفعيل في النشر الثابت

1. أنشئ Web data stream في Google Analytics 4 وانسخ **Measurement ID** الذي يبدأ بـ `G-`.
2. أنشئ مشروعًا في Microsoft Clarity وانسخ **Project ID**.
3. افتح `client/public/analytics-config.js` وضع القيم هنا:

```js
window.__NAFAS_ANALYTICS__ = {
  googleAnalytics: "G-XXXXXXXXXX",
  clarity: "your-clarity-project-id",
};
```

4. شغّل `pnpm check` ثم `pnpm build:static`.
5. احفظ checkpoint جديدًا وانشره.
6. افتح الموقع العام، اضغط «السماح بالتحليلات»، ثم راجع GA4 في **Realtime** وClarity بعد وصول أول جلسة.

يمكن استخدام `.env.local` بدل الملف العام أثناء التطوير:

```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_CLARITY_PROJECT_ID=your-clarity-project-id
```

المعرّفات السابقة عامة بطبيعتها، لكن لا تضع مفاتيح API أو كلمات مرور في ملفات الواجهة. الأحداث المجهزة هي: `page_view`، `search`، `rate_flavor`، `newsletter_signup`، `custom_button_click`، `scroll_depth`، و`faq_open`.
