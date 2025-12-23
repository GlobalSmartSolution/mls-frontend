// src/api/replierClient.ts

// Keep this type simple and compatible with your existing Listing type.
export type ListingsQuery = {
  location?: string;
  search?: string;
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  page?: number;
  pageSize?: number;
};

type RepliersListingsResponse = {
  listings?: any[];
  page?: number;
  numPages?: number;
  pageSize?: number;
  resultsPerPage?: number;
  count?: number;
  [key: string]: any;
};

export type ListingsMeta = {
  page: number;
  totalPages: number;
  pageSize: number;
  count: number;
};

export type ListingsResult = {
  data: any[]; // will be treated as Listing[] in the page
  meta: ListingsMeta;
};

const BASE_URL =
  import.meta.env.VITE_REPLIERS_BASE_URL || "https://csr-api.repliers.io";

const API_KEY = import.meta.env.VITE_REPLIERS_API_KEY;

// Optional: some boards require boardId for single-listing endpoints.
// If you have it, set VITE_REPLIERS_BOARD_ID="110" etc.
const BOARD_ID = import.meta.env.VITE_REPLIERS_BOARD_ID;

/**
 * Low-level helper to call Repliers endpoint over GET.
 * If anything goes wrong, it throws an Error with a readable message.
 */
async function repliersGet<T>(
  path: string,
  queryParams: Record<string, string | number | boolean | undefined> = {}
): Promise<T> {
  if (!API_KEY) {
    console.error("Missing VITE_REPLIERS_API_KEY in env");
    throw new Error("Repliers API key not configured");
  }

  const url = new URL(path, BASE_URL);

  Object.entries(queryParams).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    url.searchParams.append(key, String(value));
  });

  const resp = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      // CSR docs use this header name for client-side key
      "REPLIERS-API-KEY": API_KEY as string,
    },
  });

  if (!resp.ok) {
    const text = await resp.text();
    console.error("Repliers error response:", resp.status, text);
    throw new Error(`Repliers error ${resp.status}`);
  }

  return resp.json() as Promise<T>;
}

/**
 * Main function used by the Listings page.
 * It converts your UI query into Repliers query params,
 * then normalizes the response into { data, meta }.
 */
export async function fetchListings(query: ListingsQuery): Promise<ListingsResult> {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 9;

  const params: Record<string, string | number | boolean | undefined> = {
    // Map UI filters → Repliers params.
    city: query.location || undefined,

    // Keyword / MLS / address search
    search: query.search || undefined,

    propertyType: query.propertyType || undefined,

    minPrice: query.minPrice,
    maxPrice: query.maxPrice,

    // Beds / baths as minimums
    minBedrooms: query.beds,
    minBaths: query.baths,

    // Pagination
    pageNum: page,
    resultsPerPage: pageSize,

    // Ask for active listings only
    status: "A",
  };

  const json = await repliersGet<RepliersListingsResponse>("/listings", params);

  const data = (json.listings ?? []) as any[];

  const meta: ListingsMeta = {
    page: json.page ?? page,
    totalPages: json.numPages ?? 1,
    pageSize: json.pageSize ?? json.resultsPerPage ?? pageSize,
    count: json.count ?? data.length,
  };

  return { data, meta };
}

/**
 * NEW: Fetch a single listing by MLS number.
 * This is used when ListingDetailsPage is opened directly (no router state),
 * or after a refresh.
 */
export async function fetchListingByMlsNumber(
  mlsNumber: string
): Promise<any> {
  const clean = String(mlsNumber || "").trim();
  if (!clean) {
    throw new Error("Missing mlsNumber");
  }

  const params: Record<string, string | number | boolean | undefined> = {
    // Only include boardId if provided (some boards require it).
    boardId: BOARD_ID ? Number(BOARD_ID) : undefined,
  };

  // Repliers supports /listings/:mlsNumber for a single listing
  // (boardId may be required depending on board).
  return repliersGet<any>(`/listings/${encodeURIComponent(clean)}`, params);
}
