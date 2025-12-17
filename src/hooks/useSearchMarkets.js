import { useState, useEffect, useRef } from "react";
import { searchMarkets } from "../lib/api";

export function useSearchMarkets(query, debounceMs = 300) {
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const timeoutRef = useRef(null);

    useEffect(() => {
        // Clear previous timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Reset if query is empty
        if (!query || query.length < 1) {
            setResults([]);
            setIsLoading(false);
            setError(null);
            return;
        }

        setIsLoading(true);

        // Debounce the search
        timeoutRef.current = setTimeout(async () => {
            try {
                const data = await searchMarkets(query);
                setResults(data.items || []);
                setError(null);
            } catch (err) {
                setError(err.message);
                setResults([]);
            } finally {
                setIsLoading(false);
            }
        }, debounceMs);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [query, debounceMs]);

    return {
        results,
        isLoading,
        error,
    };
}
