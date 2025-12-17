import { useState, useRef, useEffect } from "react";
import { Search, SlidersHorizontal, Sun, Moon, X, TrendingUp, Users, DollarSign, Sparkles } from "lucide-react";
import { useTheme } from "../../providers/ThemeProvider";
import { useTopNTraders } from "../../providers/TopNTradersProvider";
import { useSearchMarkets } from "../../hooks/useSearchMarkets";
import { cn } from "../../lib/utils";

const SORT_OPTIONS = [
    { value: "smart_consensus", label: "Smart Consensus", icon: Sparkles },
    { value: "count_traders", label: "Expert Traders", icon: Users },
    { value: "volume", label: "Volume", icon: TrendingUp },
    { value: "liquidity", label: "Liquidity", icon: DollarSign },
];

export function Header({ sortBy, onSortChange, onMarketSelect }) {
    const { theme, toggleTheme } = useTheme();
    const { topNTraders, updateTopNTraders } = useTopNTraders();
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [localTopNTraders, setLocalTopNTraders] = useState(topNTraders);
    const searchRef = useRef(null);
    const filterRef = useRef(null);

    const { results: searchResults, isLoading: isSearching } = useSearchMarkets(searchQuery);

    // Sync local value when global value changes
    useEffect(() => {
        setLocalTopNTraders(topNTraders);
    }, [topNTraders]);

    // Close dropdowns on outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearchDropdown(false);
            }
            if (filterRef.current && !filterRef.current.contains(event.target)) {
                setShowFilters(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleMarketClick = (market) => {
        setSearchQuery("");
        setShowSearchDropdown(false);
        onMarketSelect?.(market.slug);
    };

    const handleSortSelect = (value) => {
        onSortChange?.(value);
        setShowFilters(false);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-white/80 backdrop-blur-xl dark:bg-slate-900/80">
            <div className="mx-auto flex h-16 max-w-[1536px] items-center justify-between gap-4 px-4">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25">
                        <span className="text-lg font-bold text-white">S</span>
                    </div>
                    <div className="hidden sm:block">
                        <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-purple-400">
                            Sympoly
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Where top traders align
                        </p>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-1 items-center justify-center gap-2 max-w-xl">
                    {/* Search */}
                    <div ref={searchRef} className="relative flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search markets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => setShowSearchDropdown(true)}
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-400"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {/* Search dropdown */}
                        {showSearchDropdown && searchQuery && (
                            <div className="absolute top-full left-0 right-0 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800">
                                {isSearching ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                                    </div>
                                ) : searchResults.length > 0 ? (
                                    <ul className="py-2">
                                        {searchResults.map((market) => (
                                            <li key={market.slug}>
                                                <button
                                                    onClick={() => handleMarketClick(market)}
                                                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50"
                                                >
                                                    {market.icon ? (
                                                        <img
                                                            src={market.icon}
                                                            alt=""
                                                            className="h-8 w-8 rounded-lg object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-500">
                                                            <span className="text-xs font-bold text-white">?</span>
                                                        </div>
                                                    )}
                                                    <span className="flex-1 text-sm font-medium text-slate-900 dark:text-white line-clamp-2">
                                                        {market.question}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="py-8 text-center text-sm text-slate-500">
                                        No markets found
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Filter button */}
                    <div ref={filterRef} className="relative">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={cn(
                                "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                                showFilters
                                    ? "border-violet-500 bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                            )}
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                        </button>

                        {/* Filter dropdown */}
                        {showFilters && (
                            <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                                <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Sort by
                                </p>
                                {SORT_OPTIONS.map((option) => {
                                    const Icon = option.icon;
                                    return (
                                        <button
                                            key={option.value}
                                            onClick={() => handleSortSelect(option.value)}
                                            className={cn(
                                                "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors",
                                                sortBy === option.value
                                                    ? "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                                                    : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {option.label}
                                        </button>
                                    );
                                })}
                                
                                {/* Top N Traders Slider */}
                                <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
                                    <div className="px-2 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Top Traders
                                            </p>
                                            <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                                                {localTopNTraders}
                                            </span>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="5000"
                                            step="50"
                                            value={localTopNTraders}
                                            onChange={(e) => setLocalTopNTraders(parseInt(e.target.value, 10))}
                                            onMouseUp={(e) => updateTopNTraders(parseInt(e.target.value, 10))}
                                            onTouchEnd={(e) => updateTopNTraders(parseInt(e.target.value, 10))}
                                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-violet-500 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
                                        />
                                        <div className="flex justify-between text-[10px] text-slate-400">
                                            <span>1</span>
                                            <span>5000</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Theme toggle */}
                <button
                    onClick={toggleTheme}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    aria-label="Toggle theme"
                >
                    {theme === "dark" ? (
                        <Sun className="h-4 w-4" />
                    ) : (
                        <Moon className="h-4 w-4" />
                    )}
                </button>
            </div>
        </header>
    );
}
