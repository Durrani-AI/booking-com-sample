import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import Navbar from "@/components/Navbar";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "StayHub — Book Unique Stays",
  description: "Find and book unique accommodations worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-64px)]">
            {children}
          </main>
          <footer className="border-t border-slate-800 mt-24">
            <div className="max-w-6xl mx-auto px-6 py-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <p className="text-sm font-semibold text-slate-50 mb-3">StayHub</p>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Find and book unique accommodations worldwide.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-50 mb-3">Explore</p>
                  <ul className="space-y-2 text-sm text-slate-400">
                    <li><a href="/search" className="hover:text-slate-200 transition-colors">Search</a></li>
                    <li><a href="#" className="hover:text-slate-200 transition-colors">Destinations</a></li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-50 mb-3">Hosting</p>
                  <ul className="space-y-2 text-sm text-slate-400">
                    <li><a href="/host" className="hover:text-slate-200 transition-colors">List your property</a></li>
                    <li><a href="/host/create" className="hover:text-slate-200 transition-colors">Get started</a></li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-50 mb-3">Support</p>
                  <ul className="space-y-2 text-sm text-slate-400">
                    <li><a href="#" className="hover:text-slate-200 transition-colors">Help centre</a></li>
                    <li><a href="#" className="hover:text-slate-200 transition-colors">Cancellation policy</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-slate-800 mt-8 pt-8 text-sm text-slate-500">
                © {new Date().getFullYear()} StayHub
              </div>
            </div>
          </footer>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#f8fafc',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '14px',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
