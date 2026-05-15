'use client';

export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-4 w-3/4 skeleton" />
        <div className="h-3 w-1/2 skeleton" />
        <div className="h-4 w-1/3 skeleton" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="h-7 w-48 skeleton mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="h-7 w-2/3 skeleton mb-3" />
      <div className="h-4 w-1/3 skeleton mb-8" />
      <div className="grid grid-cols-2 gap-2 mb-8">
        <div className="aspect-[4/3] skeleton rounded-lg" />
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
