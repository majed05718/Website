# SRS V3 vs Codebase Gap Analysis

**Document:** `Project_Documentation/AR/SRS_V3_Arabic.md`
**Range:** 1.1.1 (Line 21) to "نهايه اضافي اساسي 3-" (Line 10355)
**Date:** 2025-11-24
**Status:** In Progress

---

## 1. Executive & Strategic View (1.1 - 1.4)

### 1.1 Business Case & Value Proposition
**Status:** ⚠️ Partial Compliance

| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 1.1.1-1 | Table 1.1.1 | RTL Support (Full) | ⚠️ Partial | `dir="rtl"` present, but `tailwind.config.ts` lacks `tailwindcss-rtl` plugin. Manual flipping required. | Low |
| 1.1.1-2 | Table 1.1.1 | Ejar Integration (Automatic) | ❌ Missing | No files found matching `*ejar*`. | **Critical** |
| 1.1.1-3 | Table 1.1.1 | PDPL Compliance (Full) | ❌ Non-Compliant | Encryption uses hardcoded key in `whatsapp.controller.ts`. No DB-level encryption (`pgcrypto`) found. | **Critical** |
| 1.1.1-4 | Table 1.1.1 | Multi-Tenancy (Available) | ⚠️ Manual | No global `TenantInterceptor`. `officeId` manually handled in Services. High risk of data leak. | **High** |
| 1.1.1-5 | Table 1.1.1 | WhatsApp Integration (Integrated) | ⚠️ Partial | Connector exists, but **2FA logic is completely missing** in `AuthService`. | **High** |

### 1.2 ROI Framework
**Status:** ℹ️ Business Logic (Not Code)

### 1.3 Strategic Roadmap
**Status:** ⚠️ Significant Gaps

#### Phase 1: Foundation
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 1.3.1.1 | 1.3.1.1 | JWT + Refresh Token | ✅ Verified | Implemented in `AuthService` with rotation. | - |
| 1.3.1.1 | 1.3.1.1 | Silent Refresh (Axios) | ❌ Missing | Frontend interceptor (`api.ts`) redirects to login on 401. No refresh logic. | **High** |
| 1.3.1.1 | 1.3.1.1 | RBAC (7 Roles) | ⚠️ Partial | `RolesGuard` exists, but need to verify if all 7 roles are used. | Medium |
| 1.3.1.2 | 1.3.1.2 | Multi-Tenancy (Interceptor) | ❌ Missing | Implemented manually in services, not via Interceptor/Middleware. | **High** |
| 1.3.1.3 | 1.3.1.3 | Real-Time Analytics (Redis) | ⚠️ Deviation | Uses in-memory `Map` cache (`AnalyticsService.ts`). Will fail with multiple instances (PM2/Docker). | High |
| 1.3.1.4 | 1.3.1.4 | Property Upload | ✅ Verified | `PropertiesService.uploadFile` exists. | - |
| 1.3.1.4 | 1.3.1.4 | Property Export/Import | ⚠️ Partial | Implemented, but lacks "Levenshtein Distance" fuzzy matching described in SRS. | Low |

#### Phase 2: Advanced Features
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 1.3.2.1 | 1.3.2.1 | Dynamic Filtering | ✅ Verified | `PropertiesService.findAll` implements dynamic filters. | - |
| 1.3.2.2 | 1.3.2.2 | WhatsApp 2FA | ❌ Missing | No 2FA logic in `AuthService` or `WhatsAppController`. | **Critical** |
| 1.3.2.3 | 1.3.2.3 | Client Portal | ❌ Missing | No code found for client portal (subdomain/routes). | Medium |
| 1.3.2.4 | 1.3.2.4 | Automated Invoicing | ⚠️ Partial | Logic for payments exists, but **ZATCA integration and PDF generation are MISSING**. | High |
| 1.3.4.1 | 1.3.4.1 | API Marketplace | ❌ Missing | No API keys management or developer portal. | Low |

---

## 2. Compliance & Legal View (2.1 - 2.x)
**Status:** ⚠️ Partial Compliance

