# 🗺 MLS Frontend SaaS — Visual Sitemap

This document shows a high-level sitemap of the application, grouped by:

- Public (no auth, no sidebar)
- Authenticated AppShell (with sidebar)
- Role-specific sections (Owner, Admin)

---

## 1. Hierarchical Sitemap

### 🌐 Public Area (no login, no AppShell)

- `/`  
  - **HomePage** – Marketing/landing page

- `/listings`  
  - **ListingsPage** – Search and browse MLS listings

- `/listing/:mlsNumber`  
  - **ListingDetailsPage** – Details for a single MLS listing

- `/login`  
  - **LoginPage** – Email/password login

- `/register`  
  - **RegisterPage** – Signup form (future onboarding for brokers/agents)

---

### 🔐 App Area (AppShell, login required)

These routes are rendered inside the **AppShell** layout (sidebar + header).

- `/account`  
  - **AccountPage** – Profile / basic account settings  
  - Access: any authenticated user

- `/billing`  
  - **BillingPage** – Subscription & payment info  
  - Access: any authenticated user

---

### 🏠 Owner / Analytics (Owner or Admin)

- `/owner`  
  - **OwnerDashboard** – Main analytics dashboard (traffic, listings, funnels, leads, events)

- `/owner/dashboard`  
  - Alias of `/owner` → **OwnerDashboard**

Access:  
- OWNER  
- ADMIN  

---

### 🛠 Admin (Admin only)

- `/admin`  
  - **AdminUsersPage** – User table (email, role, tenant, etc.)

- `/admin/users`  
  - Alias of `/admin` → **AdminUsersPage**

Access:  
- ADMIN only

---

### 🧪 Debug / Internal

- `/debug`  
  - **DebugPage** – Dev/debug utilities for the environment

Access:  
- Any authenticated user

---

## 2. Mermaid Diagram (for tools that support it)

If your markdown viewer supports Mermaid, you can render this diagram:

```mermaid
flowchart TD

  ROOT["MLS Frontend SaaS"]

  subgraph PUBLIC["Public (no auth)"]
    HOME["/  \nHomePage"]
    LIST["/listings  \nListingsPage"]
    DETAIL["/listing/:mlsNumber  \nListingDetailsPage"]
    LOGIN["/login  \nLoginPage"]
    REGISTER["/register  \nRegisterPage"]
  end

  subgraph APP["AppShell (auth required)"]
    ACCOUNT["/account  \nAccountPage"]
    BILLING["/billing  \nBillingPage"]
    DEBUG["/debug  \nDebugPage"]

    subgraph OWNER["Owner / Analytics  \n(OWNER, ADMIN)"]
      OWNER_MAIN["/owner  \nOwnerDashboard"]
      OWNER_DASH["/owner/dashboard  \nOwnerDashboard (alias)"]
    end

    subgraph ADMIN["Admin  \n(ADMIN only)"]
      ADMIN_MAIN["/admin  \nAdminUsersPage"]
      ADMIN_USERS["/admin/users  \nAdminUsersPage (alias)"]
    end
  end

  ROOT --> PUBLIC
  ROOT --> APP

  PUBLIC --> HOME
  PUBLIC --> LIST
  PUBLIC --> DETAIL
  PUBLIC --> LOGIN
  PUBLIC --> REGISTER

  APP --> ACCOUNT
  APP --> BILLING
  APP --> DEBUG

  APP --> OWNER
  OWNER --> OWNER_MAIN
  OWNER --> OWNER_DASH

  APP --> ADMIN
  ADMIN --> ADMIN_MAIN
  ADMIN --> ADMIN_USERS
