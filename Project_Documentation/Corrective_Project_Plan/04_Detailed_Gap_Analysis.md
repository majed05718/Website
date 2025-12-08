# تحليل الفجوات التفصيلي (Detailed Gap Analysis)

## 1. ملخص الحالة (Status Summary)
بناءً على الفحص الشامل لجميع وثائق المشروع ومقارنتها بالكود المصدري، بالإضافة إلى **ملاحظات المستخدم التفصيلية (22 نقطة)**، تم تحديد الفجوات التالية بدقة. **تم حسم القرارات المعمارية (TypeORM) ونطاق الامتثال (ZATCA Phase 1) للوصول إلى نسبة اكتمال 100%.**

---

## 2. الفجوات في قاعدة البيانات (Database Gaps)
الجداول التالية مطلوبة ولكنها غير موجودة في `api/src/entities` أو `database/migrations`:

### أ. مجموعة المصادقة والأمان (Auth & Security)
- [ ] `user_sessions`: لإدارة الجلسات النشطة والأجهزة (مطلب أمني).
- [ ] `password_reset_tokens`: لإدارة طلبات استعادة كلمة المرور بشكل آمن.
- [ ] `login_attempts`: لتسجيل محاولات الدخول الفاشلة (Brute Force Protection).
- [ ] `two_factor_settings`: لتخزين إعدادات المصادقة الثنائية (WhatsApp 2FA).

### ب. مجموعة الإشعارات (Notifications)
- [ ] `notifications`: لتخزين الإشعارات داخل التطبيق.
- [ ] `notification_preferences`: لتخزين تفضيلات المستخدم لكل قناة (App, WhatsApp, Email).

### ج. مجموعة البوابة العامة (Public Portal)
- [ ] `office_public_settings`: إعدادات مظهر البوابة (اللوغو، الألوان، النصوص).
- [ ] `property_views`: تتبع مشاهدات العقارات (Analytics).
- [ ] `property_inquiries`: استفسارات العملاء من البوابة.
- [ ] `customer_favorites`: العقارات المفضلة للعملاء المسجلين.

### د. مجموعة SaaS والتسجيل (SaaS & Registration)
- [ ] `subscription_plans`: خطط الاشتراك (Starter, Pro, Enterprise).
- [ ] `office_registration_requests`: طلبات التسجيل الجديدة للمراجعة.
- [ ] `usage_statistics`: إحصائيات الاستخدام للمحاسبة والفوترة.

### هـ. البيانات الأولية (Seed Data)
- [ ] لا توجد سكربتات `Seeds` لملء البيانات الأساسية:
    - [ ] الأدوار والصلاحيات (Roles & Permissions).
    - [ ] خطط الاشتراك (Subscription Plans).
    - [ ] إعدادات النظام الافتراضية.

---

## 3. الفجوات في الواجهة الخلفية (Backend Gaps)

### أ. خدمة المصادقة (Auth Service)
- [ ] **2FA Logic:** لا يوجد منطق لإرسال أو التحقق من OTP عبر WhatsApp.
- [ ] **Session Management:** لا توجد واجهة لإنهاء الجلسات النشطة من أجهزة أخرى.
- [ ] **Password Policy:** لا يوجد فرض لتغيير كلمة المرور عند أول دخول.
- [ ] **Refresh Token UX:** (نقطة 3) النظام يطلب تسجيل الدخول المتكرر بدلاً من تجديد الـ Token بصمت.

### ب. خدمة الملفات (File Service)
- [ ] **Upload Error:** (نقطة 4) المسار `/api/properties/upload` يعيد خطأ 404.
- [ ] لا يوجد `FilesModule` مركزي يتعامل مع Supabase Storage.
- [ ] لا توجد معالجة للصور (Compression/Resizing) باستخدام `sharp` قبل الرفع.

### ج. خدمة الإشعارات (Notification Service)
- [ ] لا يوجد `NotificationsModule` موحد.
- [ ] لا يوجد تكامل فعلي مع `WhatsApp Business API` (يوجد كود مبدئي فقط).

### د. الأخطاء البرمجية المحددة (Specific Bugs)
- [ ] **Export Error:** (نقطة 5) التصدير `/api/properties/export` يعيد 401 (Unauthorized) رغم تسجيل الدخول.
- [ ] **Customers API:** (نقطة 9) المسار `/api/customers` يعيد 400 بسبب `property tags`.
- [ ] **Appointments API:** (نقطة 10, 11) المسار `/api/appointments` يعيد 403/401 (مشاكل صلاحيات).

