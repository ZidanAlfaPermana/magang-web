interface KartuSkeletonProps {
    jumlah?: number;
}

export function KartuSkeleton({ jumlah = 3 }: KartuSkeletonProps) {
    return (
        <ul aria-hidden="true" className="space-y-3">
            {Array.from({ length: jumlah }, (_, i) => (
                <li key={i} className="rounded-lg border bg-white p-4">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
                    <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
                </li>
            ))}
        </ul>
    );
}