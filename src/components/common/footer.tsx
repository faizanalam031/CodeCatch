export function AppFooter() {
    return (
        <footer className="border-t border-border/40 py-6 md:py-8">
            <div className="container flex items-center justify-center">
                <p className="text-center text-sm text-foreground/60">
                    &copy; {new Date().getFullYear()} CodeRefine AI. Built with passion and AI.
                </p>
            </div>
        </footer>
    );
}
