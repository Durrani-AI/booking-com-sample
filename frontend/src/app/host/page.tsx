'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { Listing } from '@/types';
import { formatPrice, getCategoryLabel } from '@/lib/utils';
import { PageSkeleton } from '@/components/Skeletons';
import EmptyState from '@/components/EmptyState';
import toast from 'react-hot-toast';

export default function HostDashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (user) loadListings();
  }, [user, authLoading, router]);

  const loadListings = async () => {
    try { setListings(await api.getHostListings()); }
    catch { toast.error('Failed to load listings'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await api.deleteListing(id);
      toast.success('Deleted');
      setListings(prev => prev.filter(l => l.id !== id));
    } catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  if (authLoading || loading) return <PageSkeleton />;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="text-xl font-semibold text-slate-50">Host dashboard</h1>
        <Link href="/host/create" className="btn-primary text-sm">
          New listing
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Listings', value: listings.length },
          { label: 'Reviews', value: listings.reduce((s, l) => s + (l._count?.reviews || 0), 0) },
          { label: 'Bookings', value: listings.reduce((s, l) => s + (l._count?.bookings || 0), 0) },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs text-slate-400 mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-slate-50">{s.value}</p>
          </div>
        ))}
      </div>

      {listings.length === 0 ? (
        <EmptyState
          title="No listings"
          description="Create your first listing to start hosting."
          action={{ label: 'Create listing', onClick: () => router.push('/host/create') }}
        />
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <div key={l.id} className="card p-5 flex flex-col md:flex-row gap-4">
              <img
                src={l.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200'}
                alt="" className="w-full md:w-36 h-24 rounded object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-50">{l.title}</p>
                    <p className="text-sm text-slate-400 mt-0.5">{l.location}</p>
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-700 px-2 py-1 rounded">
                    {getCategoryLabel(l.category)}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">{formatPrice(l.price)}/night</span>
                  {l.rating > 0 && <span>★ {l.rating.toFixed(1)}</span>}
                  <span>{l._count?.bookings || 0} bookings</span>
                </div>
                <div className="flex gap-2 mt-3">
                  <Link href={`/listing/${l.id}`} className="btn-secondary text-xs !py-1.5 !px-3">View</Link>
                  <button onClick={() => handleDelete(l.id)} className="text-xs text-slate-500 hover:text-red-400 transition-colors px-3 py-1.5">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
