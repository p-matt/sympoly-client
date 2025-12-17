export function Footer() {
    return (
        <footer className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mx-auto max-w-[1536px] px-4 py-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <span>Built with</span>
                        <span className="text-red-500">♥</span>
                        <span>for the prediction market community</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                        <a
                            href="https://polymarket.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-500 transition-colors hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400"
                        >
                            Polymarket
                        </a>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span className="text-slate-500 dark:text-slate-400">
                            Data from top traders
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
