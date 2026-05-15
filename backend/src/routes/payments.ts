import 'dotenv/config';
import { Router, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16' as any,
    })
  : null;

const getServiceFee = (subtotal: number) => Math.round(subtotal * 0.1);
const getTotalCharge = (subtotal: number) => subtotal + getServiceFee(subtotal);

const getStripeClient = (res: Response) => {
  if (!stripe) {
    res.status(503).json({ error: 'Stripe is not configured' });
    return null;
  }

  return stripe;
};

const markBookingDatesAsBooked = async (booking: {
  checkIn: Date;
  checkOut: Date;
  listingId: string;
}) => {
  const dates: Date[] = [];
  const current = new Date(booking.checkIn);

  while (current < booking.checkOut) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  await Promise.all(
    dates.map((date) =>
      prisma.availability.upsert({
        where: {
          listingId_date: {
            listingId: booking.listingId,
            date,
          },
        },
        update: { status: 'BOOKED' },
        create: {
          listingId: booking.listingId,
          date,
          status: 'BOOKED',
        },
      })
    )
  );
};

// Create payment intent
router.post('/create-intent', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const stripeClient = getStripeClient(res);
    if (!stripeClient) return;

    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: true },
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.userId !== req.userId) return res.status(403).json({ error: 'Not authorized' });
    if (booking.status === 'CONFIRMED') {
      return res.status(400).json({ error: 'Booking is already paid' });
    }

    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: Math.round(getTotalCharge(booking.totalPrice) * 100),
      currency: 'gbp',
      metadata: {
        bookingId: booking.id,
        userId: req.userId!,
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error('Payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// Confirm payment
router.post('/confirm', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const stripeClient = getStripeClient(res);
    if (!stripeClient) return;

    const { bookingId, paymentIntentId } = req.body;

    if (!bookingId || !paymentIntentId) {
      return res.status(400).json({ error: 'Booking ID and payment intent ID are required' });
    }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.userId !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    if (booking.status === 'CONFIRMED') {
      const existing = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          listing: { select: { title: true, location: true, images: true } },
        },
      });

      return res.json(existing);
    }

    const paymentIntent = await stripeClient.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(409).json({ error: 'Payment has not completed yet' });
    }

    if (paymentIntent.metadata.bookingId !== bookingId || paymentIntent.metadata.userId !== req.userId) {
      return res.status(403).json({ error: 'Payment does not match this booking' });
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CONFIRMED',
        paymentId: paymentIntentId,
      },
      include: {
        listing: { select: { title: true, location: true, images: true } },
      },
    });

    await markBookingDatesAsBooked(booking);

    res.json(updated);
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

export default router;
