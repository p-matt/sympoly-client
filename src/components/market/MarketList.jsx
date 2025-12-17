import { useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Loader2, AlertCircle, TrendingUp } from "lucide-react";
import { MarketCard } from "./MarketCard";

export function MarketList({ markets, isLoading, error, hasMore, onLoadMore, onMarketClick }) {
    const observerRef = useRef(null);
    const loadMoreRef = useRef(null);

    // Infinite scroll observer
    const handleObserver = useCallback(
        (entries) => {
            const [entry] = entries;
            if (entry.isIntersecting && hasMore && !isLoading) {
                onLoadMore?.();
            }
        },
        [hasMore, isLoading, onLoadMore]
    );

    useEffect(() => {
        const element = loadMoreRef.current;
        if (!element) return;

        observerRef.current = new IntersectionObserver(handleObserver, {
            root: null,
            rootMargin: "100px",
            threshold: 0,
        });

        observerRef.current.observe(element);

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [handleObserver]);

    // Error state
    if (error && markets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                    Failed to load markets
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
            </div>
        );
    }

    // Empty state
    if (!isLoading && markets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                    <TrendingUp className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                    No markets found
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Try adjusting your filters or search query.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Market grid */}
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-3">
                {markets.map((market, index) => (
                    <MarketCard
                        key={market.slug}
                        market={market}
                        index={index}
                        onClick={() => onMarketClick?.(market)}
                    />
                ))}
            </div>

            {/* Load more trigger / Loading indicator */}
            <div ref={loadMoreRef} className="flex items-center justify-center py-8">
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400"
                    >
                        <Loader2 className="h-5 w-5 animate-spin text-violet-500" />
                        <span>Loading more markets...</span>
                    </motion.div>
                )}

                {!isLoading && !hasMore && markets.length > 0 && (
                    <p className="text-sm text-slate-400 dark:text-slate-500">
                        You've reached the end — {markets.length} markets loaded
                    </p>
                )}
            </div>
        </div>
    );
}
