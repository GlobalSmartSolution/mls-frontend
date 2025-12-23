MLS Frontend SaaS — Route & Page Component Map

This document lists every URL path in the application, which component it renders, and which layout & permissions apply.

🏁 ROUTE OVERVIEW

Your application has two layout systems:

1️⃣ PublicLayout

Used for all non-authenticated marketing pages.

Routes:

/

/listings

/listing/:mlsNumber

/login

/register

2️⃣ AppShellLayout (Protected)

Requires login. Includes sidebar + header.
Used for authenticated SaaS features like account, billing, admin, and analytics.

Routes:

/account

/billing

/owner/*

/admin/*

/debug

📄 FULL ROUTE TABLE
URL	Purpose	Component File	Layout	Access
/	Marketing homepage	src/pages/HomePage.tsx	PublicLayout	Public
/listings	Browse MLS listings	src/pages/ListingsPage.tsx	PublicLayout	Public
/listing/:mlsNumber	Listing detail page	src/pages/ListingDetailsPage.tsx	PublicLayout	Public
/login	Login form	src/pages/LoginPage.tsx	PublicLayout	Public
/register	Registration form	src/pages/RegisterPage.tsx	PublicLayout	Public
/account	User profile settings	src/pages/AccountPage.tsx	AppShell	Auth required
/billing	Billing/subscription	src/pages/BillingPage.tsx	AppShell	Auth required
/owner	Owner analytics dashboard	src/pages/OwnerDashboard.tsx	AppShell	OWNER + ADMIN
/owner/dashboard	Same as above	src/pages/OwnerDashboard.tsx	AppShell	OWNER + ADMIN
/admin	Admin user management	src/pages/AdminUsersPage.tsx	AppShell	ADMIN only
/admin/users	Alias of above	src/pages/AdminUsersPage.tsx	AppShell	ADMIN only
/debug	Internal debug tool	src/pages/DebugPage.tsx	AppShell	Auth required
🧱 LAYOUT REFERENCE
PublicLayout

Located inside App.tsx.
Used for unauthenticated pages.

Includes:

No sidebar

Simple header (or no header)

Clean marketing layout

AppShellLayout

Defined in App.tsx as:

<AppShell>
   <Routes> ... </Routes>
</AppShell>


Includes:

Sidebar navigation

Role-aware menu items

Header (user info + logout)

Protected with <RequireAuth>

🔐 ROLE REQUIREMENTS
Page	Role Required
/account	USER
/billing	USER
/owner/*	OWNER or ADMIN
/admin/*	ADMIN
/debug	USER
✔️ HOW TO USE THIS DOCUMENT

Place this file inside:

/docs/routes.md


This becomes your official routing documentation, useful for:

Future developers

Designers working on UI flows

Confirming permissions logic

Preventing broken‐page mismatches

QA testing and automated test planning