'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { Booking } from '@/types';
import { formatPrice, formatDate, calculateNights } from '@/lib/utils';
import { PageSkeleton } from '@/components/Skeletons';
import EmptyState from '@/components/EmptyState';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/auth/login'); return; }
    if (user) loadBookings();
  }, [user, authLoading, router]);

  const loadBookings = async () => {
    try { setBookings(await api.getUserBookings()); }
    catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  const upcoming = bookings.filter(b => ['PENDING', 'CONFIRMED'].includes(b.status) && new Date(b.checkIn) >= new Date());
  const past = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'CANCELLED' || new Date(b.checkOut) < new Date());
  const current = tab === 'upcoming' ? upcoming : past;

  const handleReview = async () => {
    if (!reviewBookingId || !reviewComment.trim()) return;
    setSubmitting(true);
    try {
      await api.createReview({ bookingId: reviewBookingId, rating: reviewRating, comment: reviewComment });
      toast.success('Review submitted');
      setReviewBookingId(null); setReviewComment(''); setReviewRating(5);
      loadBookings();
    } catch (err: any) { toast.error(err.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id: string) => {
    try { await api.updateBookingStatus(id, 'CANCELLED'); toast.success('Cancelled'); loadBookings(); }
    catch (err: any) { toast.error(err.message || 'Failed'); }
  };

  if (authLoading || loading) return <PageSkeleton />;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="text-xl font-semibold text-slate-50">My bookings</h1>
        <Link href="/host" className="text-sm text-slate-400 hover:text-slate-200 transition-colors">
          Host dashboard →
        </Link>
      </div>

      <div className="flex gap-1 mb-8">
        {(['upcoming', 'past'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
          </button>
        ))}
      </div>

      {current.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming bookings' : 'No past bookings'}
          description={tab === 'upcoming' ? 'Browse listings and book your next trip.' : 'Completed bookings appear here.'}
          action={tab === 'upcoming' ? { label: 'Explore', onClick: () => router.push('/search') } : undefined}
        />
      ) : (
        <div className="space-y-3">
          {current.map((b) => {
            const nights = calculateNights(b.checkIn, b.checkOut);
            return (
              <div key={b.id} className="card p-5 flex flex-col md:flex-row gap-4">
                <Link href={`/listing/${b.listingId}`} className="flex-shrink-0">
                  <img
                    src={b.listing.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200'}
                    alt="" className="w-full md:w-32 h-24 rounded object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/listing/${b.listingId}`} className="text-sm font-semibold text-slate-50 hover:text-amber-500 transition-colors">
                      {b.listing.title}
                    </Link>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      b.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-400' :
                      b.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' :
                      b.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400' :
                      'bg-slate-700 text-slate-300'
                    }`}>
                      {b.status.toLowerCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{b.listing.location}</p>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                    <span>{formatDate(b.checkIn)} → {formatDate(b.checkOut)}</span>
                    <span>{nights} night{nights !== 1 ? 's' : ''}</span>
                    <span className="font-medium text-slate-200">{formatPrice(b.totalPrice)}</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    {b.status === 'PENDING' && (
                      <>
                        <Link href={`/booking/${b.id}`} className="btn-primary text-xs !py-1.5 !px-3">Pay</Link>
                        <button onClick={() => handleCancel(b.id)} className="btn-secondary text-xs !py-1.5 !px-3">Cancel</button>
                      </>
                    )}
                    {b.status === 'CONFIRMED' && new Date(b.checkIn) > new Date() && (
                      <button onClick={() => handleCancel(b.id)} className="btn-secondary text-xs !py-1.5 !px-3">Cancel</button>
                    )}
                    {(b.status === 'COMPLETED' || (b.status === 'CONFIRMED' && new Date(b.checkOut) < new Date())) && !b.review && (
                      <button onClick={() => setReviewBookingId(b.id)} className="btn-secondary text-xs !py-1.5 !px-3">Review</button>
                    )}
                    {b.review && <span className="text-xs text-slate-500">Reviewed</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review modal */}
      {reviewBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4">
          <div className="card p-6 w-full max-w-md">
            <h2 className="text-base font-semibold text-slate-50 mb-4">Write a review</h2>
            <div className="mb-4">
              <label className="label">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} onClick={() => setReviewRating(r)} className={`text-xl transition-colors ${r <= reviewRating ? 'text-amber-500' : 'text-slate-600'}`}>
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <label className="label">Comment</label>
              <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows={4} className="input w-full resize-none" placeholder="How was your stay?" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReviewBookingId(null)} className="btn-secondary flex-1 text-sm">Cancel</button>
              <button onClick={handleReview} disabled={submitting || !reviewComment.trim()} className="btn-primary flex-1 text-sm">
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
