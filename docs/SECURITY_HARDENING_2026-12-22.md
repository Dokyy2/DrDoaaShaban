# تقفيل الأمان — 2026-12-22

## اتعمل في الريبو (فرع with-admin فقط، من غير دمج ومن غير لمس بيانات حية)
1. `supabase/23_security_hardening.sql`: سحب تنفيذ anon/PUBLIC من كل دوال public/private، تثبيت search_path لكل SECURITY DEFINER، تفعيل RLS على كل جداول public وسحب منح anon المباشرة، ودالة `private.require_clinic_permission` fail-closed للمصفوفة.
2. `supabase/verify_security_hardening_readonly.sql`: فحوص قراءة فقط، المتوقع صفر صفوف.
3. الداشبورد: CSP meta صارمة (سكربتات self + jsdelivr، اتصال Supabase فقط، لا إطارات)، referrer no-referrer، noindex، وإخراج السكربتات inline إلى dashboard-boot.js.
4. `supabase/config.toml`: حد أدنى لكلمة المرور 12 ومتطلبات قوة وHIBP محليًا.

## لازم يتعمل من حساب Supabase بتاع باسم (مش من الريبو)
1. **حماية كلمات المرور المسربة**: Dashboard ← Authentication ← Sign In / Providers ← Email ← فعّل «Prevent use of leaked passwords» واحفظ. الميزة دي على خطة Pro فأعلى؛ لو الخطة Free هتفضل مقفولة ولازم ترقية أو قبول موثق للمخاطرة.
2. **تطبيق SQL بالترتيب** على مشروع التجربة أولًا: 21 ← 22 ← مصفوفة الصلاحيات ← permission_enforcement ← 23_security_hardening، ثم شغّل verify (صفر صفوف) وSecurity Advisor.
3. **مطابقة الهجرات**: `supabase migration list` وقارن بالسجل المستضاف (20 هجرة)، ثم `supabase db pull` لالتقاط المخطط الحالي كأساس، وراجع الفرق قبل أي `db push`. ممنوع db reset على المستضاف.
4. **MFA** لحساب المالك والدكتورة، ومراجعة جلسات Auth.
5. **نسخ احتياطي**: فعّل/وثّق النسخ المجدول ومدة الاحتفاظ حسب الخطة، وجرّب استعادة في مشروع معزول ببيانات اصطناعية.
6. **اختبار إساءة استخدام**: بحسابات مالك/دكتورة/سكرتارية/pending/anon، جرّب كل RPC مالي وإداري بعد سحب الصلاحية من المصفوفة، وسجّل النتيجة. الإخفاء في الواجهة مش حماية.
7. قبل إنتاج حقيقي: ريبو خاص أو فصل الداشبورد، ودومين/استضافة بهيدرز خادمية (HSTS وframe-ancestors) لأن GitHub Pages لا يسمح بها.

## بوابة الإطلاق
لا بيانات مريضات حقيقية قبل: نجاح verify، تفعيل HIBP أو قبول مخاطرة مكتوب، استعادة مجرّبة، واختبار أدوار كامل ببيانات اصطناعية.
