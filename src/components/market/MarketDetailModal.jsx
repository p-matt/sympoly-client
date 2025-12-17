import { useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Users, DollarSign, TrendingUp, TrendingDown, Loader2, Calendar, ExternalLink } from "lucide-react";
import { useMarketPositions } from "../../hooks/useMarketPositions";
import { useTopNTraders } from "../../providers/TopNTradersProvider";
import { cn } from "../../lib/utils";

function formatNumber(num) {
    if (!num && num !== 0) return "—";
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toLocaleString();
}

function formatPrice(price) {
    if (!price && price !== 0) return "—";
    // Convert price 0-1 to percentage-like price nice to read (e.g. 0.65 -> 65¢)
    return `${(price * 100).toFixed(1)}¢`;
}

function formatDate(dateString) {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function TraderRow({ trader, index, showOutcomeBadge }) {
    const isProfit = trader.cash_pnl >= 0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: index * 0.05, duration: 0.75, ease: "easeOut" }}
            className="flex items-center justify-between border-b border-slate-100 p-3 last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
        >
            <div className="flex items-center gap-3">
                <div title="Global Polymarket rank over 1 month" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-500 text-xs dark:bg-slate-800 dark:text-slate-400 cursor-help">
                    {trader.rank || index + 1}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900 dark:text-white text-sm" title={trader.user_name}>
                            {(trader.user_name || "Anonymous Trader").length > 20
                                ? (trader.user_name || "Anonymous Trader").substring(0, 20) + "..."
                                : (trader.user_name || "Anonymous Trader")}
                        </span>
                        {showOutcomeBadge && trader.outcome && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {trader.outcome}
                            </span>
                        )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                        Avg Price: {formatPrice(trader.avg_price)}
                    </div>
                </div>
            </div>

            <div className="text-right">
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                    ${formatNumber(Math.round(trader.size * trader.avg_price))}
                </div>
                <div className={cn(
                    "text-xs font-medium flex items-center justify-end gap-1",
                    isProfit ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                )}>
                    {isProfit ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    ${formatNumber(Math.abs(trader.cash_pnl))} ({Math.round(trader.percent_pnl)}%)
                </div>
            </div>
        </motion.div>
    );
}

