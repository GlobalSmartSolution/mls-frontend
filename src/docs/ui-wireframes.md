# 🎨 MLS Frontend SaaS — UI Wireframes & Layout Skeletons

This document describes **what goes on each page**, in terms of layout sections and main components.  
It’s meant to guide consistent Tailwind-based implementation, not final styling.

Conventions used here:

- `page` → main content wrapper (e.g. `div.page`)
- `card` → surface/panel with rounded corners and subtle shadow
- `text-muted` → secondary text color, typically `text-slate-400/500`

---

## 1. Public Pages (no AppShell / no sidebar)

### 1.1 `/` — HomePage (Marketing Landing)

**Layout:**

- Centered content, constrained width (`max-w-4xl`), good white space.
- Single-column on mobile, two-column split CTA/benefits on larger screens.

**Sections:**

1. **Hero**
   - Title: “MLS Frontend SaaS”
   - Subtitle: one-line value prop (“Listings, leads & analytics for brokers”)
   - Primary CTA button: “View live listings” → `/listings`
   - Secondary link: “Log in as owner” → `/login`

2. **Key Benefits**
   - 3 cards in a responsive grid:
     - “Modern MLS website”
     - “Lead capture & tracking”
     - “Owner analytics dashboard”
   - Each card: icon placeholder, short title, 1–2 lines of text.

3. **How It Works (Optional)**
   - Simple 3-step horizontal/vertical list:
     - Connect MLS
     - Embed on your site
     - Track visitors & leads

4. **Footer**
   - Tiny text: version or environment (optional)
   - Links (future): docs, support, status.

---

### 1.2 `/listings` — ListingsPage (Public Listing Search)

**Layout:**

- `page` container with:
  - Filters on top (`card`)
  - Grid of listing cards below
  - Pagination at bottom

**Sections:**

1. **Page header**
   - Title: “Browse Listings”
   - Subtitle: how to use filters.
   - Placed in a simple header strip or `PageHeader`.

2. **Filters Card**
   - Single `card` with:
     - First row (3 columns on desktop, stacked on mobile):
       - Location input
       - Keyword input
       - Property type `<select>`
     - Second row (4 columns on desktop):
       - Min price (number)
       - Max price (number)
       - Beds (number)
       - Baths (number)
     - Right-aligned “Apply Filters” button.

3. **State Messaging**
   - Loading text (`Loading…`)
   - Error text (red)
   - “No listings found” message.

4. **Listing Grid**
   - Responsive grid (`grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4`)
   - Each `ListingCard`:
     - Thumbnail image (fixed aspect ratio)
     - Address + city
     - Price
     - Beds / baths / type
     - Clickable card → `/listing/:mlsNumber`

5. **Pagination**
   - Centered Previous / Next buttons
   - “Page X of Y” in the middle.

---

### 1.3 `/listing/:mlsNumber` — ListingDetailsPage

**Layout:**

- Single-column page on mobile, two-column layout on desktop:
  - Left: photos + primary details.
  - Right: lead capture form.

**Sections:**

1. **Header**
   - MLS number + address
   - Price, beds, baths, property type.

2. **Photo Gallery**
   - Main image at top
   - Thumbnails below (or simple vertical list if you want to keep it light).

3. **Property Details**
   - `card` with:
     - Basic fields: square footage, lot size, year built.
     - Description text.
     - Key highlights (bulleted list).

4. **Lead Capture Card**
   - Right-hand `card` (or below on mobile):
     - Title: “Request more info”
     - Inputs: name, email, phone (optional), message.
     - Submit button.
     - Small note about what happens after submit (e.g., “The listing agent will contact you.”)

---

### 1.4 `/login` — LoginPage

**Layout:**

- Full-screen centered card.
- Simple, minimal.

**Sections:**

1. **Auth Card**
   - Title: “Sign in”
   - Subtitle: “Access your MLS analytics dashboard.”
   - Email + password fields.
   - Submit button.
   - Error banner if present.
   - Tiny link: “Don’t have an account? Sign up” → `/register`.

---

### 1.5 `/register` — RegisterPage

**Layout:**

- Same style as Login.

**Sections:**

1. **Register Card**
   - Title: “Create an account”
   - Subtitle: “Set up your MLS frontend owner account.”
   - Basic inputs: name, email, password, confirm.
   - Submit button.
   - Tiny link: “Already have an account? Sign in” → `/login`.

---

## 2. AppShell Pages (Authenticated, with Sidebar)

These use `AppShell` → sidebar on the left, main content on the right.

---

### 2.1 `/account` — AccountPage

**Layout:**

- `page` container with 1–2 `card`s.

**Sections:**

1. **PageHeader**
   - Title: “My account”
   - Subtitle: “Manage your profile and basic information.”

