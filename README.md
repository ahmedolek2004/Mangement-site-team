# Plan B Team

تطبيق React لإدارة المشاريع والمهام، متابعة الفريق، مراجعة طلبات الانضمام، والتعليقات والتنبيهات. يستخدم Supabase للمصادقة وقاعدة PostgreSQL، وVercel للنشر من مستودع GitHub.

## 1) إنشاء مشروع Supabase من البداية

1. افتح [supabase.com](https://supabase.com/) وسجّل الدخول، ثم اختر **New project**.
2. اختر مؤسسة أو أنشئ واحدة، وسمِّ المشروع `plan-b-team`.
3. أنشئ كلمة مرور قوية لقاعدة البيانات واحفظها في مدير كلمات مرور. **لا تضعها في GitHub ولا ترسلها في المحادثة**؛ التطبيق لا يحتاجها.
4. اختر أقرب منطقة جغرافية لأغلب أعضاء الفريق، ثم انتظر حتى يكتمل إنشاء المشروع.
5. من القائمة افتح **SQL Editor → New query**، وانسخ محتوى الملف [`supabase/schema.sql`](supabase/schema.sql) بالكامل، والصقه، ثم اضغط **Run**. ينشئ هذا الجداول، وسياسات RLS، وملف العضو التلقائي عند التسجيل، والتنبيهات.

## 2) إعداد تسجيل الدخول في Supabase

1. افتح **Authentication → Providers → Email** وتأكد أن تسجيل البريد وكلمة المرور مفعّل.
2. اترك **Confirm email** مفعّلًا للإنتاج؛ الحساب الجديد يظل `pending` حتى يوافق عليه مدير.
3. افتح **Authentication → URL Configuration**:
   - اضبط **Site URL** مؤقتًا على `http://localhost:5173`.
   - أضف `http://localhost:5173/**` إلى **Redirect URLs**.
   - بعد النشر، أضف `https://YOUR-VERCEL-DOMAIN/**` ونطاقك الخاص إن وُجد. سنغيّر **Site URL** إلى رابط Vercel بعد أول نشر.

## 3) توصيل التطبيق محليًا

1. الملف `.env` المحلي موجود/خاص ولا ترفعه إلى GitHub. إذا كان عندك ملف قائم، افتحه وأزل متغيرات Firebase القديمة وأضف القيم التالية. إذا لم يكن موجودًا، انسخ `.env.example` إلى `.env`.
2. من **Project Settings → API** (أو **Connect**) انسخ **Project URL** والمفتاح العام **Publishable key**. في المشاريع القديمة قد يظهر باسم `anon`.
3. ضع القيم في `.env` بهذا الشكل، مع استبدال الأمثلة بالقيم التي نسختها:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-publishable-or-anon-key
   ```

4. من مجلد المشروع شغّل:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

   في PowerShell على Windows استخدم `npm.cmd` إذا منع النظام تشغيل `npm.ps1`. في macOS/Linux استخدم `npm`.

5. افتح رابط Vite المحلي، ثم اختر **Request to join** وأنشئ الحساب الأول بالبريد الذي سيصبح مديرًا. أكّد البريد من الرسالة إذا كان تأكيد البريد مفعّلًا.
6. بعد التسجيل، افتح **SQL Editor** وشغّل هذا الأمر مع استبدال البريد:

   ```sql
   update public.profiles
   set role = 'admin', approval_status = 'approved'
   where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
   ```

   هذه خطوة تأسيسية لمرة واحدة. بعد ذلك، يوافق المدير على الأعضاء ويغيّر الأدوار من صفحة **Your team** في التطبيق.

> مفتاح `publishable` أو `anon` فقط هو المسموح بوضعه في واجهة المتصفح. لا تضع أبدًا مفتاح `service_role` أو أي مفتاح سري في متغير يبدأ بـ `VITE_` أو في GitHub.

## 4) ربط GitHub والنشر على Vercel

1. ارفع تغييرات المشروع إلى مستودع GitHub. ارفع `.env.example`، لكن **لا ترفع `.env`**.
2. في [Vercel](https://vercel.com/)، اختر **Add New → Project** ثم استورد مستودع GitHub.
3. اترك إعدادات Vite الافتراضية، أو تأكد من القيم التالية:
   - Build command: `npm run build`
   - Output directory: `dist`
4. من إعدادات Vercel، أضف المتغيرين التاليين لبيئات **Production** و**Preview** و**Development**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. انشر التطبيق. انسخ رابط Vercel إلى **Supabase → Authentication → URL Configuration**، وأضفه إلى **Redirect URLs**، واجعله **Site URL**. أعد النشر إذا طلب Vercel ذلك.
6. بعد ربط GitHub بـVercel، كل `push` إلى الفرع المتصل ينشئ نشرًا تلقائيًا. ملف `vercel.json` يضبط الروابط الداخلية مثل `/app/tasks`.

## الوظائف الموجودة

- React + Vite، واجهة إنجليزية متجاوبة، وألوان متناسقة كحلي/تركواز.
- طلبات تسجيل بالبريد وكلمة المرور، وموافقة إدارية قبل الدخول.
- مشاريع ومهام، عرض Kanban وجدول، حالات وأولويات ومسؤولون ومواعيد.
- تعليقات وتنبيهات، دليل الفريق، مراجعة طلبات الانضمام، وملخص تقدم.
- صلاحيات قاعدة بيانات RLS لملفات الأعضاء والمشاريع والمهام والتعليقات والتنبيهات.

## الفحص محليًا

```sh
npm run test
npm run build
```

إذا لم تُضف مفاتيح Supabase بعد، يعرض التطبيق شاشة إعداد بدل أن يتعطل. لا تتم عملية نقل بيانات Firebase القديمة؛ قاعدة البيانات الجديدة تبدأ فارغة كما اخترت.
