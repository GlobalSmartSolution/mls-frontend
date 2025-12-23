// src/pages/ListingDetailsPage.tsx
import React, { useMemo, useState, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import useAnalytics from "../hooks/useAnalytics";
import { fetchListingByMlsNumber } from "../api/replierClient";
import { normalizeRepliersImages, repliersImageWithClass } from "../utils/repliersImages";

type RouterLocationState = {
  listing?: any;
};

const ListingDetailsPage: React.FC = () => {
  const { mlsNumber } = useParams<{ mlsNumber: string }>();
  const location = useLocation() as { state?: RouterLocationState };

  const { trackEvent } = useAnalytics();

  // Prefer router state listing (fast), but support refresh/direct open
  const [listing, setListing] = useState<any | null>(
    location.state?.listing ?? null
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // If navigation passes a listing, keep it
  useEffect(() => {
    if (location.state?.listing) {
      setListing(location.state.listing);
      setLoadError(null);
    }
  }, [location.state]);

  // If no listing in state, fetch by mlsNumber
  useEffect(() => {
    let cancelled = false;

    async function loadByMls() {
      const cleanMls = String(mlsNumber || "").trim();

      if (listing) return; // already have it
      if (!cleanMls) return;

      setLoading(true);
      setLoadError(null);

      try {
        const data = await fetchListingByMlsNumber(cleanMls);

        if (cancelled) return;

        // Some APIs return { listing: {...} } or the listing directly.
        const resolved =
          (data && (data.listing || data.data || data.result)) ?? data;

        setListing(resolved ?? null);
      } catch (err: any) {
        if (cancelled) return;
        console.error("Failed to fetch listing by MLS:", err);
        setLoadError(err?.message ?? "Failed to load listing.");
        setListing(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadByMls();

    return () => {
      cancelled = true;
    };
  }, [mlsNumber, listing]);

  // -------------------------
  // Images (Hero + thumbnails)
  // -------------------------
  const photoUrls: string[] = useMemo(() => {
    // Prefer explicit images array if present
    const imgs = listing?.images ?? listing?.Images ?? listing?.photos ?? null;
    const normalized = normalizeRepliersImages(imgs);

    // If your listing contains images embedded somewhere else, fallback to your old deep-walk.
    if (normalized.length > 0) {
      return normalized;
    }

    if (!listing) return [];

    const urls: string[] = [];

    const collectImageUrls = (value: any) => {
      if (!value) return;

      if (typeof value === "string") {
        // allow common image urls (absolute) — your images now are absolute from CSR sometimes
        const isLikelyImage =
          /^https?:\/\/.+\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(value);
        if (isLikelyImage) urls.push(value);
        return;
      }

      if (Array.isArray(value)) {
        for (const item of value) collectImageUrls(item);
        return;
      }

      if (typeof value === "object") {
        for (const key of Object.keys(value)) {
          collectImageUrls((value as any)[key]);
        }
      }
    };

    collectImageUrls(listing);

    return Array.from(new Set(urls));
  }, [listing]);

  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [listing]);

  const activePhotoBase = photoUrls[activeIndex] ?? photoUrls[0] ?? null;
  const heroPhoto = activePhotoBase ? repliersImageWithClass(activePhotoBase, "large") : null;

  const thumbUrls = useMemo(() => {
    return photoUrls.map((u) => repliersImageWithClass(u, "small"));
  }, [photoUrls]);

  // -------------------------
  // Basic info helpers
  // -------------------------
  const price =
    listing?.listPrice ??
    listing?.ListPrice ??
    listing?.price ??
    null;

  const beds =
    listing?.details?.numBedrooms ??
    listing?.details?.beds ??
    listing?.bedrooms ??
    listing?.BedsTotal ??
    listing?.beds ??
    null;

  const baths =
    listing?.details?.numBathrooms ??
    listing?.details?.baths ??
    listing?.bathrooms ??
    listing?.BathsTotal ??
    listing?.baths ??
    null;

  const addressLine = [
    listing?.address?.street ?? listing?.StreetAddress ?? listing?.streetAddress,
    listing?.address?.city ?? listing?.City,
    listing?.address?.area,
    listing?.address?.state ?? listing?.Province,
    listing?.address?.postalCode ?? listing?.PostalCode ?? listing?.address?.zip,
  ]
    .filter(Boolean)
    .join(", ");

  const mls =
    listing?.mlsNumber ??
    listing?.MLSNumber ??
    listing?.listingId ??
    mlsNumber;

  // -------------------------
  // Analytics: track view_listing when listing is ready
  // -------------------------
  useEffect(() => {
    if (!listing) return;

    trackEvent({
      type: "view_listing",
      route: window.location.pathname + window.location.search,
      mlsNumber: mls || undefined,
      listingId: listing?.id || listing?.listingId || undefined,
      extra: {
        city: listing?.address?.city ?? listing?.City ?? undefined,
        class: listing?.class ?? undefined,
        status: listing?.status ?? undefined,
      },
    });
  }, [listing, mls, trackEvent]);

  // -------------------------
  // UI states
  // -------------------------
  if (loading && !listing) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <p className="text-gray-800 font-medium mb-2">Loading listing…</p>
        <p className="text-gray-600 text-sm">
          Fetching listing details from the API.
        </p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <p className="text-gray-800 font-medium mb-2">
          Listing details not available.
        </p>
        <p className="text-gray-600 text-sm">
          {loadError
            ? `Error: ${loadError}`
            : "Try opening this page by clicking a listing card on the listings page."}
        </p>
      </div>
    );
  }

  // -------------------------
  // Main UI
  // -------------------------
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Top: Address + price */}
      <div className="mb-6">
        <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
          MLS {mls || "-"}
        </p>
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
          {addressLine || "Listing details"}
        </h1>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          {price != null && (
            <p className="text-2xl font-bold">
              {new Intl.NumberFormat("en-CA", {
                style: "currency",
                currency: "CAD",
                maximumFractionDigits: 0,
              }).format(Number(price))}
            </p>
          )}
          <p className="text-gray-600">
            {beds != null && (
              <span className="mr-4">
                🛏 {beds} bed{Number(beds) === 1 ? "" : "s"}
              </span>
            )}
            {baths != null && (
              <span>
                🛁 {baths} bath{Number(baths) === 1 ? "" : "s"}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Hero + Thumbnails gallery */}
      {heroPhoto ? (
        <section className="mb-8">
          {/* Hero image */}
          <div className="w-full aspect-[16/9] overflow-hidden rounded-xl bg-gray-200 flex items-center justify-center">
            <img
              src={heroPhoto}
              alt={addressLine || `Listing ${mls}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Thumbnails row */}
          {thumbUrls.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {thumbUrls.map((thumb, index) => {
                const rawBase = photoUrls[index];
                return (
                  <button
                    key={`${thumb}_${index}`}
                    type="button"
                    onClick={() => {
                      setActiveIndex(index);

                      trackEvent({
                        type: "click_photo",
                        route: window.location.pathname + window.location.search,
                        mlsNumber: mls || undefined,
                        listingId: listing?.id || listing?.listingId || undefined,
                        extra: {
                          photoIndex: index,
                          photoUrl: rawBase,
                        },
                      });
                    }}
                    className={`relative flex-shrink-0 w-24 h-16 rounded-md overflow-hidden border transition
                      ${
                        index === activeIndex
                          ? "border-blue-500 ring-2 ring-blue-400"
                          : "border-gray-300 hover:border-gray-500"
                      }`}
                    aria-label={`Open photo ${index + 1}`}
                  >
                    <img
                      src={thumb}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="mb-8">
          <div className="w-full aspect-[16/9] overflow-hidden rounded-xl bg-gray-100 flex items-center justify-center text-sm text-gray-500">
            No photos available
          </div>
        </section>
      )}

      {/* Basic property info section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-2 space-y-4">
          {listing?.details?.description ||
          listing?.remarks ||
          listing?.publicRemarks ||
          listing?.description ? (
            <div>
              <h2 className="text-lg font-semibold mb-2">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {listing?.details?.description ||
                  listing?.remarks ||
                  listing?.publicRemarks ||
                  listing?.description}
              </p>
            </div>
          ) : null}

          {listing?.details?.propertyType || listing?.class || listing?.type ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-1">
                  Property Type
                </h3>
                <p className="text-gray-800">
                  {listing?.details?.propertyType || listing?.class || listing?.type}
                </p>
              </div>
              {listing?.status && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-1">
                    Status
                  </h3>
                  <p className="text-gray-800">{listing.status}</p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          <div className="border rounded-lg p-4 bg-white shadow-sm">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">
              Quick Facts
            </h2>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">MLS®</dt>
                <dd className="font-medium text-gray-800">{mls || "-"}</dd>
              </div>
              {beds != null && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Bedrooms</dt>
                  <dd className="font-medium text-gray-800">{beds}</dd>
                </div>
              )}
              {baths != null && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Bathrooms</dt>
                  <dd className="font-medium text-gray-800">{baths}</dd>
                </div>
              )}
              {listing?.details?.sqft && (
                <div className="flex justify-between">
                  <dt className="text-gray-500">Square Feet</dt>
                  <dd className="font-medium text-gray-800">
                    {Number(listing.details.sqft).toLocaleString()}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </section>

      {/* Debug JSON for development */}
      <section className="mb-8">
        <details className="border rounded-lg bg-gray-50">
          <summary className="cursor-pointer px-4 py-2 text-sm font-medium text-gray-700">
            Debug – raw listing JSON
          </summary>
          <pre className="px-4 py-3 text-xs overflow-auto">
            {JSON.stringify(listing, null, 2)}
          </pre>
        </details>
      </section>
    </div>
  );
};

export default ListingDetailsPage;
