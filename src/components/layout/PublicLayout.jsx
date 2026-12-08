/**
 * Public layout
 *
 * Slim solid top bar + Apple-style footer for the public pages (Welcome, auth).
 */

import { useEffect, useState } from 'react';
import { FaDroplet } from 'react-icons/fa6';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function PublicNavbar() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-white pt-safe transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_1px_0_rgba(0,0,0,0.1)]' : ''
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link
          to="/"
          className="group flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30"
        >
          <FaDroplet size={16} className="text-teal-400" />
          <span className="text-[17px] font-semibold tracking-tight text-fg">HydroTrack</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1">
          {user ? (
            <Link to="/dashboard" className="btn-primary !h-8 !px-4 !text-[13px]">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost !h-8 !px-4 !text-[13px]">Sign in</Link>
              <Link to="/register" className="btn-primary !h-8 !px-4 !text-[13px]">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function PublicLayout() {
  const year = new Date().getFullYear();
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-white">
      <PublicNavbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-canvas px-5 pb-safe">
        <div className="mx-auto max-w-6xl py-8 text-xs font-medium text-fg-subtle">
          <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted">
              <FaDroplet size={13} className="text-teal-400" /> HydroTrack
            </span>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-fg-muted">
              <Link to="/login" className="hover:text-fg hover:underline">Sign in</Link>
              <Link to="/register" className="hover:text-fg hover:underline">Create account</Link>
              <a href="https://github.com/haziq26166/hydrotrack" className="hover:text-fg hover:underline">GitHub</a>
            </nav>
          </div>
          <p className="pt-5">© {year} HydroTrack. Real-time water monitoring.</p>
        </div>
      </footer>
    </div>
  );
}
