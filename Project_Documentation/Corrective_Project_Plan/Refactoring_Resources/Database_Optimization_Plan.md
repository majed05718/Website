# خطة تحسين قاعدة البيانات (Database Optimization Plan)

## الهدف
تحسين أداء قاعدة البيانات (PostgreSQL/Supabase) وضمان سلامة البيانات من خلال التطبيع (Normalization) والفهرسة (Indexing) وسياسات الأمان (RLS).

## 1. تحسين المخطط (Schema Optimization)

### أ. التطبيع (Normalization)
يجب التأكد من أن الجداول تتبع على الأقل **النموذج الطبيعي الثالث (3NF)** لتقليل التكرار.

**مشكلة حالية (مثال):**
تخزين بيانات العميل (الاسم، الهاتف) داخل جدول العقود.

**الحل:**
فصل العملاء في جدول `customers` والإشارة إليهم بـ `customer_id` في جدول `contracts`.

```sql
-- جدول العملاء
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    phone_number TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- جدول العقود
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id),
    property_id UUID REFERENCES properties(id),
    ...
);
```

### ب. أنواع البيانات (Data Types)
*   استخدم `TIMESTAMPTZ` دائماً للتواريخ لضمان التعامل مع المناطق الزمنية.
*   استخدم `DECIMAL` للقيم المالية (مثل الإيجار) بدلاً من `FLOAT` لتجنب أخطاء التقريب.
*   استخدم `JSONB` بدلاً من `JSON` للبيانات غير المهيكلة لتمكين الفهرسة.

---

## 2. استراتيجية الفهرسة (Indexing Strategy)

الفهارس ضرورية لتسريع الاستعلامات، خاصة مع نمو البيانات.

### الفهارس المقترحة (Proposed Indexes)

1.  **المفاتيح الخارجية (Foreign Keys):**
    يجب فهرسة جميع أعمدة المفاتيح الخارجية لتسريع عمليات `JOIN`.
    ```sql
    CREATE INDEX idx_contracts_customer_id ON contracts(customer_id);
    CREATE INDEX idx_contracts_property_id ON contracts(property_id);
    ```

2.  **حقول البحث (Search Fields):**
    فهرسة الأعمدة المستخدمة بكثرة في `WHERE` و `ORDER BY`.
    ```sql
    CREATE INDEX idx_properties_status ON properties(status);
    CREATE INDEX idx_properties_price ON properties(price);
    ```

3.  **الفهارس المركبة (Composite Indexes):**
    للاستعلامات التي تستخدم أكثر من عمود.
    ```sql
    -- للبحث عن العقارات المتاحة في مدينة معينة
    CREATE INDEX idx_properties_city_status ON properties(city, status);
    ```

---

## 3. الأمان (Security & RLS)

بما أننا نستخدم Supabase، فإن **Row Level Security (RLS)** هو خط الدفاع الأول.

### سياسات مقترحة (Proposed Policies)

1.  **المكاتب العقارية:**
    يمكن للموظف رؤية بيانات مكتبه فقط.
    ```sql
    CREATE POLICY "Employees can view own office data"
    ON properties
    FOR SELECT
    USING (office_id = auth.jwt() ->> 'office_id');
    ```

2.  **البيانات العامة:**
    يمكن للجميع رؤية العقارات ذات الحالة "متاح".
    ```sql
    CREATE POLICY "Public can view available properties"
    ON properties
    FOR SELECT
    USING (status = 'available');
    ```

---

## 4. الإجراءات المخزنة (Stored Procedures)

استخدم الدوال (Functions) للعمليات المعقدة لتقليل الرحلات بين السيرفر وقاعدة البيانات (Round-trips).

**مثال: حساب إجمالي الدخل الشهري**
```sql
CREATE OR REPLACE FUNCTION get_monthly_revenue(office_uuid UUID)
RETURNS DECIMAL AS $$
BEGIN
  RETURN (
    SELECT COALESCE(SUM(amount), 0)
    FROM payments
    WHERE office_id = office_uuid
    AND payment_date >= date_trunc('month', CURRENT_DATE)
  );
END;
$$ LANGUAGE plpgsql;
```

---

## قائمة التحقق (Optimization Checklist)

- [ ] مراجعة جميع الجداول للتأكد من وجود `Primary Key`.
- [ ] إضافة `Constraints` (مثل `CHECK price > 0`) لضمان جودة البيانات.
- [ ] تفعيل `RLS` على جميع الجداول الحساسة.
- [ ] تشغيل `EXPLAIN ANALYZE` على الاستعلامات البطيئة لتحديد الفهارس المفقودة.
