# سجل المهام والسباقات (Task Backlog & Sprints) - نهائي وشامل

## هيكلية المشروع (Project Structure)
يتم تنظيم العمل وفقاً للهيكل التالي:
**Epic** (ملحمة) > **Sprint** (سباق) > **User Story** (قصة مستخدم) > **Task** (مهمة تقنية).

---

## Sprint 1: الاستقرار والبنية التحتية (Stabilization & Infrastructure)
**المدة:** أسبوعان (Weeks 1-2)
**الهدف:** إصلاح الأخطاء الحرجة (Bugs)، تأمين الخادم، وتجهيز بيئة العمل.

### Epic 0: إصلاح الأخطاء الحرجة والاستقرار (Stabilization & Critical Bug Fixes)
*   **Story 0.1:** بصفتي مستخدماً، أريد نظاماً خالياً من الأخطاء الأساسية.
    *   Task: إصلاح خطأ رفع الصور (404 Not Found) في `/api/properties/upload`.
    *   Task: إصلاح خطأ التصدير (401 Unauthorized) في `/api/properties/export`.
    *   Task: إصلاح أخطاء الصلاحيات (403/400) في `api/customers` و `api/appointments`.
    *   Task: إصلاح مشكلة `Select.Item` في واجهة الاستيراد.
    *   Task: إصلاح الروابط المكسورة في القائمة (Favorites, Reports, Profile).
    *   Task: تحسين تجربة تجديد الجلسة (Refresh Token) لمنع الخروج المفاجئ.
    *   Task: إصلاح تجاوب صفحة الإعدادات (Responsive UI) وظهور القوائم.

### Epic 1: إعداد المستودع والبيئة (Repo & Environment Setup)
*   **Story 1.1:** بصفتي مطوراً، أريد بيئة تطوير موحدة.
    *   Task: تهيئة Nx Workspace.
    *   Task: إعداد ESLint/Prettier/Husky.
    *   Task: تنظيف التبعيات المكررة.
    *   Task: تحسين إعدادات TypeORM (Connection Pooling).
    *   Task: **[GENERAL]** إعداد وتحديث توثيق API (Swagger) ليشمل جميع الـ Endpoints الجديدة.

### Epic 2: البنية التحتية والعمليات (Infrastructure & DevOps)
*   **Story 2.1:** بصفتي مهندس DevOps، أريد خادماً آمناً.
    *   Task: تكوين Nginx (Security Headers, Gzip, Rate Limiting).
    *   Task: سكربتات النسخ الاحتياطي (Backup/Restore).
    *   Task: إعداد تدوير السجلات (Log Rotation).

### Epic 3: الأمان والمصادقة المتقدمة (Advanced Security & Auth)
*   **Story 3.1:** بصفتي مدير نظام، أريد أماناً عالياً.
    *   Task: جداول `user_sessions`, `login_attempts`.
    *   Task: تفعيل 2FA عبر WhatsApp وتوثيق طريقة الإعداد.

---

## Sprint 2: الخدمات الأساسية والنواقص (Core Services & Gaps)
**المدة:** أسبوعان (Weeks 3-4)
**الهدف:** بناء نواة النظام (الملفات، الإشعارات، الفوترة).

### Epic 4: نظام إدارة الملفات (File Management System)
*   **Story 4.1:** بصفتي مستخدماً، أريد رفع الملفات بكفاءة.
    *   Task: تنفيذ `FilesService` مع Supabase Storage.
    *   Task: دمج `sharp` لضغط الصور.

### Epic 5: نظام الإشعارات الموحد (Unified Notifications)
*   **Story 5.1:** بصفتي مستخدماً، أريد نظام إشعارات متكامل.
    *   Task: `NotificationsService` (App, WhatsApp, Email).
    *   Task: واجهة الإشعارات (UI) مع زر "انصراف/قراءة الكل".
    *   Task: صفحة إعدادات الإشعارات وتفضيلات المستخدم.

### Epic 6: الفوترة والامتثال الزكوي (Invoicing & ZATCA)
*   **Story 6.1:** بصفتي محاسباً، أريد فواتير نظامية.
    *   Task: توليد QR Code مشفر (ZATCA Phase 1).
    *   Task: التحقق من صحة بيانات الفاتورة.

---

## Sprint 3: البوابات الجديدة (New Portals)
**المدة:** أسبوعان (Weeks 5-6)
**الهدف:** إطلاق البوابة العامة وبوابة العملاء والتسجيل.

### Epic 7: بوابة التسجيل SaaS (SaaS Registration Portal)
*   **Story 7.1:** بصفتي مكتباً جديداً، أريد التسجيل بسهولة.
    *   Task: صفحة الهبوط (Landing Page).
    *   Task: نموذج التسجيل (Wizard).
    *   Task: لوحة Admin للموافقة على الطلبات.

### Epic 8: البوابة العامة وبوابة العملاء (Public & Client Portals)
*   **Story 8.1:** بصفتي عميلاً، أريد الوصول لبياناتي.
    *   Task: البوابة العامة `/office/[slug]`.
    *   Task: **[COMPLEX]** بوابة العميل (Client Portal) مع دعم White-labeling (شعار وألوان المكتب).

---

## Sprint 4: الحوكمة والتحسين والإطلاق (Governance, Optimization & Launch)
**المدة:** أسبوعان (Weeks 7-8)
**الهدف:** الحوكمة الدقيقة والتحليلات العميقة.

### Epic 9: الحوكمة والامتثال (Governance & Compliance)
*   **Story 9.1:** بصفتي مدير مكتب، أريد تحكماً دقيقاً بالموظفين (Dynamic RBAC).
    *   Task: **[COMPLEX]** تصميم جدول `ui_permissions` لتخزين إعدادات ظهور الأعمدة/الأزرار لكل موظف.
    *   Task: **[COMPLEX]** تنفيذ Backend Interceptor لفلترة البيانات الحساسة (Field-Level Security) بناءً على الإعدادات.
    *   Task: واجهة إدارة الموظفين المتقدمة (تخصيص الصلاحيات بالسحب والإفلات).
    *   Task: الامتثال لـ PDPL وربط "إيجار".

### Epic 10: التحليلات المتقدمة (Advanced Analytics)
*   **Story 10.1:** بصفتي مديراً، أريد رؤى عميقة لاتخاذ القرار.
    *   Task: ربط الداشبورد ببيانات حقيقية (Real API Data).
    *   Task: **[COMPLEX]** تنفيذ تجميع البيانات للمؤشرات المعقدة (Vacancy Rate, ROI).
    *   Task: فلاتر ديناميكية وتجميع (Group By) في التقارير.
    *   Task: منشئ التقارير المخصص (Report Builder).

### Epic 11: الإطلاق والبيانات (Launch & Data)
*   **Story 11.1:** بصفتي مدير نظام، أريد انتقالاً سلساً.
    *   Task: **[GENERAL]** استراتيجية ترحيل البيانات (Data Migration) والتعامل مع البيانات الوهمية الحالية.
    *   Task: اختبار الحمل (Load Testing) قبل الإطلاق.

---

> [!TIP]
> تم تحديث الخطة لتشمل المهام **المعقدة** (Dynamic RBAC, White-labeling) والمهام **العامة** (Swagger, Data Migration) لضمان الشمولية التامة.
