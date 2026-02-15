export function BookCardSkeleton() {
    return (
        <div style={{ background: 'rgba(19,32,57,0.6)', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(27,45,74,0.7)' }}>
            <div style={{ aspectRatio: '3/4' }} className="skeleton" />
            <div style={{ padding: '14px' }}>
                <div style={{ height: '16px', borderRadius: '6px', width: '75%', marginBottom: '10px' }} className="skeleton" />
                <div style={{ height: '12px', borderRadius: '6px', width: '50%', marginBottom: '10px' }} className="skeleton" />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <div style={{ height: '20px', borderRadius: '6px', width: '60px' }} className="skeleton" />
                    <div style={{ height: '12px', borderRadius: '6px', width: '80px' }} className="skeleton" />
                </div>
            </div>
        </div>
    )
}

export function BookGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            {Array.from({ length: count }).map((_, i) => (
                <BookCardSkeleton key={i} />
            ))}
        </div>
    )
}

export function PageSkeleton() {
    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
            <div style={{ height: '32px', width: '200px', borderRadius: '8px', marginBottom: '12px' }} className="skeleton" />
            <div style={{ height: '16px', width: '260px', borderRadius: '8px', marginBottom: '32px' }} className="skeleton" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} style={{ height: '130px', borderRadius: '16px' }} className="skeleton" />
                ))}
            </div>
        </div>
    )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} style={{ height: '64px', borderRadius: '12px' }} className="skeleton" />
            ))}
        </div>
    )
}
