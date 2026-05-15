import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create review
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true },
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.userId !== req.userId) return res.status(403).json({ error: 'Not authorized' });
    if (booking.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Can only review completed bookings' });
    }
    if (booking.review) {
      return res.status(400).json({ error: 'Already reviewed' });
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment,
        userId: req.userId!,
        listingId: booking.listingId,
        bookingId,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    // Update listing rating
    const allReviews = await prisma.review.findMany({
      where: { listingId: booking.listingId },
    });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await prisma.listing.update({
      where: { id: booking.listingId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      },
    });

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// Get reviews for a listing
router.get('/listing/:listingId', async (req: any, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { listingId: req.params.listingId },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;
