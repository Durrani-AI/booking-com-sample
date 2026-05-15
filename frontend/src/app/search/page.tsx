'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SearchBar from '@/components/SearchBar';
import ListingCard from '@/components/ListingCard';
import { ListingCardSkeleton } from '@/components/Skeletons';
import EmptyState from '@/components/EmptyState';
import { ErrorState } from '@/components/EmptyState';
import { Listing, PaginatedResponse } from '@/types';
import { getCategoryLabel } from '@/lib/utils';
import api from '@/lib/api';

function SearchContent() {
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  const categories = ['APARTMENT', 'HOUSE', 'VILLA', 'CABIN', 'STUDIO', 'HOTEL', 'RESORT', 'HOSTEL'];

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = { page: page.toString(), limit: '12' };
      const loc = searchParams.get('location');
      const ci = searchParams.get('checkIn');
      const co = searchParams.get('checkOut');
      const g = searchParams.get('guests');
      if (loc) params.location = loc;
      if (ci) params.checkIn = ci;
      if (co) params.checkOut = co;
      if (g) params.guests = g;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (minRating) params.minRating = minRating;
      if (category) params.category = category;

      const data: PaginatedResponse<Listing> = await api.getListings(params);
      setListings(data.listings);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.pages);
    } catch (err: any) {
      setError(err.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  }, [searchParams, page, minPrice, maxPrice, minRating, category]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const clearFilters = () => {
    setMinPrice(''); setMaxPrice(''); setMinRating(''); setCategory(''); setPage(1);
  };

  const hasFilters = minPrice || maxPrice || minRating || category;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-8">
        <SearchBar compact />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters */}
        <aside className={`lg:w-60 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="card p-5 sticky top-20 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-50">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
                  Clear
                </button>
              )}
            </div>

            <div>
              <p className="label">Price per night (£)</p>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} className="input w-full !py-2 text-sm" />
                <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} className="input w-full !py-2 text-sm" />
              </div>
            </div>

            <div>
              <p className="label">Min rating</p>
              <div className="flex gap-1.5">
                {[0, 3, 3.5, 4, 4.5].map((r) => (
                  <button
                    key={r}
                    onClick={() => { setMinRating(r === 0 ? '' : r.toString()); setPage(1); }}
                    className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                      (r === 0 && !minRating) || minRating === r.toString()
                        ? 'bg-amber-500 text-slate-900'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {r === 0 ? 'Any' : `${r}+`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label">Category</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => { setCategory(''); setPage(1); }}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                    !category ? 'bg-amber-500 text-slate-900' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setCategory(category === cat ? '' : cat); setPage(1); }}
                    className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                      category === cat ? 'bg-amber-500 text-slate-900' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {getCategoryLabel(cat)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <h1 className="text-xl font-semibold text-slate-50">
                {searchParams.get('location') ? `Stays in ${searchParams.get('location')}` : 'All listings'}
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                {loading ? 'Searching…' : `${total} result${total !== 1 ? 's' : ''}`}
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-secondary !py-2 !px-3 text-xs"
            >
              Filters
            </button>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={fetchListings} />
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              title="No listings found"
              description="Try adjusting your filters or search for a different location."
              action={{ label: 'Clear filters', onClick: clearFilters }}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary !py-2 !px-4 text-sm disabled:opacity-30">
                    Previous
                  </button>
                  <span className="text-sm text-slate-400">
                    {page} / {totalPages}
                  </span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary !py-2 !px-4 text-sm disabled:opacity-30">
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)}
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