### هـ. القرار المعماري (Architectural Decision)
- [x] **ORM:** تم اعتماد **TypeORM** كحل نهائي.

---

## 4. الفجوات في الواجهة الأمامية (Frontend Gaps)

### أ. الفوترة والامتثال (Invoicing & Compliance)
- [ ] **ZATCA QR Code:** مولد الفواتير يفتقد لمنطق توليد رمز QR المشفر (Phase 1).

### ب. البوابة العامة وبوابة العملاء (Public & Client Portals)
- [ ] **Client Portal:** (نقطة 22) صفحة خاصة للعملاء (مستأجرين/ملاك) لعرض بياناتهم وعقودهم.
    - **White-labeling:** يجب أن تظهر البوابة بهوية المكتب (شعار، ألوان) وكأنها نظام مستقل.
- [ ] المسار `/office/[slug]` غير موجود.
- [ ] صفحات تفاصيل العقار العامة غير موجودة.

### ج. بوابة التسجيل (SaaS Registration)
- [ ] المسار `/register` غير موجود.
- [ ] صفحات Landing Page للمشروع غير موجودة.

### د. لوحة التحكم (Dashboard)
- [ ] **Real Data:** (نقطة 1) الداشبورد يعرض بيانات وهمية بدلاً من الحقيقية.
- [ ] **Dynamic Analytics:** (نقطة 2) غياب الفلاتر الديناميكية والتجميع (Group By).
- [ ] **Import UI Bug:** (نقطة 6) خطأ `Select.Item` عند الاستيراد.
- [ ] **Notification UI:** (نقطة 12, 16) لا يوجد زر "انصراف" للإشعار، وزر الجرس لا يعمل.
- [ ] **Favorites & Reports:** (نقطة 13, 14) الصفحات `/dashboard/favorites` و `/dashboard/reports` تعيد 404.
- [ ] **Settings UI:** (نقطة 15, 20) إعدادات المظهر غير مفعلة، وتصميم الإعدادات غير متجاوب (Responsive) ويخفي عناصر.
- [ ] **Profile:** (نقطة 18) رابط الملف الشخصي لا يعمل.

---

## 5. الفجوات في البنية التحتية والعمليات (Infrastructure & DevOps Gaps)

### أ. تكوين Nginx (`nginx/default`)
- [ ] **Security Headers:** غياب ترويسات الأمان الضرورية.
- [ ] **Compression:** ضغط `gzip` غير مفعل.

### ب. السكربتات والأتمتة (`scripts`)
- [ ] **Database Backups:** لا يوجد سكربت نسخ احتياطي.
- [ ] **Log Management:** لا توجد استراتيجية تدوير سجلات.

---

## 6. الحوكمة والامتثال (Governance & Compliance)

### أ. إدارة الصلاحيات المتقدمة (Advanced RBAC)
- [ ] **Dynamic View Configuration:** (نقطة 8) النظام يفتقد للقدرة على تخصيص "ما يراه الموظف" بدقة (إخفاء أعمدة مالية، إخفاء أزرار تعديل) من قبل مدير المكتب. هذا يتطلب:
    - جداول لتخزين تكوين الواجهة لكل دور/موظف (`ui_permissions`).
    - Interceptors في الـ Backend لفلترة البيانات الحساسة قبل إرسالها.

### ب. التحليلات المتقدمة (Advanced Analytics Metrics)
- [ ] **Detailed Metrics:** (نقطة 7) الحاجة لتطبيق مؤشرات أداء معقدة تتطلب تجميع بيانات تاريخية:
    - معدل الشغور (Vacancy Rate).
    - مدة بقاء المستأجرين (Retention Rate).
    - العائد على الاستثمار (ROI).
    - تحليل السوق والمنافسين (يتطلب بيانات خارجية أو إدخال يدوي حالياً).

---

## 7. خطة العمل التصحيحية (Corrective Action Plan)
تم تحديث سجل المهام (Backlog) ليشمل:
1.  **Sprint 1:** إصلاح الأخطاء الحرجة (Stabilization) والبنية التحتية.
2.  **Sprint 2:** الخدمات الأساسية (Files, Notifications, ZATCA).
3.  **Sprint 3:** البوابات (Public, Client, SaaS) مع دعم White-labeling.
4.  **Sprint 4:** الحوكمة (Dynamic RBAC) والتحليلات العميقة.
