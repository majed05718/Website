# دليل إعادة هيكلة الواجهة الخلفية (Backend Refactoring Guide)

## الهدف
تحويل كود NestJS الحالي من نمط "Controller-Service" التقليدي (والمتداخل) إلى **Clean Architecture** لضمان قابلية الصيانة والاختبار.

## الهيكلية الجديدة للمجلدات (New Folder Structure)

```
src/
├── domain/                 # Enterprise Business Rules (Entities)
│   ├── models/
│   ├── repositories/       # Interfaces only
│   └── exceptions/
├── application/            # Application Business Rules (Use Cases)
│   ├── use-cases/
│   └── dtos/
├── infrastructure/         # Frameworks & Drivers
│   ├── persistence/        # Database implementation
│   ├── controllers/        # HTTP Controllers
│   └── services/           # External services (e.g. Storage, Email)
└── main.ts
```

---

## مثال عملي: إنشاء عقار (Create Property Example)

### 1. طبقة المجال (Domain Layer)
هنا نحدد كائن العقار وقواعده الأساسية، وواجهة المستودع.

```typescript
// src/domain/models/property.model.ts
export class Property {
  constructor(
    public readonly id: string,
    public title: string,
    public price: number,
    public status: 'available' | 'rented' | 'sold',
    public createdAt: Date,
  ) {
    if (price < 0) throw new Error('Price cannot be negative');
  }
}

// src/domain/repositories/property.repository.interface.ts
export interface IPropertyRepository {
  save(property: Property): Promise<Property>;
  findById(id: string): Promise<Property | null>;
}
```

### 2. طبقة التطبيق (Application Layer)
هنا نكتب الـ Use Case الذي يمثل منطق العمل المحدد.

```typescript
// src/application/use-cases/create-property.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Property } from '../../domain/models/property.model';
import { IPropertyRepository } from '../../domain/repositories/property.repository.interface';
import { CreatePropertyDto } from '../dtos/create-property.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreatePropertyUseCase {
  constructor(
    @Inject('IPropertyRepository')
    private readonly propertyRepository: IPropertyRepository,
  ) {}

  async execute(dto: CreatePropertyDto): Promise<Property> {
    // Business Logic: Create entity
    const newProperty = new Property(
      uuidv4(),
      dto.title,
      dto.price,
      'available',
      new Date(),
    );

    // Persist
    return this.propertyRepository.save(newProperty);
  }
}
```

### 3. طبقة البنية التحتية (Infrastructure Layer)
هنا ننفذ التفاصيل التقنية (قاعدة البيانات، المتحكم).

**تنفيذ المستودع (Repository Implementation):**

```typescript
// src/infrastructure/persistence/supabase-property.repository.ts
import { Injectable } from '@nestjs/common';
import { IPropertyRepository } from '../../domain/repositories/property.repository.interface';
import { Property } from '../../domain/models/property.model';
import { SupabaseClient } from '@supabase/supabase-js'; // Hypothetical

@Injectable()
export class SupabasePropertyRepository implements IPropertyRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async save(property: Property): Promise<Property> {
    const { data, error } = await this.supabase
      .from('properties')
      .insert(this.toPersistence(property))
      .single();
      
    if (error) throw new Error(error.message);
    return this.toDomain(data);
  }

  private toPersistence(p: Property): any {
    return { id: p.id, title: p.title, price: p.price, status: p.status, created_at: p.createdAt };
  }

  private toDomain(raw: any): Property {
    return new Property(raw.id, raw.title, raw.price, raw.status, new Date(raw.created_at));
  }
}
```

**المتحكم (Controller):**

```typescript
// src/infrastructure/controllers/property.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { CreatePropertyUseCase } from '../../application/use-cases/create-property.use-case';
import { CreatePropertyDto } from '../../application/dtos/create-property.dto';

@Controller('properties')
export class PropertyController {
  constructor(private readonly createPropertyUseCase: CreatePropertyUseCase) {}

  @Post()
  async create(@Body() dto: CreatePropertyDto) {
    const property = await this.createPropertyUseCase.execute(dto);
    return {
      success: true,
      data: property,
    };
  }
}
```

---

## قائمة التحقق لإعادة الهيكلة (Refactoring Checklist)

- [ ] **فصل الاعتماديات:** تأكد أن الـ Domain لا يعتمد على أي شيء خارجي.
- [ ] **استخدام الواجهات:** استخدم `Interfaces` للخدمات الخارجية والمستودعات.
- [ ] **DTOs:** استخدم DTOs مختلفة لطبقة الـ API وطبقة الـ Domain إذا لزم الأمر.
- [ ] **الاختبارات:** اكتب Unit Test للـ Use Case باستخدام Mock Repository.

> [!TIP]
> ابدأ بإعادة هيكلة وحدة واحدة (Module) صغيرة مثل "الإشعارات" أو "الإعدادات" لتجربة النمط قبل تعميمه.
