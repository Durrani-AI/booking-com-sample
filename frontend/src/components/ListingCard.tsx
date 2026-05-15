'use client';

import Link from 'next/link';
import { Listing } from '@/types';
import { formatPrice, getCategoryLabel } from '@/lib/utils';

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link href={`/listing/${listing.id}`} className="block group">
      <div className="card overflow-hidden transition-colors duration-150 hover:border-slate-600">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={listing.images[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 rounded text-xs font-medium bg-slate-900/80 text-slate-200">
              {getCategoryLabel(listing.category)}
            </span>
          </div>
        </div>

        <div className="p-4">
          <h3 className="text-sm font-semibold text-slate-50 mb-1 line-clamp-1 group-hover:text-amber-500 transition-colors">
            {listing.title}
          </h3>
          <p className="text-sm text-slate-400 mb-3">{listing.location}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-base font-semibold text-slate-50">{formatPrice(listing.price)}</span>
              <span className="text-xs text-slate-500">/ night</span>
            </div>
            {listing.rating > 0 && (
              <div className="flex items-center gap-1 text-sm text-slate-400">
                <span className="text-amber-500">★</span>
                <span>{listing.rating.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
