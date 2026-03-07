# دليل إعادة هيكلة الواجهة الأمامية (Frontend Refactoring Guide)

## الهدف
تحسين أداء وصيانة تطبيق Next.js من خلال اعتماد هيكلية مكونات (Atomic Design) وإدارة حالة فعالة.

## الهيكلية الجديدة للمجلدات (New Folder Structure)

```
src/
├── components/
│   ├── atoms/              # Buttons, Inputs, Icons
│   ├── molecules/          # Form Fields, Cards
│   ├── organisms/          # Forms, Headers, Footers
│   └── templates/          # Page Layouts
├── features/               # Feature-based modules
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   └── properties/
├── hooks/                  # Shared Custom Hooks
├── services/               # API Clients
├── store/                  # Global State (Zustand/Redux)
└── utils/                  # Helpers
```

---

## أفضل الممارسات (Best Practices)

### 1. مكونات الخادم والعميل (Server vs Client Components)
استفد من ميزات Next.js 13+ (App Router):
*   اجعل المكونات **Server Components** افتراضياً لجلب البيانات والأداء.
*   استخدم `'use client'` فقط للمكونات التي تحتاج تفاعل (onClick, useState).

**مثال (Server Component):**
```tsx
// src/app/properties/page.tsx
import { PropertyList } from '@/features/properties/components/property-list';
import { getProperties } from '@/features/properties/services/property.service';

export default async function PropertiesPage() {
  const properties = await getProperties(); // Fetch directly on server

  return (
    <main>
      <h1>العقارات المتاحة</h1>
      <PropertyList initialData={properties} />
    </main>
  );
}
```

### 2. إدارة الحالة (State Management)
*   تجنب وضع كل شيء في `Context` أو `Redux`.
*   استخدم **Server State** (مثل React Query / SWR) للبيانات القادمة من الـ API.
*   استخدم **Local State** (`useState`) للتفاعلات البسيطة.
*   استخدم **Zustand** للحالة العامة المعقدة (مثل سلة التسوق أو إعدادات المستخدم).

**مثال (Custom Hook for Data Fetching):**
```tsx
// src/features/properties/hooks/use-properties.ts
import useSWR from 'swr';
import { fetcher } from '@/utils/axios';

export function useProperties() {
  const { data, error, isLoading } = useSWR('/api/properties', fetcher);

  return {
    properties: data,
    isLoading,
    isError: error,
  };
}
```

### 3. تحسين الأداء (Performance Optimization)
*   **الصور:** استخدم مكون `<Image />` من Next.js دائماً.
*   **الخطوط:** استخدم `next/font` لتقليل CLS (Cumulative Layout Shift).
*   **التحميل الكسول:** استخدم `dynamic imports` للمكونات الثقيلة.

```tsx
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('@/components/charts/HeavyChart'), {
  loading: () => <p>Loading chart...</p>,
  ssr: false, // إذا كان يعتمد على window
});
```

---

## معايير كتابة المكونات (Component Standards)

### أ. فصل المنطق عن العرض (Container/Presentational Pattern)
حاول فصل المنطق (Hooks, API calls) عن واجهة المستخدم (JSX).

**Presentational Component:**
```tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export const Button = ({ label, onClick, variant = 'primary' }: ButtonProps) => (
  <button 
    className={`btn btn-${variant}`} 
    onClick={onClick}
  >
    {label}
  </button>
);
```

### ب. استخدام TypeScript بصرامة
تجنب استخدام `any`. عرف `Interfaces` أو `Types` لكل `Props`.

```tsx
// Good
interface UserCardProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

// Bad
const UserCard = ({ user }: any) => { ... }
```

---

## قائمة التحقق (Refactoring Checklist)

- [ ] تحويل مجلد `pages` القديم إلى `app` (App Router).
- [ ] استبدال علامات `<img>` بـ `<Image />`.
- [ ] ترحيل استدعاءات API من `useEffect` إلى `React Query` أو `Server Actions`.
- [ ] تقسيم المكونات الضخمة (> 200 سطر) إلى مكونات أصغر.
