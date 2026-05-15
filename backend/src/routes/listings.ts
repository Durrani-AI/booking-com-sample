import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all listings with search and filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      location,
      minPrice,
      maxPrice,
      minRating,
      category,
      guests,
      checkIn,
      checkOut,
      page = '1',
      limit = '12',
    } = req.query;

    const where: any = {};

    if (location) {
      where.location = { contains: location as string, mode: 'insensitive' };
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }
    if (minRating) {
      where.rating = { gte: parseFloat(minRating as string) };
    }
    if (category) {
      where.category = category as string;
    }
    if (guests) {
      where.maxGuests = { gte: parseInt(guests as string) };
    }

    // Exclude listings with bookings overlapping the requested dates
    if (checkIn && checkOut) {
      where.NOT = {
        bookings: {
          some: {
            status: { in: ['CONFIRMED', 'PENDING'] },
            checkIn: { lt: new Date(checkOut as string) },
            checkOut: { gt: new Date(checkIn as string) },
          },
        },
      };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          host: { select: { id: true, name: true, image: true } },
          _count: { select: { reviews: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.listing.count({ where }),
    ]);

    res.json({
      listings,
      pagination: {
        total,
        pages: Math.ceil(total / take),
        page: parseInt(page as string),
        limit: take,
      },
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get single listing
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const listingId = req.params.id as string;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: {
        host: { select: { id: true, name: true, image: true, createdAt: true } },
        reviews: {
          include: {
            user: { select: { id: true, name: true, image: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        availabilities: true,
        _count: { select: { reviews: true, bookings: true } },
      },
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json(listing);
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Create listing (authenticated host)
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const {
      title, description, price, location, category,
      images, amenities, maxGuests, bedrooms, bathrooms,
    } = req.body;

    if (!title || !description || !price || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Update user role to HOST if not already
    await prisma.user.update({
      where: { id: req.userId },
      data: { role: 'HOST' },
    });

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        location,
        category: category || 'APARTMENT',
        images: images || [],
        amenities: amenities || [],
        maxGuests: maxGuests || 2,
        bedrooms: bedrooms || 1,
        bathrooms: bathrooms || 1,
        hostId: req.userId!,
      },
      include: {
        host: { select: { id: true, name: true, image: true } },
      },
    });

    res.status(201).json(listing);
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Update listing
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const listingId = req.params.id as string;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.hostId !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    const updated = await prisma.listing.update({
      where: { id: listingId },
      data: req.body,
    });

    res.json(updated);
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// Delete listing
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const listingId = req.params.id as string;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.hostId !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    await prisma.listing.delete({ where: { id: listingId } });
    res.json({ message: 'Listing deleted' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

// Set availability for a listing
router.post('/:id/availability', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const listingId = req.params.id as string;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.hostId !== req.userId) return res.status(403).json({ error: 'Not authorized' });

    const { dates, status } = req.body;

    if (!dates || !Array.isArray(dates)) {
      return res.status(400).json({ error: 'Dates array is required' });
    }

    // Upsert availability for each date
    const operations = dates.map((date: string) =>
      prisma.availability.upsert({
        where: {
          listingId_date: {
            listingId,
            date: new Date(date),
          },
        },
        update: { status: status || 'BLOCKED' },
        create: {
          listingId,
          date: new Date(date),
          status: status || 'BLOCKED',
        },
      })
    );

    await Promise.all(operations);
    res.json({ message: 'Availability updated' });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

// Get host listings
router.get('/host/mine', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const listings = await prisma.listing.findMany({
      where: { hostId: req.userId },
      include: {
        _count: { select: { bookings: true, reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(listings);
  } catch (error) {
    console.error('Get host listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

export default router;