### 2.1 ISO 27001 Compliance
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 2.1.2-1 | A.9.2.1 | User Registration/De-registration | ✅ Verified | `AuthService` handles user validation and active status. | - |
| 2.1.2-2 | A.9.4.3 | Password Complexity/Lockout | ✅ Verified | `AuthService` implements lockout (5 attempts) and complexity checks. | - |
| 2.1.3-1 | A.10.1.1 | Encryption at Rest (pgcrypto) | ❌ Non-Compliant | Uses manual AES encryption with hardcoded key. No DB triggers. | **Critical** |
| 2.1.3-2 | A.10.1.2 | Encryption in Transit (TLS 1.3) | ❓ Unverified | No Nginx configuration found in repository. | Medium |
| 2.1.3-3 | A.12.3.1 | Backup (Daily) | ❓ Unverified | No backup scripts found in repo. | High |

### 2.2 PDPL Compliance
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 2.2.1-1 | 2.2.1 | Consent Management | ❌ Missing | No `customer_consents` table or logic found. | High |
| 2.2.2-1 | 2.2.2 | Right to Access/Erasure | ❌ Missing | No API endpoints for data export/deletion found. | High |
| 2.2.3-1 | 2.2.3 | Data Sovereignty | ✅ Verified | Supabase/AWS region configuration (Infrastructure). | - |

### 2.3 Ejar Integration
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 2.3.1-1 | 2.3.1 | Ejar API Client | ❌ Missing | No `EjarService` or integration code found. | **Critical** |
| 2.3.1-2 | 2.3.1 | Contract Registration | ❌ Missing | Feature completely missing. | **Critical** |

### 2.4 ZATCA E-Invoicing
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 2.4.1-1 | 2.4.1 | XML Invoice Generation | ❌ Missing | No XML builder or ZATCA logic in `PaymentsService`. | **Critical** |
| 2.4.1-2 | 2.4.1 | QR Code (TLV) | ❌ Missing | No TLV encoding or QR generation logic. | **Critical** |

---

## 3. Operational View (3.x)
**Status:** ⚠️ Significant Gaps

### 3.1 Multi-Tenancy Architecture
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 3.1.1-1 | 3.1.1 | DB Isolation (`office_id`) | ⚠️ Partial | `Property` entity has `office_id`. **`Customer` entity MISSING `office_id`**, but Service uses it. Entity definition out of sync with DB/Service. | **High** |
| 3.1.1-2 | 3.1.1 | App Scoping (Interceptor) | ❌ Missing | No global interceptor. Manual handling in services. | **High** |

### 3.2 RBAC & Permissions
| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 3.2.1-1 | 1.3.1.1 | 7 Defined Roles | ✅ Verified | `AppRole` type defines 8 roles (incl. Owner/Tenant). | - |
| 3.2.1-2 | 1.3.1.1 | Row/Column Permissions | ❌ Missing | `RolesGuard` only checks Role, not granular permissions. | Medium |
| 3.2.1-3 | - | Security Best Practices | ⚠️ Risk | `RolesGuard` contains hardcoded Dev User bypass logic. | **High** |

---

## 4. Technical Architecture (4.x)
**Status:** ⚠️ Deviation

| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 4.1.1-1 | 4.1.1 | Folder Structure (Modular) | ⚠️ Deviation | Entities are centralized in `src/entities` instead of per-module. | Low |
| 4.1.1-2 | 4.1.1 | Tenant Interceptor | ❌ Missing | `api/src/common/interceptors/tenant.interceptor.ts` is missing. | **High** |
| 4.1.1-3 | 4.1.1 | Audit Log Interceptor | ❌ Missing | No audit logging interceptor found. | High |

---

## 5. Phase 1 UPDATED (Addendum)
**Status:** 🔴 CRITICAL GAPS

| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| 9337-1 | Phase 1 | Security Completeness | ❌ Missing | No Login UI, No Session Dashboard, No Force Password Change. | **Critical** |
| 9337-2 | Phase 1 | File Management (Sharp/WebP) | ❌ Missing | `PropertiesService` does raw upload. No compression or thumbnails. | **High** |
| 9337-3 | Phase 1 | Unified Notifications | ❌ Missing | No In-App (Bell), No WhatsApp Reminders, No Email Reports. | **High** |

---

## Conclusion & Recommendations
The codebase has a solid foundation (NestJS/Next.js) but **critically lags behind the SRS requirements**, particularly in Security, Compliance (Ejar/ZATCA), and Multi-Tenancy isolation.

