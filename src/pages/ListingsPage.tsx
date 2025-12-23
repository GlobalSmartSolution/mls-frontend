// src/pages/ListingsPage.tsx

import React, { useEffect, useState, FormEvent } from "react";
import { Listing } from "../types/listing";
import { fetchListings, ListingsQuery } from "../api/replierClient";
import ListingCard from "../components/ListingCard";
import useAnalytics from "../hooks/useAnalytics";
import PageHeader from "../components/PageHeader";

type FiltersState = {
  location: string;
  search: string;
  propertyType: string;
  minPrice: string;
  maxPrice: string;
  beds: string;
  baths: string;
};

const defaultFilters: FiltersState = {
  location: "",
  search: "",
  propertyType: "",
  minPrice: "",
  maxPrice: "",
  beds: "",
  baths: "",
};

const ListingsPage: React.FC = () => {
  const [formFilters, setFormFilters] = useState<FiltersState>(defaultFilters);
  const [activeFilters, setActiveFilters] =
    useState<FiltersState>(defaultFilters);

  const [page, setPage] = useState(1);
  const [listings, setListings] = useState<Listing[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { trackFilterApplied } = useAnalytics();

  const buildQueryFromActiveFilters = (): ListingsQuery => {
    return {
      location: activeFilters.location || undefined,
      search: activeFilters.search || undefined,
      propertyType: activeFilters.propertyType || undefined,
      minPrice: activeFilters.minPrice
        ? Number(activeFilters.minPrice)
        : undefined,
      maxPrice: activeFilters.maxPrice
        ? Number(activeFilters.maxPrice)
        : undefined,
      beds: activeFilters.beds ? Number(activeFilters.beds) : undefined,
      baths: activeFilters.baths ? Number(activeFilters.baths) : undefined,
      page,
      pageSize: 12,
    };
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const query = buildQueryFromActiveFilters();
        const res = await fetchListings(query);

        setListings(res.data);
        setTotalPages(res.meta.totalPages);
      } catch (err: any) {
        console.error(err);
        setError(err.message ?? "Failed to load listings");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [page, JSON.stringify(activeFilters)]);

  const handleFiltersSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setActiveFilters(formFilters);

    trackFilterApplied(
      {
        location: formFilters.location || undefined,
        search: formFilters.search || undefined,
        propertyType: formFilters.propertyType || undefined,
        minPrice: formFilters.minPrice || undefined,
        maxPrice: formFilters.maxPrice || undefined,
        beds: formFilters.beds || undefined,
        baths: formFilters.baths || undefined,
      },
      {
        source: "ListingsPage",
        page: 1,
      }
    );
  };

  const handleResetFilters = () => {
    setFormFilters(defaultFilters);
    setActiveFilters(defaultFilters);
    setPage(1);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  const hasAnyActiveFilter =
    !!activeFilters.location ||
    !!activeFilters.search ||
    !!activeFilters.propertyType ||
    !!activeFilters.minPrice ||
    !!activeFilters.maxPrice ||
    !!activeFilters.beds ||
    !!activeFilters.baths;

  const activeFilterChips: string[] = [];
  if (activeFilters.location) activeFilterChips.push(`Location: ${activeFilters.location}`);
  if (activeFilters.search) activeFilterChips.push(`Keyword: ${activeFilters.search}`);
  if (activeFilters.propertyType)
    activeFilterChips.push(`Type: ${activeFilters.propertyType}`);
  if (activeFilters.minPrice)
    activeFilterChips.push(`Min price: ${activeFilters.minPrice}`);
  if (activeFilters.maxPrice)
    activeFilterChips.push(`Max price: ${activeFilters.maxPrice}`);
  if (activeFilters.beds) activeFilterChips.push(`Beds ≥ ${activeFilters.beds}`);
  if (activeFilters.baths) activeFilterChips.push(`Baths ≥ ${activeFilters.baths}`);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <PageHeader
        title="Browse MLS Listings"
        subtitle="Use the filters to narrow down properties by city, price, beds, baths, and property type. Click a card to see full details."
      />

      {/* Filters panel */}
      <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Search filters
            </h2>
            <p className="text-xs text-slate-500">
              Location, keyword, price, beds, baths, and property type.
            </p>
          </div>
          {hasAnyActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-slate-500 hover:text-slate-900 underline-offset-2 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <form onSubmit={handleFiltersSubmit} className="space-y-4">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-slate-700">
                Location (city / area)
              </label>
              <input
                name="location"
                value={formFilters.location}
                onChange={handleInputChange}
                className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                placeholder="e.g. Toronto, Monroe"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-slate-700">
                Keyword / MLS#
              </label>
              <input
                name="search"
                value={formFilters.search}
                onChange={handleInputChange}
                className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                placeholder="Street, MLS#, or keyword"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-slate-700">
                Property type
              </label>
              <select
                name="propertyType"
                value={formFilters.propertyType}
                onChange={handleInputChange}
                className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
              >
                <option value="">Any</option>
                <option value="residential">Residential</option>
                <option value="condo">Condo</option>
                <option value="commercial">Commercial</option>
                <option value="land">Land</option>
              </select>
            </div>
          </div>

          {/* Row 2: price + beds/baths + actions */}
          <div className="grid grid-cols-1 md:grid-cols-[2fr,1fr] gap-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-slate-700">
                  Min price
                </label>
                <input
                  name="minPrice"
                  value={formFilters.minPrice}
                  onChange={handleInputChange}
                  className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                  placeholder="e.g. 500000"
                  type="number"
                  min={0}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-slate-700">
                  Max price
                </label>
                <input
                  name="maxPrice"
                  value={formFilters.maxPrice}
                  onChange={handleInputChange}
                  className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                  placeholder="e.g. 1200000"
                  type="number"
                  min={0}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-slate-700">
                  Beds (min)
                </label>
                <input
                  name="beds"
                  value={formFilters.beds}
                  onChange={handleInputChange}
                  className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                  placeholder="e.g. 3"
                  type="number"
                  min={0}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-slate-700">
                  Baths (min)
                </label>
                <input
                  name="baths"
                  value={formFilters.baths}
                  onChange={handleInputChange}
                  className="border border-slate-300 rounded-md px-2.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/60 focus:border-sky-500"
                  placeholder="e.g. 2"
                  type="number"
                  min={0}
                />
              </div>
            </div>

            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="hidden md:inline-flex items-center px-3 py-2 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Reset
              </button>
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-black disabled:opacity-60"
                disabled={loading}
              >
                {loading ? "Applying…" : "Apply filters"}
              </button>
            </div>
          </div>
        </form>

        {/* Active filter chips */}
        {hasAnyActiveFilter && activeFilterChips.length > 0 && (
          <div className="pt-2 border-t border-slate-100 mt-2 flex flex-wrap gap-1.5">
            {activeFilterChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-[11px] text-slate-700 border border-slate-200"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Status / meta */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs text-slate-500">
        <div>
          {loading ? (
            <span>Loading listings…</span>
          ) : error ? (
            <span className="text-red-600">{error}</span>
          ) : listings.length === 0 ? (
            <span>No listings found for the current filters.</span>
          ) : (
            <span>
              Showing{" "}
              <span className="font-medium">{listings.length}</span> results on
              page <span className="font-medium">{page}</span> of{" "}
              <span className="font-medium">{totalPages}</span>.
            </span>
          )}
        </div>
        <div className="text-[11px] text-slate-400">
          Tip: Click on a listing card to see full photos and details.
        </div>
      </section>

      {/* Listings grid / skeleton */}
      {loading ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-xl bg-white overflow-hidden animate-pulse"
            >
              <div className="h-32 bg-slate-100" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            </div>
          ))}
        </section>
      ) : (
        !error &&
        listings.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {listings.map((listing, index) => {
              const anyListing: any = listing;
              const key =
                anyListing.mlsNumber ??
                anyListing.id ??
                anyListing.listingId ??
                index;

              return <ListingCard key={key} listing={listing} />;
            })}
          </section>
        )
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <section className="flex items-center justify-between mt-4 text-xs">
          <button
            disabled={!canGoPrev}
            onClick={() => setPage((p) => p - 1)}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium ${
              canGoPrev
                ? "border-slate-300 text-slate-700 hover:bg-slate-100"
                : "border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed"
            }`}
          >
            Previous
          </button>

          <span className="text-slate-500">
            Page{" "}
            <span className="font-medium text-slate-800">{page}</span> of{" "}
            <span className="font-medium text-slate-800">{totalPages}</span>
          </span>

          <button
            disabled={!canGoNext}
            onClick={() => setPage((p) => p + 1)}
            className={`px-3 py-1.5 rounded-md border text-xs font-medium ${
              canGoNext
                ? "border-slate-300 text-slate-700 hover:bg-slate-100"
                : "border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed"
            }`}
          >
            Next
          </button>
        </section>
      )}
    </div>
  );
};

export default ListingsPage;
