import { useState } from "react";
import { Layout } from "../components/layout/Layout";
import { MarketList } from "../components/market/MarketList";
import { MarketDetailModal } from "../components/market/MarketDetailModal";
import { useMarkets } from "../hooks/useMarkets";
import { useTopNTraders } from "../providers/TopNTradersProvider";

export function Home() {
    const { topNTraders } = useTopNTraders();
    const [sortBy, setSortBy] = useState("smart_consensus");
    const [filterSlug, setFilterSlug] = useState(null);
    const [selectedMarket, setSelectedMarket] = useState(null);

    const {
        markets,
        isLoading,
        error,
        hasMore,
        loadMore,
    } = useMarkets({
        sortBy,
        slug: filterSlug,
        topNTraders,
    });

    const handleSortChange = (newSort) => {
        setSortBy(newSort);
        setFilterSlug(null);
    };

    const handleSearchSelect = (slug) => {
        setFilterSlug(slug);
    };

    const handleMarketCardClick = (market) => {
        setSelectedMarket(market);
    };

    return (
        <Layout
            sortBy={sortBy}
            onSortChange={handleSortChange}
            onMarketSelect={handleSearchSelect}
        >
            {/* Hero section */}
            <section className="mb-10 text-center">
                <h2 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Top Trader Consensus
                </h2>
                <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
                    Discover what the sharpest minds on Polymarket are betting on.
                    <span className="hidden sm:inline">
                        {" "}Follow the collective wisdom of elite traders.
                    </span>
                </p>
            </section>

            {/* Selected market indicator (for search filter) */}
            {filterSlug && (
                <div className="mb-6 flex items-center justify-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Showing results for:
                    </span>
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-400">
                        {filterSlug}
                    </span>
                    <button
                        onClick={() => setFilterSlug(null)}
                        className="text-sm text-violet-600 hover:underline dark:text-violet-400"
                    >
                        Clear
                    </button>
                </div>
            )}

            {/* Market list */}
            <MarketList
                markets={markets}
                isLoading={isLoading}
                error={error}
                hasMore={hasMore}
                onLoadMore={loadMore}
                onMarketClick={handleMarketCardClick}
            />

            {/* Detail Modal */}
            {selectedMarket && (
                <MarketDetailModal
                    market={selectedMarket}
                    onClose={() => setSelectedMarket(null)}
                />
            )}
        </Layout>
    );
}
