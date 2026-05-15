'use client';

import { FormEvent, useState } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils';

interface StripeCheckoutFormProps {
  amount: number;
  onConfirm: (paymentIntentId: string) => Promise<void>;
}

export default function StripeCheckoutForm({ amount, onConfirm }: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    const result = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (result.error) {
      toast.error(result.error.message || 'Payment failed');
      setProcessing(false);
      return;
    }

    if (!result.paymentIntent?.id) {
      toast.error('Payment confirmation was incomplete');
      setProcessing(false);
      return;
    }

    try {
      await onConfirm(result.paymentIntent.id);
    } catch (error: any) {
      toast.error(error.message || 'Failed to confirm payment');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
        <PaymentElement />
      </div>

      <p className="text-xs text-slate-500">
        Stripe test mode. Use card 4242 4242 4242 4242 with any future expiry date and CVC.
      </p>

      <button type="submit" disabled={!stripe || !elements || processing} className="btn-primary w-full disabled:opacity-50">
        {processing ? 'Processing…' : `Pay ${formatPrice(amount)}`}
      </button>
    </form>
  );
}