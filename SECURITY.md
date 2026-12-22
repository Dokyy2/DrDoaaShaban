# أمان موقع عيادة د. دعاء شعبان (main)

## الحالة الحالية — 2026-12-22
- الموقع العام على GitHub Pages، والحجز الحالي عبر Google Apps Script/Sheet كما هو. لا توجد لوحة إدارة في main، والدكتورة مكتفية بإكسل حاليًا؛ الداشبورد في فرع `with-admin-2026-11-19` فقط ولم يُدمج.
- أُضيفت Content-Security-Policy عبر meta (GitHub Pages لا يسمح بهيدرز مخصصة): سكربتات من نفس الموقع فقط مع بصمة JSON-LD، ومنع object/base/form الخارجية، واتصال الحجز مقصور على script.google.com وscript.googleusercontent.com، وإطارات الخريطة والمساعد فقط.
- أُزيلت معالجات onclick inline واستُبدلت بـ data-action + تفويض أحداث في js/main.js حتى تعمل CSP من دون unsafe-inline للسكربتات.
- Referrer-Policy عبر meta: strict-origin-when-cross-origin، وروابط target=_blank تحمل rel=noopener noreferrer.

## حدود GitHub Pages
لا يمكن ضبط X-Frame-Options/frame-ancestors أو HSTS أو Permissions-Policy كـ HTTP headers على GitHub Pages؛ meta لا يعوّضها كلها. عند الانتقال لاستضافة/دومين خاص تُضبط الهيدرز خادميًا.

## تحضير الداشبورد مستقبلًا
1. لا تضع أي مفتاح سري (service_role / sb_secret_) في الواجهة أو الريبو؛ المفتاح publishable فقط مع RLS سليمة.
2. الحجز العام يمر عبر Edge Function خادمية، والتحقق من الصلاحيات على الخادم/قاعدة البيانات لا في الواجهة.
3. قبل أي بيانات مريضات حقيقية: تفعيل حماية كلمات المرور المسربة، نسخ احتياطي مجدول ومجرّب الاستعادة، ومراجعة صلاحيات كل دور بحسابات تجريبية.
4. يُفضّل جعل الريبو خاصًا أو فصل الداشبورد في ريبو خاص قبل الإنتاج.
