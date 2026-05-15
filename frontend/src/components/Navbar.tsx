'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-base font-semibold text-slate-50">
          StayHub
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/search" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">
            Explore
          </Link>
          {user && (
            <Link href="/host" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">
              Host
            </Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 text-sm text-slate-300 hover:text-slate-100 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-medium text-slate-200">
                  {(user.name || user.email)[0].toUpperCase()}
                </div>
                {user.name || user.email.split('@')[0]}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 card p-1">
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-sm text-slate-300 rounded hover:bg-slate-700 transition-colors"
                  >
                    My bookings
                  </Link>
                  <Link
                    href="/host"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-sm text-slate-300 rounded hover:bg-slate-700 transition-colors"
                  >
                    Host dashboard
                  </Link>
                  <Link
                    href="/host/create"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 text-sm text-slate-300 rounded hover:bg-slate-700 transition-colors"
                  >
                    Create listing
                  </Link>
                  <hr className="border-slate-700 my-1" />
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-slate-400 rounded hover:bg-slate-700 hover:text-slate-200 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">
                Sign in
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm !py-2 !px-4">
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-slate-400 hover:text-slate-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900 px-6 py-4 space-y-1">
          <Link href="/search" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-slate-300 hover:text-slate-100">
            Explore
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-slate-300">My bookings</Link>
              <Link href="/host" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-slate-300">Host dashboard</Link>
              <Link href="/host/create" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-slate-300">Create listing</Link>
              <button onClick={() => { logout(); setMenuOpen(false); }} className="block py-2 text-sm text-slate-400">Sign out</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-slate-300">Sign in</Link>
              <Link href="/auth/register" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-amber-500 font-medium">Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
