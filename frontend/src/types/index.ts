// Types for the booking platform

export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: 'USER' | 'HOST' | 'ADMIN';
  createdAt?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  category: Category;
  images: string[];
  amenities: string[];
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  hostId: string;
  host: Pick<User, 'id' | 'name' | 'image'> & { createdAt?: string };
  reviews?: Review[];
  availabilities?: Availability[];
  _count?: {
    reviews: number;
    bookings: number;
  };
}

export interface Booking {
  id: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  paymentId: string | null;
  createdAt: string;
  userId: string;
  listingId: string;
  listing: Pick<Listing, 'id' | 'title' | 'location' | 'images' | 'price'>;
  user?: Pick<User, 'id' | 'name' | 'email' | 'image'>;
  review?: Review | null;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userId: string;
  listingId: string;
  bookingId: string;
  user: Pick<User, 'id' | 'name' | 'image'>;
}

export interface Availability {
  id: string;
  date: string;
  status: 'AVAILABLE' | 'BLOCKED' | 'BOOKED';
  listingId: string;
}

export type Category = 'APARTMENT' | 'HOUSE' | 'VILLA' | 'CABIN' | 'STUDIO' | 'HOTEL' | 'RESORT' | 'HOSTEL';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface SearchParams {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  category?: string;
  page?: string;
}

export interface PaginatedResponse<T> {
  listings: T[];
  pagination: {
    total: number;
    pages: number;
    page: number;
    limit: number;
  };
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}
