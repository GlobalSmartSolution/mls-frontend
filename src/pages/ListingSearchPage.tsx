import React from "react";
import { useListingsSearch } from "../hooks/useListingsSearch";
import { useAnalytics } from "../hooks/useAnalytics";
import ListingCard from "../components/ListingCard"; // or whatever you use

const ListingSearchPage: React.FC = () => {
  const { listings, loading, error, params, setParams, total } =
    useListingsSearch({ limit: 20 });

  const { trackEvent } = useAnalytics();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const query = String(formData.get("query") || "");
    const minPrice = formData.get("minPrice");
    const maxPrice = formData.get("maxPrice");

    const nextParams = {
      ...params,
      query: query || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    };

    setParams(nextParams);
  }

  function handleListingClick(listing: any) {
    trackEvent("listing_view", {
      listingId: listing.id || listing.mlsNumber,
    });
    // navigate to details page if you have one
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-3">Search Listings</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4 text-sm">
        <input
          name="query"
          placeholder="City, address, MLS…"
          className="border rounded px-3 py-2 flex-1"
          defaultValue={params.query ?? ""}
        />
        <input
          name="minPrice"
          type="number"
          placeholder="Min price"
          className="border rounded px-3 py-2 w-32"
        />
        <input
          name="maxPrice"
          type="number"
          placeholder="Max price"
          className="border rounded px-3 py-2 w-32"
        />
        <button
          type="submit"
          className="rounded px-4 py-2 bg-gray-900 text-white text-sm"
        >
          Search
        </button>
      </form>

      {loading && <p className="text-sm text-gray-500">Loading listings…</p>}
      {error && (
        <p className="text-sm text-red-600 mb-2">
          {error}
        </p>
      )}

      {total !== undefined && (
        <p className="text-xs text-gray-500 mb-2">
          {total} results
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {listings.map((listing) => (
          <div key={listing.id || listing.mlsNumber}>
            <ListingCard
              listing={listing}
              onClick={() => handleListingClick(listing)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListingSearchPage;

