'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Listing, Review } from '@/types';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { formatPrice, formatDate, calculateNights, getAmenityIcon, getCategoryLabel } from '@/lib/utils';
import { DetailSkeleton } from '@/components/Skeletons';
import { ErrorState } from '@/components/EmptyState';
import toast from 'react-hot-toast';

export default function ListingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getListing(id as string);
        setListing(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load listing');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const totalPrice = listing ? nights * listing.price : 0;
  const serviceFee = Math.round(totalPrice * 0.1);

  const handleBook = async () => {
    if (!user) { toast.error('Sign in to book'); router.push('/auth/login'); return; }
    if (!checkIn || !checkOut) { toast.error('Select dates'); return; }
    if (nights <= 0) { toast.error('Check-out must be after check-in'); return; }

    setBooking(true);
    try {
      const res = await api.createBooking({ listingId: id as string, checkIn, checkOut, guests });
      toast.success('Booking created');
      router.push(`/booking/${res.id}`);
    } catch (err: any) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <DetailSkeleton />;
  if (error || !listing) return <ErrorState message={error || 'Listing not found'} onRetry={() => router.back()} />;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Back */}
      <button onClick={() => router.back()} className="text-sm text-slate-400 hover:text-slate-200 transition-colors mb-6">
        ← Back
      </button>

      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
          {getCategoryLabel(listing.category)}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-50 mb-2">{listing.title}</h1>
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span>{listing.location}</span>
          {listing.rating > 0 && (
            <span className="flex items-center gap-1">
              <span className="text-amber-500">★</span> {listing.rating.toFixed(1)} · {listing.reviewCount} reviews
            </span>
          )}
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-10 rounded-lg overflow-hidden">
        <div className="md:col-span-2 md:row-span-2">
          <img
            src={listing.images[selectedImage] || listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover min-h-[280px] cursor-pointer"
            onClick={() => setSelectedImage(0)}
          />
        </div>
        {listing.images.slice(1, 5).map((img, i) => (
          <div key={i} className="hidden md:block">
            <img
              src={img}
              alt=""
              className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setSelectedImage(i + 1)}
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Content */}
        <div className="lg:col-span-2 space-y-10">
          {/* Host */}
          <div className="flex items-center gap-4 pb-8 border-b border-slate-800">
            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-sm font-medium text-slate-200">
              {(listing.host.name || 'H')[0].toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-50">Hosted by {listing.host.name || 'Host'}</p>
              {listing.host.createdAt && (
                <p className="text-xs text-slate-400">Member since {formatDate(listing.host.createdAt)}</p>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex gap-8 text-sm text-slate-400 pb-8 border-b border-slate-800">
            <span>{listing.bedrooms} bedroom{listing.bedrooms !== 1 ? 's' : ''}</span>
            <span>{listing.bathrooms} bathroom{listing.bathrooms !== 1 ? 's' : ''}</span>
            <span>Up to {listing.maxGuests} guests</span>
          </div>

          {/* Description */}
          <div className="pb-8 border-b border-slate-800">
            <h2 className="text-base font-semibold text-slate-50 mb-4">About this place</h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
          </div>

          {/* Amenities */}
          <div className="pb-8 border-b border-slate-800">
            <h2 className="text-base font-semibold text-slate-50 mb-4">Amenities</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {listing.amenities.map((a) => (
                <div key={a} className="flex items-center gap-3 text-sm text-slate-300">
                  <span className="text-base">{getAmenityIcon(a)}</span>
                  {a}
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-base font-semibold text-slate-50 mb-4">
              Reviews {listing.reviews && listing.reviews.length > 0 && `(${listing.reviews.length})`}
            </h2>

            {listing.rating > 0 && (
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl font-bold text-slate-50">{listing.rating.toFixed(1)}</span>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500 text-sm">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i}>{i < Math.round(listing.rating) ? '★' : '☆'}</span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{listing.reviewCount} reviews</p>
                </div>
              </div>
            )}

            {listing.reviews && listing.reviews.length > 0 ? (
              <div className="space-y-4">
                {listing.reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No reviews yet.</p>
            )}
          </div>
        </div>

        {/* Booking widget */}
        <div>
          <div className="card p-6 sticky top-20">
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-2xl font-bold text-slate-50">{formatPrice(listing.price)}</span>
              <span className="text-sm text-slate-400">/ night</span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Check in</label>
                  <input
                    type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input w-full text-sm"
                  />
                </div>
                <div>
                  <label className="label">Check out</label>
                  <input
                    type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().split('T')[0]}
                    className="input w-full text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="label">Guests</label>
                <select value={guests} onChange={(e) => setGuests(parseInt(e.target.value))} className="input w-full text-sm">
                  {Array.from({ length: listing.maxGuests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} guest{n !== 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
            </div>

            {nights > 0 && (
              <div className="space-y-2 mb-4 pb-4 border-b border-slate-700 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">{formatPrice(listing.price)} × {nights} night{nights !== 1 ? 's' : ''}</span>
                  <span className="text-slate-200">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Service fee</span>
                  <span className="text-slate-200">{formatPrice(serviceFee)}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-slate-700">
                  <span className="text-slate-50">Total</span>
                  <span className="text-slate-50">{formatPrice(totalPrice + serviceFee)}</span>
                </div>
              </div>
            )}

            <button
              onClick={handleBook}
              disabled={booking || nights <= 0}
              className="btn-primary w-full"
            >
              {booking ? 'Booking…' : nights > 0 ? 'Book now' : 'Select dates'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="pb-4 border-b border-slate-800 last:border-0">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-medium text-slate-200">
          {(review.user.name || 'U')[0].toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-200">{review.user.name || 'Anonymous'}</p>
          <p className="text-xs text-slate-500">{formatDate(review.createdAt)}</p>
        </div>
        <div className="ml-auto flex items-center gap-0.5 text-amber-500 text-xs">
          {Array.from({ length: review.rating }, (_, i) => <span key={i}>★</span>)}
        </div>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed">{review.comment}</p>
    </div>
  );
}
