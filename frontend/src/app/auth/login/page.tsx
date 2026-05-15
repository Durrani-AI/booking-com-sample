'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back');
      router.push('/');
    } catch (err: any) { toast.error(err.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-slate-50 mb-1">Sign in</h1>
        <p className="text-sm text-slate-400 mb-8">Welcome back to StayHub</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input w-full" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input w-full" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-6 pt-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 mb-3">Demo accounts</p>
          <div className="space-y-2">
            <button onClick={() => { setEmail('sarah@example.com'); setPassword('password123'); }} className="w-full text-left px-3 py-2 rounded text-xs text-slate-400 bg-slate-800 hover:bg-slate-700 transition-colors">
              Host — sarah@example.com
            </button>
            <button onClick={() => { setEmail('james@example.com'); setPassword('password123'); }} className="w-full text-left px-3 py-2 rounded text-xs text-slate-400 bg-slate-800 hover:bg-slate-700 transition-colors">
              Guest — james@example.com
            </button>
          </div>
        </div>
        <p className="text-center text-sm text-slate-400 mt-6">
          No account?{' '}<Link href="/auth/register" className="text-amber-500 hover:text-amber-400">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
