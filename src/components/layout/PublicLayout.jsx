/**
 * Public layout
 *
 * Sticky top bar + page shell for the public pages (Welcome, auth).
 */

import { FaDroplet } from 'react-icons/fa6';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

/* ============================================================
   PublicNavbar
   ============================================================ */

export function PublicNavbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 px-4 pt-safe">
      <div className="mx-auto mt-4 flex h-16 max-w-6xl items-center justify-between rounded-lg border border-white/70 bg-surface px-4 shadow-e2 sm:px-6">

        {/* ---------- Brand ---------- */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300/50"
        >
          <span className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-br from-teal-400 to-teal-300 text-white transition-transform duration-200 group-hover:scale-105">
            <FaDroplet size={14} />
          </span>
          <span className="text-base font-semibold tracking-tight text-fg">HydroTrack</span>
        </Link>

        {/* ---------- Actions ---------- */}
        <nav aria-label="Main navigation" className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-primary !h-9">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost !h-9">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary !h-9">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

/* ============================================================
   PublicLayout
   ============================================================ */

export function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <PublicNavbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line px-4 py-8 pb-safe">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-fg-subtle sm:flex-row">
          <span className="inline-flex items-center gap-2 text-fg-muted">
            <FaDroplet size={12} className="text-teal-400" /> HydroTrack
          </span>
          <span>© {new Date().getFullYear()} HydroTrack · Real-time water monitoring</span>
        </div>
      </footer>
    </div>
  );
}
