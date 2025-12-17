const API_URL = import.meta.env.VITE_API_URL;

/**
 * Fetch market stats with pagination and filtering
 */
export async function fetchMarketStats({
    page = 1,
    pageSize = 50,
    sortBy = "count_traders",
    sortAsc = false,
    slug = null,
    topNTraders = 5000,
} = {}) {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
        sort_by: sortBy,
        sort_asc: sortAsc.toString(),
        top_n_traders: topNTraders.toString(),
    });

    if (slug) {
        params.append("slug", slug);
    }

    const response = await fetch(`${API_URL}/api/stats?${params}`);

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}

/**
 * Search active markets by query
 */
export async function searchMarkets(query) {
    if (!query || query.length < 1) {
        return { items: [] };
    }

    const params = new URLSearchParams({ q: query });
    const response = await fetch(`${API_URL}/api/markets/search?${params}`);

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}

/**
 * Fetch top traders positions for a specific market
 */
export async function fetchMarketPositions({ slug, page = 1, pageSize = 50, topNTraders = 500 }) {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
        top_n_traders: topNTraders.toString(),
    });

    const response = await fetch(`${API_URL}/api/positions/${slug}?${params}`);

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}
