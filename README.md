# MLS Frontend – Replier API Demo

This is a React + Vite + TypeScript frontend that:

- Fetches **real estate listings** from a local MLS via a **Replier-like API**.
- Displays listings with filters and pagination.
- Tracks **user behavior events** (page views, searches, listing views, favorites).
- Stores analytics events in `localStorage`.
- Provides an **Owner Dashboard** to view and export tracking data for analysis.

> Note: The Replier API here is mocked via configuration. You will need to plug in your real API base URL and key.

---

## Tech Stack

- [Vite](https://vitejs.dev/) (React + TypeScript)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/) for styling
- `localStorage` for:
  - Anonymous session ID
  - Tracking consent
  - Analytics events

---

## Features

### Listings Page (`/`)

- Fetches MLS listings from `GET /listings` on your Replier API.
- Filters:
  - Location
  - Price range (min, max)
  - Beds, baths
  - Property type
  - Free-text search
- Pagination with "Previous" / "Next" and page count.
- Loading and error states.
- "View Details" and "Favorite" actions (with analytics tracking).

### Tracking & Analytics

- Simple tracking consent banner shown on all pages until accepted.
- When tracking is enabled:
  - Events are stored as JSON in `localStorage` under `analytics_events`.
  - Each event includes:
    - Event type (e.g., `page_view`, `search_performed`, `listing_view`, `listing_favorited`)
    - Timestamp
    - Session ID (anonymous)
    - Path (`/listings`, `/owner`, etc.)
    - Optional metadata (e.g., listing ID, filters used)

### Owner Dashboard (`/owner`)

- Summary statistics:
  - Total sessions
  - Total listing views
  - Total searches
- Filter events by event type.
- View event table (time, session id, type, path, metadata).
- Export filtered events as CSV for external analysis.

---

## Getting Started

### 1. Clone or Download

You can either:

- Clone from GitHub (after you push this repo), or
- Download the zip and extract it, then open the folder.

```bash
git clone https://github.com/your-username/mls-frontend.git
cd mls-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the **project root**:

```bash
touch .env.local
```

Add:

```env
VITE_REPLIER_BASE_URL=https://api.example.com
VITE_REPLIER_API_KEY=YOUR_REAL_REPLIER_API_KEY
```

- `VITE_REPLIER_BASE_URL` – your Replier API base URL.
- `VITE_REPLIER_API_KEY` – your Replier API key (Bearer token).

These are read in `src/api/replierClient.ts`.

### 4. Run the Dev Server

```bash
npm run dev
```

Open the printed URL in your browser (usually `http://localhost:5173`).

---

## Project Structure

```txt
src/
  main.tsx              # App entry
  App.tsx               # Root component using RouterProvider
  router.tsx            # Routes: / and /owner
  index.css             # Tailwind base
  vite-env.d.ts

  api/
    replierClient.ts    # Fetch listings from Replier API

  context/
    AnalyticsContext.tsx # Global analytics state and trackEvent()

  hooks/
    useAnalytics.ts     # Simple hook around the AnalyticsContext

  types/
    listing.ts          # Listing shape
    analytics.ts        # Analytics event types

  utils/
    session.ts          # Anonymous session id (localStorage)
    csv.ts              # Convert analytics events to CSV and download

  components/
    Layout.tsx               # Header + nav + main + consent banner
    TrackingConsentBanner.tsx
    SearchFilters.tsx        # Filters form
    ListingCard.tsx          # Listing card UI
    Pagination.tsx           # Pagination controls
    StatsCard.tsx            # Summary cards in dashboard
    EventsTable.tsx          # Table view for analytics events

  pages/
    ListingsPage.tsx         # Main MLS listings page
    OwnerDashboard.tsx       # Analytics dashboard
```

---

## Replier API Assumptions

The `fetchListings` helper assumes a Replier-like MLS API with:

- Base URL: `VITE_REPLIER_BASE_URL`
- Auth: `Authorization: Bearer <API_KEY>`
- Endpoint: `GET /listings` with query params:

```txt
location
min_price
max_price
beds
baths
property_type
search
page
page_size
```

Expected response:

```jsonc
{
  "data": [
    {
      "id": "123",
      "address": "123 Main St",
      "city": "Toronto",
      "state": "ON",
      "postalCode": "M5V 2T6",
      "price": 899000,
      "beds": 3,
      "baths": 2,
      "sqft": 1200,
      "imageUrl": "https://example.com/image.jpg",
      "description": "Lovely home close to transit..."
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 12,
    "total": 100,
    "totalPages": 9
  }
}
```

Adjust `src/api/replierClient.ts` to match your real API.

---

## Adding a Real Analytics Backend (Optional)

Right now, analytics are stored in `localStorage` only.

If you later add a backend endpoint (e.g. `POST /api/events`):

1. Update `trackEvent` in `AnalyticsContext.tsx` to send events:

```ts
fetch("/api/events", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(event)
});
```

2. Decide whether to still store them in `localStorage` or rely on your backend.

The Owner Dashboard UI can then be modified to fetch events from an API instead of localStorage.

---

## License

You can use this as a starting point for your own projects. Add your own license if needed.
