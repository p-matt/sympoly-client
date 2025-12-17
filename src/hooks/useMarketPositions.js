import { useState, useEffect, useCallback, useRef } from "react";
import { fetchMarketPositions } from "../lib/api";

export function useMarketPositions(slug, topNTraders = 500) {
    const [positions, setPositions] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);

    // Track if this is a new slug
    const isInitialLoad = useRef(true);

    // Reset when slug or topNTraders changes
    useEffect(() => {
        if (slug) {
            setPositions([]);
            setPage(1);
            setHasMore(true);
            setError(null);
            isInitialLoad.current = true;
        }
    }, [slug, topNTraders]);

    // Fetch positions
    useEffect(() => {
        if (!slug) return;

        let cancelled = false;

        async function load() {
            setIsLoading(true);
            setError(null);

            try {
                const data = await fetchMarketPositions({
                    slug,
                    page,
                    pageSize: 20, // Smaller batch for modal
                    topNTraders,
                });

                if (cancelled) return;

                if (isInitialLoad.current) {
                    setPositions(data.items || []);
                    isInitialLoad.current = false;
                } else {
                    setPositions((prev) => [...prev, ...(data.items || [])]);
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
    }, [slug, page]);

    const loadMore = useCallback(() => {
        if (!isLoading && hasMore) {
            setPage((prev) => prev + 1);
        }
    }, [isLoading, hasMore]);

    return {
        positions,
        isLoading,
        error,
        hasMore,
        loadMore,
    };
}
