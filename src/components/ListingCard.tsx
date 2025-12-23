// src/components/ListingCard.tsx

import React from "react";
import { Link } from "react-router-dom";
import { buildRepliersImageSet } from "../utils/repliersImages";
import useAnalytics from "../hooks/useAnalytics";

type RepliersAddress = {
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  streetNumber?: string | null;
  streetDirection?: string | null;
  streetName?: string | null;
  streetSuffix?: string | null;
  unitNumber?: string | null;
};

type RepliersDetails = {
  propertyType?: string | null;
  style?: string | null;
  beds?: number | null;
  baths?: number | null;
  sqft?: number | null;
};

export type RepliersListing = {
  mlsNumber?: string | null;
  listPrice?: number | string | null;
  address?: RepliersAddress | null;
  details?: RepliersDetails | null;
  daysOnMarket?: number | null;
  simpleDaysOnMarket?: number | null;
  images?: string[] | null;
  [key: string]: any;
};

type ListingCardProps = {
  listing: RepliersListing;
};

const hasValue = (v: any): boolean => {
  if (v === null || v === undefined) return false;
  if (typeof v === "string" && v.trim() === "") return false;
  return true;
};

const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const { trackEvent } = useAnalytics();

  const { primary: thumbUrl } = buildRepliersImageSet(
    listing.images,
    "small",
    "small"
  );

  const mlsNumber = listing.mlsNumber ?? "Unknown MLS";

  const addr = listing.address;
  const streetParts = [
    addr?.streetNumber,
    addr?.streetDirection,
    addr?.streetName,
    addr?.streetSuffix,
    addr?.unitNumber && `Unit ${addr.unitNumber}`,
  ].filter(hasValue) as string[];

  const cityRegionParts = [addr?.city, addr?.state, addr?.zip].filter(
    hasValue
  ) as string[];

  const streetLine = streetParts.length > 0 ? streetParts.join(" ") : null;
  const cityLine = cityRegionParts.length > 0 ? cityRegionParts.join(", ") : null;

  // Price
  let priceDisplay: string | null = null;
  if (typeof listing.listPrice === "number") {
    priceDisplay = `$${listing.listPrice.toLocaleString()}`;
  } else if (typeof listing.listPrice === "string" && listing.listPrice.trim() !== "") {
    const n = Number(listing.listPrice);
    priceDisplay = isNaN(n) ? listing.listPrice : `$${n.toLocaleString()}`;
  }

  const beds = listing.details?.beds;
  const baths = listing.details?.baths;
  const sqft = listing.details?.sqft;
  const propertyType = listing.details?.propertyType;
  const style = listing.details?.style;

  const dom = listing.simpleDaysOnMarket ?? listing.daysOnMarket ?? null;

  return (
    <Link
      to={`/listing/${mlsNumber}`}
      state={{ listing }}
      onClick={() => {
        // Fire-and-forget; don't block navigation
        void trackEvent({
          type: "click_listing_card",
          route: window.location.pathname + window.location.search,
          mlsNumber: String(mlsNumber),
          listingId: (listing as any)?.id ?? (listing as any)?.listingId ?? undefined,
          extra: {
            streetLine,
            cityLine,
            listPrice: listing.listPrice ?? null,
            propertyType: propertyType ?? null,
            style: style ?? null,
          },
        });
      }}
      className="group flex flex-col rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] w-full bg-gray-100 overflow-hidden">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={streetLine ?? `MLS ${mlsNumber}`}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[11px] text-gray-400">
            No photo
          </div>
        )}

        {hasValue(dom) && (
          <div className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 shadow-sm">
            {dom} days on market
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-1 p-3">
        {/* Price + type */}
        <div className="flex items-baseline justify-between gap-2">
          {hasValue(priceDisplay) ? (
            <div className="text-sm font-semibold text-gray-900">{priceDisplay}</div>
          ) : (
            <div className="text-sm font-semibold text-gray-500">Price unavailable</div>
          )}

          <div className="flex flex-wrap gap-1 text-[10px] text-gray-600 justify-end">
            {hasValue(propertyType) && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5">
                {propertyType}
              </span>
            )}
            {hasValue(style) && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5">
                {style}
              </span>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="mt-1 space-y-0.5">
          {hasValue(streetLine) && (
            <div className="text-xs font-medium text-gray-900 truncate">{streetLine}</div>
          )}
          {hasValue(cityLine) && (
            <div className="text-[11px] text-gray-600 truncate">{cityLine}</div>
          )}
        </div>

        {/* Stats row */}
        {(hasValue(beds) || hasValue(baths) || hasValue(sqft)) && (
          <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-gray-700">
            {hasValue(beds) && <span>{beds} bd</span>}
            {hasValue(baths) && <span>{baths} ba</span>}
            {hasValue(sqft) && <span>{sqft?.toLocaleString()} sqft</span>}
          </div>
        )}

        {/* MLS */}
        <div className="mt-auto pt-1 text-[10px] text-gray-500 flex justify-between">
          <span>MLS {mlsNumber}</span>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
