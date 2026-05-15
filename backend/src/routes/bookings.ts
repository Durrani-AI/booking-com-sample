import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create booking
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listingId, checkIn, checkOut, guests } = req.body;

    if (!listingId || !checkIn || !checkOut || !guests) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    if (listing.hostId === req.userId) {
      return res.status(400).json({ error: 'Cannot book your own listing' });
    }

    if (guests > listing.maxGuests) {
      return res.status(400).json({ error: `Maximum ${listing.maxGuests} guests allowed` });
    }

    // Check for overlapping bookings
    const overlap = await prisma.booking.findFirst({
      where: {
        listingId,
        status: { in: ['CONFIRMED', 'PENDING'] },
        checkIn: { lt: new Date(checkOut) },
        checkOut: { gt: new Date(checkIn) },
      },
    });

    if (overlap) {
      return res.status(409).json({ error: 'Dates already booked' });
    }

    // Check blocked availability
    const blocked = await prisma.availability.findFirst({
      where: {
        listingId,
        status: 'BLOCKED',
        date: {
          gte: new Date(checkIn),
          lt: new Date(checkOut),
        },
      },
    });

    if (blocked) {
      return res.status(409).json({ error: 'Some dates are unavailable' });
    }

    // Calculate total price
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * listing.price;

    const booking = await prisma.booking.create({
      data: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests,
        totalPrice,
        userId: req.userId!,
        listingId,
      },
      include: {
        listing: {
          select: { title: true, location: true, images: true, price: true },
        },
      },
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get user bookings
router.get('/user', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const where: any = { userId: req.userId };
    if (status) where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        listing: {
          select: { id: true, title: true, location: true, images: true, price: true },
        },
        review: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get host bookings (bookings for your listings)
router.get('/host', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        listing: { hostId: req.userId },
      },
      include: {
        listing: { select: { id: true, title: true, images: true } },
        user: { select: { id: true, name: true, email: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get host bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Update booking status
router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const bookingId = req.params.id as string;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: true },
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Only host or the booking user can update
    const isHost = booking.listing.hostId === req.userId;
    const isUser = booking.userId === req.userId;
    if (!isHost && !isUser) return res.status(403).json({ error: 'Not authorized' });

    const { status } = req.body;
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

export default router;
