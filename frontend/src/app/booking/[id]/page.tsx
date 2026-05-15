'use client';

import { useCallback, useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import { Booking } from '@/types';
import StripeCheckoutForm from '@/components/StripeCheckoutForm';
import { formatPrice, formatDate, calculateNights } from '@/lib/utils';
import { DetailSkeleton } from '@/components/Skeletons';
import { ErrorState } from '@/components/EmptyState';
import toast from 'react-hot-toast';

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

export default function BookingPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const loadPaymentIntent = useCallback(async (bookingId: string) => {
    if (!stripePromise) {
      setPaymentError('Stripe publishable key is not configured. Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in the frontend environment.');
      return;
    }

    setPaymentLoading(true);
    setPaymentError('');
    setClientSecret(null);

    try {
      const payment = await api.createPaymentIntent(bookingId);
      setClientSecret(payment.clientSecret);
    } catch (err: any) {
      setPaymentError(err.message || 'Failed to initialize payment');
    } finally {
      setPaymentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    const load = async () => {
      try {
        const bookings = await api.getUserBookings();
        const found = bookings.find((b: Booking) => b.id === id);
        if (found) {
          setBooking(found);
          if (found.status === 'CONFIRMED') {
            setConfirmed(true);
          } else if (found.status === 'PENDING') {
            await loadPaymentIntent(found.id);
          } else {
            setPaymentError('This booking is not available for payment.');
          }
        } else { setError('Booking not found'); }
      } catch (err: any) { setError(err.message); }
      finally { setLoading(false); }
    };
    load();
  }, [id, user, router, loadPaymentIntent]);

  const handlePaymentConfirmed = async (paymentIntentId: string) => {
    if (!booking) return;
    const updatedBooking = await api.confirmPayment(booking.id, paymentIntentId);
    setBooking(updatedBooking);
    setConfirmed(true);
    toast.success('Payment successful');
  };

  if (loading) return <DetailSkeleton />;
  if (error || !booking) return <ErrorState message={error || 'Booking not found'} />;

  const nights = calculateNights(booking.checkIn, booking.checkOut);
  const serviceFee = Math.round(booking.totalPrice * 0.1);

  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <p className="text-4xl mb-6">✓</p>
        <h1 className="text-2xl font-bold text-slate-50 mb-3">Booking confirmed</h1>
        <p className="text-sm text-slate-400 mb-8">
          Your reservation at {booking.listing.title} is confirmed.
        </p>

        <div className="card p-6 text-left mb-8">
          <div className="space-y-3 text-sm">
            <Row label="Property" value={booking.listing.title} />
            <Row label="Location" value={booking.listing.location} />
            <Row label="Check-in" value={formatDate(booking.checkIn)} />
            <Row label="Check-out" value={formatDate(booking.checkOut)} />
            <Row label="Guests" value={String(booking.guests)} />
            <div className="border-t border-slate-700 pt-3 flex justify-between font-semibold">
              <span className="text-slate-50">Total paid</span>
              <span className="text-slate-50">{formatPrice(booking.totalPrice + serviceFee)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <button onClick={() => router.push('/dashboard')} className="btn-secondary text-sm">My bookings</button>
          <button onClick={() => router.push('/')} className="btn-primary text-sm">Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-50 mb-8">Confirm and pay</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Summary */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex gap-4 mb-6">
              <img
                src={booking.listing.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200'}
                alt=""
                className="w-28 h-20 rounded object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-slate-50">{booking.listing.title}</p>
                <p className="text-sm text-slate-400">{booking.listing.location}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm border-t border-slate-700 pt-4">
              <Row label="Check-in" value={formatDate(booking.checkIn)} />
              <Row label="Check-out" value={formatDate(booking.checkOut)} />
              <Row label="Duration" value={`${nights} night${nights !== 1 ? 's' : ''}`} />
              <Row label="Guests" value={String(booking.guests)} />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-50 mb-4">Price details</h3>
            <div className="space-y-2 text-sm">
              <Row label={`${formatPrice(booking.listing.price)} × ${nights} nights`} value={formatPrice(booking.totalPrice)} />
              <Row label="Service fee" value={formatPrice(serviceFee)} />
              <div className="border-t border-slate-700 pt-3 flex justify-between font-semibold">
                <span className="text-slate-50">Total</span>
                <span className="text-slate-50">{formatPrice(booking.totalPrice + serviceFee)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold text-slate-50 mb-6">Payment</h3>
          {!stripePromise ? (
            <p className="text-sm text-amber-400 leading-relaxed">
              Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to the frontend environment to enable checkout.
            </p>
          ) : paymentLoading ? (
            <p className="text-sm text-slate-400">Loading secure checkout…</p>
          ) : paymentError ? (
            <div className="space-y-4">
              <p className="text-sm text-red-400 leading-relaxed">{paymentError}</p>
              {booking.status === 'PENDING' && (
                <button onClick={() => loadPaymentIntent(booking.id)} className="btn-secondary text-sm">
                  Retry payment setup
                </button>
              )}
            </div>
          ) : clientSecret ? (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: 'night',
                  variables: {
                    colorPrimary: '#f59e0b',
                    colorBackground: '#020617',
                    colorText: '#f8fafc',
                    colorDanger: '#ef4444',
                    borderRadius: '10px',
                  },
                },
              }}
            >
              <StripeCheckoutForm amount={booking.totalPrice + serviceFee} onConfirm={handlePaymentConfirmed} />
            </Elements>
          ) : (
            <p className="text-sm text-slate-400">Payment form unavailable.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-200">{value}</span>
    </div>
  );
}
