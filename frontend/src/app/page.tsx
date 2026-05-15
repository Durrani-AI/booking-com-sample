'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SearchBar from '@/components/SearchBar';
import ListingCard from '@/components/ListingCard';
import { ListingCardSkeleton } from '@/components/Skeletons';
import { Listing } from '@/types';
import api from '@/lib/api';

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getListings({ limit: '8' });
        setListings(data.listings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/75" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32">
          <h1 className="text-3xl md:text-5xl font-bold text-slate-50 mb-4 max-w-lg">
            Find your next stay
          </h1>
          <p className="text-base text-slate-300 mb-10 max-w-md">
            Search across thousands of unique properties — from city apartments to countryside retreats.
          </p>
          <SearchBar />
        </div>
      </section>

      {/* Listings */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-xl font-semibold text-slate-50">Popular stays</h2>
          <Link href="/search" className="text-sm text-slate-400 hover:text-slate-200 transition-colors">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)
            : listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)
          }
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="card p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-50 mb-2">Start hosting</h2>
            <p className="text-sm text-slate-400 max-w-md">
              List your property on StayHub and earn extra income. Setup takes five minutes.
            </p>
          </div>
          <Link href="/host/create" className="btn-primary whitespace-nowrap">
            Create a listing
          </Link>
        </div>
      </section>
    </div>
  );
}
