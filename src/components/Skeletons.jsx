// Placeholder blocks shown while the sheet data is on its way, so layouts never jump.

export function CardSkeleton({ className = "" }) {
    return (
        <div className={`overflow-hidden rounded-xl border border-ink/10 bg-white ${className}`} aria-hidden="true">
            <div className="img-shimmer aspect-[16/10]" />
            <div className="space-y-3 p-4">
                <div className="h-3 w-1/3 rounded bg-ink/10" />
                <div className="h-5 w-3/4 rounded bg-ink/10" />
                <div className="h-3 w-1/2 rounded bg-ink/10" />
            </div>
        </div>
    );
}

export function CardGridSkeleton({ count = 6, className = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" }) {
    return (
        <div className={className} role="status" aria-label="Loading">
            {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
    );
}

export function TileSkeleton({ className = "", h = "h-[260px]" }) {
    return <div className={`img-shimmer rounded-xl ${h} ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
    return (
        <div className="bg-canvas" role="status" aria-label="Loading page">
            <div className="img-shimmer h-[46vh] min-h-[320px] w-full" />
            <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
                <div className="h-4 w-40 rounded bg-ink/10" />
                <div className="mt-4 h-8 w-2/3 max-w-xl rounded bg-ink/10" />
                <div className="mt-8"><CardGridSkeleton count={4} /></div>
            </div>
        </div>
    );
}