2. **Profile Card**
   - Shows current email, display name, role, tenantId.
   - Optionally editable name field.
   - Read-only fields for email + role.

3. **Security Card (Optional)**
   - Placeholder for password reset link.
   - Maybe “Change password” button linking to Firebase flows.

---

### 2.2 `/billing` — BillingPage

**Layout:**

- `page` container with emphasis on plan status.

**Sections:**

1. **PageHeader**
   - Title: “Billing”
   - Subtitle: “Your plan, usage, and invoices.”

2. **Current Plan Card**
   - Plan name (from `planId`).
   - Status (Active / Trial / Cancelled).
   - Next renewal date (if available).
   - “Update payment details” button (future).

3. **Invoices / History Card (Optional for now)**
   - Placeholder text: “Future version will show invoices and payment history here.”

---

### 2.3 `/owner` & `/owner/dashboard` — OwnerDashboard

**Layout:**

- `page` container with multiple stacked `card`s.
- Time range controls near top.

**Sections (current implementation matches this):**

1. **PageHeader**
   - Title: “Owner Analytics Dashboard”
   - Subtitle: explanation of what’s being tracked.

2. **Time Range Controls**
   - Inline pills: “All time”, “24h”, “7d”, “30d”.
   - Small text showing label: “Last 7 days (from latest N events).”

3. **Summary Metrics**
   - 4 cards in a grid:
     - Total events
     - Page views
     - Listing views
     - Filter actions

4. **Behavior Funnel**
   - Two `card`s side-by-side:
     - Page → Listing conversion (%)
     - Listing → Filter usage (%)

5. **Top Lists**
   - Two `card`s side-by-side:
     - Top pages
     - Top listings

6. **Audience Insights**
   - Two `card`s side-by-side:
     - Top locations
     - Price interest bands

7. **User Behavior Profiles**
   - Wide `card` with table:
     - User identifier
     - Page views
     - Listing views
     - Filter actions
     - Top location
     - Top price band

8. **Recent Leads**
   - `card` with table:
     - Time
     - Listing
     - Name
     - Email
     - Message (truncated)

9. **Recent Events**
   - `card` with table:
     - Time
     - Type
     - Page / Listing
     - User
     - Filters (stringified)

> **Future refactor idea:** split “Leads” and “Events” into their own pages: `/owner/leads`, `/owner/events`.

---

### 2.4 `/admin` & `/admin/users` — AdminUsersPage

**Layout:**

- `page` container with a header + single main table card.

**Sections:**

1. **PageHeader**
   - Title: “User management”
   - Subtitle: short explanation (“View users, their roles, and which tenant accounts they belong to.”).

2. **Users Table Card**
   - Small caption at top: “Reading from the `users` collection in Firestore.”
   - Table columns:
     - User (name + email + ID)
     - Role (badge)
     - Tenant
     - Plan
     - Status (Active / Disabled)
     - Created (timestamp)

> Actions (future): “Promote”, “Disable”, “Invite user” buttons can be added as an extra column later.

---

### 2.5 `/debug` — DebugPage

**Layout:**

- `page` container with multiple simple diagnostic cards.

**Sections (example structure):**

1. **PageHeader**
   - Title: “Debug tools”
   - Subtitle: “Environment and auth diagnostics for development.”

2. **Auth Debug Card**
   - Shows current user:
     - UID, email, role, tenantId, planId.
   - Raw JSON dump (collapsed or monospace block) for `user.profile`.

3. **Env Debug Card (Optional)**
   - Shows which Firebase project ID you’re connected to.
   - Shows whether analytics tracking is enabled.

4. **Routing Debug Card (Optional)**
   - Current path.
   - Last tracked route event (if any).

---

## 3. General Visual Guidelines

- Use `page` to standardize top-level padding and width:
  - `max-w-6xl mx-auto px-4 py-6`
- Use `card` for content blocks:
  - Rounded corners, subtle border & shadow, dark background.
- Use `PageHeader` consistently:
  - Title (h1-like)
  - Short subtitle (1–2 lines, `text-muted`).

- Use small typography sizes for tables:
  - `text-xs` for table text
  - `text-[10px]` for IDs and secondary labels

- Tables:
  - Header background slightly darker than body.
  - Row hover: subtle background change (`hover:bg-slate-900/40`).

---

## 4. Next Steps

Future pages can reuse these patterns:

- `/owner/leads` → copy leads table from OwnerDashboard into its own page.
- `/owner/events` → copy events table into its own page.
- `/admin/invites` → a card with “Send invite” form + invites table.

Each new page should:

1. Use `PageHeader`.
2. Wrap main content in one or more `card`s.
3. Keep content focused on **one main job** per URL.
