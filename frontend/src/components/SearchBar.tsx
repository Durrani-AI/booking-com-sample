'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', guests);
    router.push(`/search?${params.toString()}`);
  };

  if (compact) {
    return (
      <form onSubmit={handleSearch} className="card p-3 flex flex-wrap gap-2 items-center">
        <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="input flex-1 min-w-[140px] !py-2 text-sm" />
        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input !py-2 text-sm" />
        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="input !py-2 text-sm" />
        <input type="number" min="1" placeholder="Guests" value={guests} onChange={(e) => setGuests(e.target.value)} className="input w-20 !py-2 text-sm" />
        <button type="submit" className="btn-primary text-sm !py-2 !px-4">Search</button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSearch} className="w-full max-w-3xl mx-auto">
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Location</label>
            <input type="text" placeholder="Where to?" value={location} onChange={(e) => setLocation(e.target.value)} className="input w-full" />
          </div>
          <div>
            <label className="label">Check in</label>
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input w-full" />
          </div>
          <div>
            <label className="label">Check out</label>
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="input w-full" />
          </div>
          <div>
            <label className="label">Guests</label>
            <input type="number" min="1" max="20" placeholder="2" value={guests} onChange={(e) => setGuests(e.target.value)} className="input w-full" />
          </div>
        </div>
        <button type="submit" className="btn-primary w-full mt-4">Search availability</button>
      </div>
    </form>
  );
}