function SplitOutcomeBar({ outcome1, outcome2, marketPrice1 }) {
    const pct1 = outcome1.percentage != null ? Math.round(outcome1.percentage) : 0;
    const pct2 = outcome2.percentage != null ? Math.round(outcome2.percentage) : 0;
    
    // Detect if it's a Yes/No market
    const isYesNo = (outcome1.label?.toLowerCase() === 'yes' || outcome1.label?.toLowerCase() === 'no') &&
                    (outcome2.label?.toLowerCase() === 'yes' || outcome2.label?.toLowerCase() === 'no');
    
    const barColor1 = isYesNo ? 'bg-emerald-400' : 'bg-sky-600';
    const barColor2 = isYesNo ? 'bg-rose-400' : 'bg-amber-400';
    const textColor1 = isYesNo ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-600 dark:text-sky-400';
    const textColor2 = isYesNo ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400';

    return (
        <div className="space-y-2 ">
            {/* Container for bar and indicator */}
            <div className="relative h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 mt-2">
                {/* The Bar itself (masked) */}
                <div className="absolute inset-0 flex overflow-hidden rounded-full">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct1}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className={`h-full ${barColor1}`}
                    />
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct2}%` }}
                        transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                        className={`h-full ${barColor2}`}
                    />
                </div>

                {/* Market Price Indicator (Overlay, not clipped) */}
                {marketPrice1 != null && (
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900 shadow-[0_0_8px_rgba(0,0,0,0.5)] z-10 dark:bg-white"
                        style={{ left: `${marketPrice1}%` }}
                    >
                        <div className="absolute -top-1 left-1/2 -translate-x-1/2 -mt-px h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent border-t-slate-900 dark:border-t-white" />
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 -mb-px h-0 w-0 border-x-[4px] border-b-[5px] border-x-transparent border-b-slate-900 dark:border-b-white" />

                        {/* Label positioned below */}
                        <span style={{ bottom: "1.5rem" }} className="absolute left-1/2 -translate-x-1/2 text-[12px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap dark:text-slate-300 bg-white/80 dark:bg-slate-900/80 px-1 rounded backdrop-blur-[1px]">
                            Market Equilibrium {marketPrice1}%
                        </span>
                    </div>
                )}
            </div>

            {/* Labels below for clear association */}
            <div className="flex justify-between text-xs">
                <div className="flex flex-col items-start gap-0.5 max-w-[48%]">
                    <span className={`font-bold ${textColor1}`}>
                        {pct1}% {outcome1.label}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                        ${formatNumber(outcome1.totalInvested)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {formatNumber(outcome1.count)} traders
                    </span>
                </div>
                <div className="flex flex-col items-end gap-0.5 max-w-[48%] text-right">
                    <span className={`font-bold ${textColor2}`}>
                        {outcome2.label} {pct2}%
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                        ${formatNumber(outcome2.totalInvested)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {formatNumber(outcome2.count)} traders
                    </span>
                </div>
            </div>
        </div>
    );
}

export function MarketDetailModal({ market, onClose }) {
    const { topNTraders } = useTopNTraders();
    const {
        positions,
        isLoading: isPositionsLoading,
        hasMore,
        loadMore,
    } = useMarketPositions(market.slug, topNTraders);

    const observerRef = useRef(null);
    const loadMoreRef = useRef(null);

    // Parse outcomes and prices loop logic
    let marketPriceOutcome1 = null;
    try {
        if (market.outcomes && market.outcome_prices) {
            const parsedOutcomes = JSON.parse(market.outcomes);
            const parsedPrices = JSON.parse(market.outcome_prices).map(Number);

            const idx1 = parsedOutcomes.indexOf(market.outcome_1_label);
            if (idx1 !== -1 && parsedPrices[idx1] != null) {
                marketPriceOutcome1 = Math.round(parsedPrices[idx1] * 100);
            }
        }
    } catch (e) {
        // quiet fail
    }

    // Infinite scroll specifically for the modal list
    const handleObserver = useCallback(
        (entries) => {
            const [entry] = entries;
            // Only load more if we already have items (prevent immediate page 2 fetch on empty list)
            if (entry.isIntersecting && hasMore && !isPositionsLoading && positions.length > 0) {
                loadMore();
            }
        },
        [hasMore, isPositionsLoading, loadMore, positions.length]
    );

    useEffect(() => {
        const element = loadMoreRef.current;
        if (!element) return;

        observerRef.current = new IntersectionObserver(handleObserver, {
            root: null, // viewport of the modal content
            rootMargin: "50px",
            threshold: 0,
        });

        observerRef.current.observe(element);

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [handleObserver, positions.length]); // Re-attach when list length changes

    // Close on Escape key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    // Lock body scroll with layout shift compensation
    useEffect(() => {
        // Measure scrollbar width
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        const originalPaddingRight = document.body.style.paddingRight;
        const originalOverflow = document.body.style.overflow;

        // Apply lock and compensation
        document.body.style.overflow = "hidden";
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
        };
    }, []);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, delay: 0, bounce: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                />

                {/* Modal Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 20 }}
                    transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                    className="relative flex flex-col w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 ring-1 ring-slate-900/5 dark:ring-white/10"
                >
                    {/* Header Section */}
                    <div className="border-b border-slate-100 bg-slate-50/50 px-26 py-6 dark:border-slate-800 dark:bg-slate-800/50">
                        <div className="flex items-start gap-4 mb-6">
                            {market.icon ? (
                                <img
                                    src={market.icon}
                                    alt=""
                                    className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-sm bg-white dark:bg-slate-800"
                                />
                            ) : (
                                <div
                                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600"
                                >
                                    <span className="text-xl font-bold text-white">?</span>
                                </div>
                            )}

                            <div className="flex-1 min-w-0 pr-8">
                                <a
                                    href={`https://polymarket.com/market/${market.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group/link inline-flex items-start gap-1.5 text-lg font-bold leading-tight text-slate-900 transition-colors hover:text-violet-600 dark:text-white dark:hover:text-violet-400 line-clamp-2"
                                >
                                    <span className="line-clamp-2">
                                        {market.question}
                                    </span>
                                    <ExternalLink className="mt-1 h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover/link:opacity-100" />
                                </a>
                                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                                    {(market.start_date || market.end_date) && (
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="h-4 w-4 text-slate-400" />
                                            {market.start_date && market.end_date ? (
                                                <>
                                                    {formatDate(market.start_date)} — {formatDate(market.end_date)}
                                                </>
                                            ) : (
                                                formatDate(market.end_date || market.start_date)
                                            )}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5 cursor-help" title="Number of unique expert traders">
                                        <Users className="h-4 w-4 text-violet-500" />
                                        {formatNumber(market.total_traders)} traders
                                    </span>
                                    <span className="flex items-center gap-1.5 cursor-help" title="Total trading volume in USD">
                                        <DollarSign className="h-4 w-4 text-emerald-500" />
                                        ${formatNumber(market.volume)} volume
                                    </span>

                                </div>
                            </div>

                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Outcome Bars - Full Width, Split Style */}
                        <div className="mt-12">
                            <SplitOutcomeBar
                                outcome1={{
                                    label: market.outcome_1_label,
                                    percentage: market.outcome_1_invested_percent,
                                    count: market.outcome_1_traders_count,
                                    totalInvested: market.outcome_1_total_invested
                                }}
                                outcome2={{
                                    label: market.outcome_2_label,
                                    percentage: market.outcome_2_invested_percent,
                                    count: market.outcome_2_traders_count,
                                    totalInvested: market.outcome_2_total_invested
                                }}
                                marketPrice1={marketPriceOutcome1}
                            />
                        </div>
                    </div>

                    {/* Detailed Stats Row */}
                    <div className="grid grid-cols-2 gap-px bg-slate-100 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800">
                        <div className="bg-white p-4 dark:bg-slate-900">
                            <p className={cn(
                                "text-xs font-bold uppercase tracking-wider mb-3 text-center",
                                (market.outcome_1_label?.toLowerCase() === 'yes' || market.outcome_1_label?.toLowerCase() === 'no') &&
                                (market.outcome_2_label?.toLowerCase() === 'yes' || market.outcome_2_label?.toLowerCase() === 'no')
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-sky-600 dark:text-sky-400"
                            )}>{market.outcome_1_label || "Yes"}</p>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">Median Entry Price</p>
                                    <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                                        {formatPrice(market.outcome_1_median_entry_price)}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">Median PnL</p>
                                    <div className={cn(
                                        "mt-0.5 text-lg font-bold flex items-center gap-1",
                                        (market.outcome_1_median_pnl_percent || 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                                    )}>
                                        {(market.outcome_1_median_pnl_percent || 0) >= 0 ? "+" : ""}{market.outcome_1_median_pnl_percent || 0}%
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-4 dark:bg-slate-900">
                            <p className={cn(
                                "text-xs font-bold uppercase tracking-wider mb-3 text-center",
                                (market.outcome_1_label?.toLowerCase() === 'yes' || market.outcome_1_label?.toLowerCase() === 'no') &&
                                (market.outcome_2_label?.toLowerCase() === 'yes' || market.outcome_2_label?.toLowerCase() === 'no')
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-amber-600 dark:text-amber-400"
                            )}>{market.outcome_2_label || "No"}</p>
                            <div className="space-y-2">
                                <div>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">Median Entry Price</p>
                                    <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                                        {formatPrice(market.outcome_2_median_entry_price)}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">Median PnL</p>
                                    <div className={cn(
                                        "mt-0.5 text-lg font-bold flex items-center gap-1",
                                        (market.outcome_2_median_pnl_percent || 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                                    )}>
                                        {(market.outcome_2_median_pnl_percent || 0) >= 0 ? "+" : ""}{market.outcome_2_median_pnl_percent || 0}%
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

           

                    {/* Traders Split Lists */}
                    <div className="flex-1 overflow-y-auto bg-white p-0 dark:bg-slate-900">
                        <div className="grid min-h-[300px] grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800">

                            {/* Left Column: Outcome 1 */}
                            <div className="flex flex-col">
                                {positions
                                    .filter(p => p.outcome === market.outcome_1_label)
                                    .map((trader, i) => (
                                        <TraderRow
                                            key={`${trader.user_name}-${i}`}
                                            trader={trader}
                                            index={i}
                                            showOutcomeBadge={false}
                                        />
                                    ))}
                                {positions.filter(p => p.outcome === market.outcome_1_label).length === 0 && !isPositionsLoading && (
                                    <div className="p-8 text-center text-xs text-slate-400 italic">
                                        No top traders on this side yet
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Outcome 2 */}
                            <div className="flex flex-col">
                                {positions
                                    .filter(p => p.outcome === market.outcome_2_label)
                                    .map((trader, i) => (
                                        <TraderRow
                                            key={`${trader.user_name}-${i}`}
                                            trader={trader}
                                            index={i}
                                            showOutcomeBadge={false}
                                        />
                                    ))}
                                {positions.filter(p => p.outcome === market.outcome_2_label).length === 0 && !isPositionsLoading && (
                                    <div className="p-8 text-center text-xs text-slate-400 italic">
                                        No top traders on this side yet
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Loading / End of List Indicator */}
                        <div ref={loadMoreRef} className="border-t border-slate-100 py-4 text-center dark:border-slate-800">
                            {isPositionsLoading && (
                                <div className="flex justify-center items-center gap-2 text-slate-400 text-sm">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Loading more traders...
                                </div>
                            )}
                            {!isPositionsLoading && hasMore && positions.length > 0 && (
                                <p className="text-xs text-slate-400">Scroll for more...</p>
                            )}
                            {!isPositionsLoading && !hasMore && positions.length > 0 && (
                                <p className="text-xs text-slate-400">End of list</p>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
