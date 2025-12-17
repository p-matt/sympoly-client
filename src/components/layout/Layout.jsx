import { Header } from "./Header";
import { Footer } from "./Footer";

export function Layout({ children, sortBy, onSortChange, onMarketSelect }) {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
            <Header
                sortBy={sortBy}
                onSortChange={onSortChange}
                onMarketSelect={onMarketSelect}
            />
            <main className="flex-1 pb-20">
                <div className="mx-auto max-w-[1536px] px-4 py-8">
                    {children}
                </div>
            </main>
            <Footer />
        </div>
    );
}
