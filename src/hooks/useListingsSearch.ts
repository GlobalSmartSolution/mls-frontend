// src/hooks/useListingsSearch.ts
import { useEffect, useState } from "react";
import { searchListings, RepliersListing, ListingSearchParams } from "../api/repliersClient";
import { useAnalytics } from "../hooks/useAnalytics"; // optional but nice

type UseListingsSearchState = {
  listings: RepliersListing[];
  total: number | undefined;
  loading: boolean;
  error: string | null;
};

export function useListingsSearch(initialParams: ListingSearchParams = {}) {
  const [params, setParams] = useState<ListingSearchParams>(initialParams);
  const [state, setState] = useState<UseListingsSearchState>({
    listings: [],
    total: undefined,
    loading: false,
    error: null,
  });

  const { trackEvent } = useAnalytics(); // hook into your existing analytics

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setState((s) => ({ ...s, loading: true, error: null }));

      try {
        const res = await searchListings(params);

        if (cancelled) return;

        setState({
          listings: res.data ?? [],
          total: res.total,
          loading: false,
          error: null,
        });

        // analytics hook – search_performed
        trackEvent("search_performed", {
          ...params,
          totalResults: res.total,
        });
      } catch (err: any) {
        if (cancelled) return;
        console.error("Repliers search failed", err);
        setState((s) => ({
          ...s,
          loading: false,
          error: err?.message ?? "Failed to load listings",
        }));
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(params)]); // simple dependency; can refine later

  return {
    ...state,
    params,
    setParams,
  };
}

