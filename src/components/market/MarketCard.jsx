import { motion } from "framer-motion";
import { Users, Calendar } from "lucide-react";
import { cn } from "../../lib/utils";

function formatDate(dateString) {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatNumber(num) {
    if (!num && num !== 0) return "—";
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toLocaleString();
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
        <div className="space-y-2 px-4">
            {/* Container for bar and indicator */}
            <div className="relative h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800">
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
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900 shadow-[0_0_8px_rgba(0,0,0,0.5)] z-10 dark:bg-white group/indicator"
                        style={{ left: `${marketPrice1}%` }}
                        title={`Market Price: ${marketPrice1}%`}
                    >
                        {/* <div className="absolute -top-1 left-1/2 -translate-x-1/2 -mt-px h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent border-t-slate-900 dark:border-t-white" /> */}
                        {/* <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 -mb-px h-0 w-0 border-x-[4px] border-b-[5px] border-x-transparent border-b-slate-900 dark:border-b-white" /> */}

                        {/* Label positioned below */}
                        <span style={{ bottom: ".75rem" }} className="absolute left-1/2 -translate-x-1/2 text-[8px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap dark:text-white bg-white/80 dark:bg-slate-900/80 px-1 rounded backdrop-blur-[1px] p-.1">
                            Market Eq. {marketPrice1}%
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
                </div>
                <div className="flex flex-col items-end gap-0.5 max-w-[48%] text-right">
                    <span className={`font-bold ${textColor2}`}>
                        {outcome2.label} {pct2}%
                    </span>
                </div>
            </div>
        </div>
    );
}

export function MarketCard({ market, index = 0, onClick }) {
    const {
        slug,
        question,
        start_date,
        end_date,
        icon,
        total_traders,
        outcome_1_label,
        outcome_2_label,
        outcome_1_invested_percent,
        outcome_2_invested_percent,
        outcome_1_traders_count,
        outcome_2_traders_count,
        outcome_1_total_invested,
        outcome_2_total_invested,
        outcomes,
        outcome_prices,
    } = market;

    const polymarketUrl = `https://polymarket.com/market/${slug}`;

    // Parse outcomes and prices if available
    let marketPriceOutcome1 = null;
    try {
        if (outcomes && outcome_prices) {
            const parsedOutcomes = JSON.parse(outcomes);
            const parsedPrices = JSON.parse(outcome_prices).map(Number);

            // Find price for outcome 1
            const idx1 = parsedOutcomes.indexOf(outcome_1_label);
            if (idx1 !== -1 && parsedPrices[idx1] != null) {
                const p1 = parsedPrices[idx1];
                // Assuming binary market for simplicity here with 2 outcomes displayed.
                // If specific outcomes 1 & 2 are subsets of a larger market, normalization might be tricky,
                // but usually for binary it's just price 1.
                // Normalizing if sum is not 1? Usually handled by polymarket.
                // Let's just use the price * 100.
                marketPriceOutcome1 = Math.round(p1 * 100);

                // If we also found price for outcome 2, we could verify sum ~ 1.
                // But for display, placement at p1*100% is correct for a 0-1 range.
            }
        }
    } catch (e) {
        console.warn("Failed to parse market prices", e);
    }

    return (
        <motion.article
            onClick={onClick}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .75 }}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:cursor-pointer hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-500/30"
        >
            {/* Header */}
            <div className="mb-0.5 flex items-start gap-3">
                {/* Icon */}
                {icon ? (
                    <img
                        src={icon}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-sm bg-white dark:bg-slate-800"
                    />
                ) : (
                    <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-sm"
                    >
                        <span className="text-lg font-bold text-white">?</span>
                    </div>
                )}

                {/* Question & Meta */}
                <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-white min-h-[3rem] line-clamp-2">
                        {question}
                    </h3>
                </div>
            </div>

            {/* Meta info - Now below Icon & Title */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                {(start_date || end_date) && (
                    <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {start_date && end_date ? (
                            <>
                                {formatDate(start_date)} — {formatDate(end_date)}
                            </>
                        ) : (
                            formatDate(end_date || start_date)
                        )}
                    </span>
                )}
                <span className="flex items-center gap-1 font-medium text-violet-600 dark:text-violet-400 ml-auto">
                    <Users className="h-3 w-3" />
                    {formatNumber(total_traders)} expert traders
                </span>
            </div>

            {/* Split Outcomes */}
            <div className="mt-4">
                <SplitOutcomeBar
                    outcome1={{
                        label: outcome_1_label,
                        percentage: outcome_1_invested_percent,
                        count: outcome_1_traders_count,
                        totalInvested: outcome_1_total_invested
                    }}
                    outcome2={{
                        label: outcome_2_label,
                        percentage: outcome_2_invested_percent,
                        count: outcome_2_traders_count,
                        totalInvested: outcome_2_total_invested
                    }}
                    marketPrice1={marketPriceOutcome1}
                />
            </div>

            {/* Subtle gradient overlay on hover */}
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/0 to-purple-500/0 opacity-0 transition-opacity group-hover:opacity-5" />
        </motion.article>
    );
}
