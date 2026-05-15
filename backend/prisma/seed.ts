import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  // Clean existing data
  await prisma.availability.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const password = await bcrypt.hash('password123', 12);

  const host = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      password,
      role: 'HOST',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
  });

  const guest = await prisma.user.create({
    data: {
      name: 'James Wilson',
      email: 'james@example.com',
      password,
      role: 'USER',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
  });

  const host2 = await prisma.user.create({
    data: {
      name: 'Elena Martinez',
      email: 'elena@example.com',
      password,
      role: 'HOST',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
  });

  // Create listings
  const listings = await Promise.all([
    prisma.listing.create({
      data: {
        title: 'Luxury Penthouse with City Views',
        description: 'Experience breathtaking panoramic city views from this stunning penthouse apartment. Features floor-to-ceiling windows, a gourmet kitchen with marble countertops, two spacious bedrooms, and a private terrace perfect for sunset drinks. Located in the heart of the financial district with easy access to restaurants, bars, and cultural attractions.',
        price: 250,
        location: 'London, United Kingdom',
        category: 'APARTMENT',
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
          'https://images.unsplash.com/photo-1571508601891-ca5e7a713859?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning', 'TV', 'Washer', 'Elevator', 'Gym'],
        maxGuests: 4,
        bedrooms: 2,
        bathrooms: 2,
        rating: 4.8,
        reviewCount: 24,
        featured: true,
        hostId: host.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Cosy Cottage in the Cotswolds',
        description: 'Escape to this charming stone cottage nestled in the rolling hills of the Cotswolds. This beautifully restored 18th-century property features exposed beams, a wood-burning fireplace, and a private garden with stunning countryside views. Perfect for a romantic getaway or a peaceful retreat.',
        price: 180,
        location: 'Cotswolds, United Kingdom',
        category: 'CABIN',
        images: [
          'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Fireplace', 'Garden', 'Parking', 'Pet Friendly', 'BBQ'],
        maxGuests: 2,
        bedrooms: 1,
        bathrooms: 1,
        rating: 4.9,
        reviewCount: 18,
        featured: true,
        hostId: host.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Modern Studio in Manchester',
        description: 'Sleek and stylish studio apartment in the vibrant Northern Quarter. Recently renovated with designer furniture, a fully equipped kitchen, and high-speed WiFi. Walking distance to cafes, galleries, and live music venues. Perfect for business travelers and urban explorers.',
        price: 95,
        location: 'Manchester, United Kingdom',
        category: 'STUDIO',
        images: [
          'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800',
          'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800',
          'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Air Conditioning', 'TV', 'Washer', 'Workspace'],
        maxGuests: 2,
        bedrooms: 1,
        bathrooms: 1,
        rating: 4.5,
        reviewCount: 32,
        hostId: host2.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Seaside Villa with Pool',
        description: 'Indulge in the ultimate seaside holiday at this spectacular villa with a private infinity pool overlooking the ocean. Five bedrooms, a chef-quality kitchen, outdoor dining area, and direct beach access. Ideal for family holidays and celebrations.',
        price: 450,
        location: 'Cornwall, United Kingdom',
        category: 'VILLA',
        images: [
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
          'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Pool', 'Beach Access', 'Parking', 'Air Conditioning', 'BBQ', 'Garden', 'Gym'],
        maxGuests: 10,
        bedrooms: 5,
        bathrooms: 4,
        rating: 4.7,
        reviewCount: 12,
        featured: true,
        hostId: host2.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Historic Townhouse in Edinburgh',
        description: 'Stay in a beautifully preserved Georgian townhouse in Edinburgh\'s prestigious New Town. High ceilings, period features, and modern comforts combine for an unforgettable stay. Just minutes from Princes Street, the Royal Mile, and Edinburgh Castle.',
        price: 200,
        location: 'Edinburgh, United Kingdom',
        category: 'HOUSE',
        images: [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
          'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Fireplace', 'Parking', 'TV', 'Washer', 'Workspace'],
        maxGuests: 6,
        bedrooms: 3,
        bathrooms: 2,
        rating: 4.6,
        reviewCount: 28,
        hostId: host.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Boutique Hotel Room in Bath',
        description: 'Elegant boutique hotel room in the heart of Bath, just steps from the Roman Baths and Royal Crescent. Enjoy afternoon tea in the hotel lounge, relax in the spa, or explore this UNESCO World Heritage city on foot.',
        price: 150,
        location: 'Bath, United Kingdom',
        category: 'HOTEL',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
          'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
          'https://images.unsplash.com/photo-1590490360182-c33d955b4ba0?w=800',
        ],
        amenities: ['WiFi', 'Room Service', 'Spa', 'Gym', 'Air Conditioning', 'TV', 'Breakfast'],
        maxGuests: 2,
        bedrooms: 1,
        bathrooms: 1,
        rating: 4.4,
        reviewCount: 45,
        hostId: host2.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Lakeside Retreat in Lake District',
        description: 'Wake up to stunning lake views from this contemporary retreat. Floor-to-ceiling windows frame the mountains, while the hot tub on the deck lets you soak under the stars. Modern, luxurious, and utterly peaceful.',
        price: 320,
        location: 'Lake District, United Kingdom',
        category: 'CABIN',
        images: [
          'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800',
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Hot Tub', 'Fireplace', 'Parking', 'Garden', 'Lake Access', 'Pet Friendly'],
        maxGuests: 4,
        bedrooms: 2,
        bathrooms: 2,
        rating: 4.9,
        reviewCount: 8,
        featured: true,
        hostId: host.id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Trendy Loft in Shoreditch',
        description: 'Industrial-chic loft conversion in the heart of Shoreditch. Exposed brick walls, polished concrete floors, and curated artwork create a unique atmosphere. Surrounded by the best street food, vintage shops, and nightlife London has to offer.',
        price: 175,
        location: 'London, United Kingdom',
        category: 'APARTMENT',
        images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
          'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800',
        ],
        amenities: ['WiFi', 'Kitchen', 'Air Conditioning', 'TV', 'Washer', 'Workspace', 'Elevator'],
        maxGuests: 3,
        bedrooms: 1,
        bathrooms: 1,
        rating: 4.3,
        reviewCount: 56,
        hostId: host2.id,
      },
    }),
  ]);

  // Create some reviews
  const completedBooking = await prisma.booking.create({
    data: {
      checkIn: new Date('2025-12-01'),
      checkOut: new Date('2025-12-05'),
      guests: 2,
      totalPrice: 1000,
      status: 'COMPLETED',
      userId: guest.id,
      listingId: listings[0].id,
    },
  });

  await prisma.review.create({
    data: {
      rating: 5,
      comment: 'Absolutely stunning penthouse! The views were even better than the photos. Sarah was an incredible host — very responsive and thoughtful with her recommendations. Will definitely be coming back!',
      userId: guest.id,
      listingId: listings[0].id,
      bookingId: completedBooking.id,
    },
  });

  console.log('Seed data created successfully!');
  console.log(`Created ${listings.length} listings`);
  console.log('Test accounts:');
  console.log('  Host: sarah@example.com / password123');
  console.log('  Guest: james@example.com / password123');
  console.log('  Host: elena@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
