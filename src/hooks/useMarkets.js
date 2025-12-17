import { useState, useEffect, useCallback, useRef } from "react";
import { fetchMarketStats } from "../lib/api";

export function useMarkets({
    sortBy = "count_traders",
    sortAsc = false,
    topNTraders = 5000,
    slug = null,
    pageSize = 50,
} = {}) {
    const [markets, setMarkets] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    // Track if this is an initial load or a filter/sort change
    const isInitialLoad = useRef(true);

    // Reset when filters change
    useEffect(() => {
        setMarkets([]);
        setPage(1);
        setHasMore(true);
        setError(null);
        isInitialLoad.current = true;
    }, [sortBy, sortAsc, topNTraders, slug]);

    // Fetch markets
    useEffect(() => {
        let cancelled = false;

        async function load() {
            setIsLoading(true);
            setError(null);

            try {
                const data = await fetchMarketStats({
                    page,
                    pageSize,
                    sortBy,
                    sortAsc,
                    topNTraders,
                    slug,
                });

                if (cancelled) return;

                if (isInitialLoad.current) {
                    setMarkets(data.items);
                    isInitialLoad.current = false;
                } else {
                    setMarkets((prev) => [...prev, ...data.items]);
                }

                setTotalPages(data.total_pages);
                setHasMore(page < data.total_pages);
            } catch (err) {
                if (!cancelled) {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        load();

        return () => {
            cancelled = true;
        };
    }, [page, pageSize, sortBy, sortAsc, topNTraders, slug]);

    const loadMore = useCallback(() => {
        if (!isLoading && hasMore) {
            setPage((prev) => prev + 1);
        }
    }, [isLoading, hasMore]);

    return {
        markets,
        isLoading,
        error,
        hasMore,
        loadMore,
        page,
        totalPages,
    };
}