**Top 5 Priorities to Fix:**
1.  **Security:** Remove hardcoded keys/bypass, implement 2FA, and fix PDPL encryption.
2.  **Multi-Tenancy:** Fix `Customer` entity and implement global `TenantInterceptor`.
3.  **Compliance:** Implement Ejar and ZATCA integrations (currently non-existent).
4.  **UX/Auth:** Implement Silent Refresh and Session Management.
5.  **Infrastructure:** Fix Build/Memory issues (already in progress).

---

## 6. Deep Dive Analysis & Contradictions (v2.0)
**Methodology:** Rigorous cross-referencing of `SRS_V3`, `Corrective_Project_Plan`, and Codebase.

### 6.1 Critical Contradictions (SRS vs. Corrective Plan vs. Codebase)

| Feature | SRS Requirement | Corrective Plan Status | Codebase Reality | Analysis/Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Ejar Integration** | **Mandatory** (Section 2.3) | Deferred to **Sprint 2** | ❌ **Zero Code** | **Planned Delay.** The lack of code is intentional per the Corrective Plan, but it contradicts the SRS "Foundation" claim. |
| **ZATCA E-Invoicing** | **Mandatory** (Section 2.4) | Deferred to **Sprint 2** | ❌ **Zero Code** | **Planned Delay.** Critical compliance risk if launching before Sprint 2 completion. |
| **Security (JWT)** | **Foundational** | "Re-write Auth Service" (Phase 2) | ✅ **Implemented** | `JwtAuthGuard` is applied globally in `main.ts` (Line 47). The commented-out `JwtMiddleware` in `app.module.ts` is dead code, superseded by the Guard (Best Practice). **Correction: Security is NOT compromised.** |
| **Multi-Tenancy** | **Core Architecture** | "Governance" (Sprint 4) | ⚠️ **Manual/Fragile** | Relying on manual `where office_id = ?` in every service is error-prone. The lack of a global `TenantInterceptor` (deferred to Sprint 4) is a **major architectural debt**. |

### 6.2 Architectural Integrity Check
*   **Activity Logging:** `ActivityLogInterceptor` exists but is rudimentary (no IP tracking, no detailed entity mapping). It does **not** meet the ISO 27001 requirements specified in SRS Section 2.1.4.
*   **Database Schema:** The `Customer` entity missing `office_id` is a **critical data leak risk**. If a developer forgets to manually join with `office_id` in a query, customers from *all* offices could be exposed.
*   **Security Layers:** `main.ts` correctly implements `Helmet`, `Compression`, and `ValidationPipe` (whitelist: true). This aligns with Technical Standards.
*   **Code Quality:** `package.json` includes `husky`, `lint-staged`, and `eslint`. The "Missing ESLint" finding was likely due to a missing config file, not missing dependencies.
*   **Logic Gap (Contracts):** `ContractsModule` is **MISSING** from `app.module.ts` and the file system. However, `PaymentsService` joins with `rental_contracts` table. This means **Contracts are unmanaged via API**. You can pay for a contract, but you cannot create/edit one via the API. This is a **Broken Business Logic Flow**.

### 6.3 "Zero Hallucination" Verification
*   **Claim:** "Phase 1 is 70% complete."
*   **Fact:** Security is functional (Global Guard), but Compliance is 0% (Ejar/ZATCA) and Multi-tenancy is fragile. **Core Feature (Contracts) is missing.**
*   **Correction:** Phase 1 is effectively **40% complete**. The missing Contracts module is a major functional gap.

### 6.4 Recommendations for Immediate Action
1.  **Add `office_id` to `Customer` entity** and run migration (Critical Data Leak Fix).
2.  **Implement `TenantInterceptor`** now. Relying on manual service filtering is a ticking time bomb.
3.  **Clean up Dead Code:** Remove the commented-out `JwtMiddleware` from `app.module.ts` to avoid confusion.
4.  **Create `ContractsModule`:** Implement basic CRUD for contracts immediately, as Payments depend on them.
5.  **Acknowledge the Scope Creep:** The Corrective Plan pushes critical compliance (Ejar/ZATCA) to Sprint 2. This must be communicated to stakeholders as a **launch blocker**.

---

## 5. Security Architecture (5.x)
**Status:** ⏳ Pending Analysis

---

## 6. Quality Assurance (6.x)
**Status:** ⏳ Pending Analysis

---

## Findings Log

| ID | SRS Ref | Requirement | Codebase Status | Gap/Issue | Severity |
|----|---------|-------------|-----------------|-----------|----------|
| | | | | | |
