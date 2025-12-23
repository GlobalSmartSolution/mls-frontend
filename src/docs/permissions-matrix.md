# 🔐 MLS Frontend SaaS — Role-Based Permissions Matrix

This document defines **who can access which routes** in the MLS Frontend SaaS application.

Current roles:

- `ANON` — Not logged in
- `USER` — Any authenticated account (default role)
- `OWNER` — Brokerage owner / team lead
- `ADMIN` — Platform / tenant admin (can see admin console and owner views)

> Note: In code, `OWNER` and `ADMIN` are both allowed to access certain “owner” views.

---

## 1. Access by URL

### 🌐 Public Routes (no AppShell)

| URL | Purpose | ANON | USER | OWNER | ADMIN | Notes |
|-----|---------|:----:|:----:|:-----:|:-----:|-------|
| `/` | Marketing homepage | ✅ | ✅ | ✅ | ✅ | Simple landing page. |
| `/listings` | Browse MLS listings | ✅ | ✅ | ✅ | ✅ | Public listings search. |
| `/listing/:mlsNumber` | Listing details | ✅ | ✅ | ✅ | ✅ | Public listing details. |
| `/login` | Login form | ✅ | ⚠️ | ⚠️ | ⚠️ | Logged-in users may be redirected away in the future. |
| `/register` | Signup form | ✅ | ⚠️ | ⚠️ | ⚠️ | Intended for new accounts only. |

Legend:  
- ✅ Access allowed  
- ⚠️ Technically accessible today, but usually not useful for logged-in users (you may redirect later).  
- ❌ Access forbidden or blocked by guards (once implemented).

---

### 🔐 AppShell Routes (Auth required)

These routes are wrapped inside:

- `<RequireAuth>` – must be logged in  
- `<AppShell>` – sidebar + header  

#### 👤 General Authenticated User

| URL | Purpose | ANON | USER | OWNER | ADMIN | Notes |
|-----|---------|:----:|:----:|:-----:|:-----:|-------|
| `/account` | My Account | ❌ | ✅ | ✅ | ✅ | Any logged-in user. |
| `/billing` | Billing & subscription | ❌ | ✅ | ✅ | ✅ | Any logged-in user. |
| `/debug` | Debug / internal tools | ❌ | ✅ | ✅ | ✅ | For developers / diagnostics. |

---

#### 🏠 Owner / Analytics

| URL | Purpose | ANON | USER | OWNER | ADMIN | Notes |
|-----|---------|:----:|:----:|:-----:|:-----:|-------|
| `/owner` | Owner analytics dashboard | ❌ | ❌ | ✅ | ✅ | Guarded via `<RequireRole minRole="OWNER">`. |
| `/owner/dashboard` | Alias of `/owner` | ❌ | ❌ | ✅ | ✅ | Same component: `OwnerDashboard`. |

- `OWNER` has access to all owner analytics.
- `ADMIN` is treated as “owner-plus” → can also see these dashboards.

---

#### 🛠 Admin

| URL | Purpose | ANON | USER | OWNER | ADMIN | Notes |
|-----|---------|:----:|:----:|:-----:|:-----:|-------|
| `/admin` | Admin – User management | ❌ | ❌ | ❌ | ✅ | `AdminUsersPage`: users, roles, tenants, plans. |
| `/admin/users` | Alias of `/admin` | ❌ | ❌ | ❌ | ✅ | Same component: `AdminUsersPage`. |

These are protected by:

```tsx
<RequireRole minRole="ADMIN">
  <AdminUsersPage />
</RequireRole>
