# المعايير التقنية وأفضل الممارسات (Technical Standards & Best Practices)

## 1. المبادئ المعمارية (Architectural Principles)

### أ. العمارة النظيفة (Clean Architecture)
سنعتمد العمارة النظيفة لضمان فصل الاهتمامات (Separation of Concerns) وقابلية الاختبار (Testability). يتكون النظام من 4 طبقات رئيسية:

1.  **Entities (Domain Layer):** تحتوي على قواعد العمل الأساسية (Business Rules) وهي مستقلة تماماً عن أي إطار عمل.
2.  **Use Cases (Application Layer):** تحتوي على منطق التطبيق (Application Logic) وتنسق تدفق البيانات من وإلى الكيانات.
3.  **Interface Adapters (Controllers, Presenters, Gateways):** تحول البيانات من تنسيق Use Cases إلى تنسيق مناسب للويب أو قاعدة البيانات.
4.  **Frameworks & Drivers (Infrastructure Layer):** الأدوات الخارجية مثل قاعدة البيانات، إطار العمل (NestJS/Next.js)، واجهات المستخدم.

> [!IMPORTANT]
> **قاعدة التبعية (Dependency Rule):** يجب أن تشير التبعيات في الكود المصدري *فقط* إلى الداخل، نحو السياسات عالية المستوى. لا يجب أن يعلم الكود في الدوائر الداخلية أي شيء عن الكود في الدوائر الخارجية.

### ب. مبادئ SOLID
يجب تطبيق مبادئ SOLID بصرامة في جميع أنحاء الكود:
*   **S - Single Responsibility Principle:** كل كلاس أو دالة يجب أن يكون لها سبب واحد فقط للتغيير.
*   **O - Open/Closed Principle:** الكيانات البرمجية يجب أن تكون مفتوحة للتوسع ولكن مغلقة للتعديل.
*   **L - Liskov Substitution Principle:** يجب أن تكون الكائنات قابلة للاستبدال بمثيلاتها من الأنواع الفرعية دون التأثير على صحة البرنامج.
*   **I - Interface Segregation Principle:** لا يجب إجبار العميل على الاعتماد على واجهات لا يستخدمها.
*   **D - Dependency Inversion Principle:** يجب الاعتماد على التجريدات (Abstractions) وليس على التطبيقات الملموسة (Concretions).

---

## 2. معايير الكود (Coding Standards)

### أ. التسمية (Naming Conventions)
*   **Variables & Functions:** `camelCase` (مثال: `getUserData`, `isActive`).
*   **Classes & Interfaces:** `PascalCase` (مثال: `UserController`, `IAuthService`).
*   **Constants:** `UPPER_SNAKE_CASE` (مثال: `MAX_RETRY_COUNT`).
*   **Files:** `kebab-case` (مثال: `user.controller.ts`, `auth-service.ts`).
*   **Boolean Variables:** يجب أن تبدأ بـ `is`, `has`, `should` (مثال: `isValid`, `hasPermission`).

### ب. التعليقات والتوثيق (Comments & Documentation)
*   استخدم **JSDoc** لتوثيق جميع الدوال والكلاسات العامة.
*   يجب أن تشرح التعليقات "لماذا" (Why) تم كتابة الكود بهذه الطريقة، وليس "ماذا" (What) يفعل الكود (الكود يجب أن يشرح نفسه).
*   تجنب التعليقات الميتة (Dead Code) أو التعليقات التي تكرر ما يقوله الكود.

### ج. التعامل مع الأخطاء (Error Handling)
*   لا تستخدم `console.log` في الإنتاج. استخدم خدمة تسجيل (Logger Service) مركزية.
*   استخدم **Custom Exceptions** لتمثيل أخطاء العمل (مثال: `UserNotFoundException`, `InsufficientFundsException`).
*   يجب معالجة جميع الوعود (Promises) باستخدام `try/catch` أو `.catch()`.
*   في الـ API، يجب إرجاع رموز حالة HTTP الصحيحة (200, 201, 400, 401, 403, 404, 500).

---

## 3. معايير الاختبار (Testing Standards)

### أ. تغطية الاختبار (Test Coverage)
*   **Unit Tests:** تغطية 100% لمنطق العمل (Business Logic) والخدمات (Services).
*   **Integration Tests:** تغطية المسارات الرئيسية (Happy Paths) وحالات الحافة (Edge Cases) للمتحكمات (Controllers) وقواعد البيانات.
*   **E2E Tests:** تغطية السيناريوهات الحرجة للمستخدم (Critical User Journeys).

### ب. أدوات الاختبار
*   **Backend:** Jest, Supertest.
*   **Frontend:** Jest, React Testing Library, Cypress/Playwright.

---

## 4. إدارة التغييرات (Version Control & Git Flow)

*   **Branching Strategy:** سنستخدم Git Flow.
    *   `main`: كود الإنتاج المستقر.
    *   `develop`: كود التطوير المدمج.
    *   `feature/feature-name`: لتطوير ميزات جديدة.
    *   `bugfix/bug-name`: لإصلاح الأخطاء.
    *   `hotfix/hotfix-name`: للإصلاحات العاجلة في الإنتاج.
*   **Commit Messages:** يجب أن تتبع مواصفات **Conventional Commits**.
    *   `feat: add user login`
    *   `fix: resolve database connection issue`
    *   `docs: update API documentation`
    *   `refactor: simplify auth logic`

---

## 5. الأمان (Security)

*   **Authentication:** استخدام JWT مع Access Token (قصير الأمد) و Refresh Token (طويل الأمد).
*   **Authorization:** تطبيق RBAC (Role-Based Access Control) بدقة.
*   **Input Validation:** التحقق من جميع المدخلات باستخدام `class-validator` و `DTOs`.
*   **Data Protection:** تشفير كلمات المرور باستخدام `bcrypt` أو `argon2`.
*   **HTTPS:** فرض استخدام HTTPS في جميع الاتصالات.

---

> [!NOTE]
> الالتزام بهذه المعايير ليس اختيارياً. سيتم رفض أي Pull Request لا يمتثل لهذه القواعد تلقائياً أو أثناء مراجعة الكود.
