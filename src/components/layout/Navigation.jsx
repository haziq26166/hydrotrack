/**
 * Navigation
 *
 * Everything that renders navigation: NAV_GROUPS config, SidebarContent (shared), Sidebar (desktop), MobileNav (phone drawer) and TopBar (page header).
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaHouse,
  FaDroplet,
  FaBell,
  FaChartColumn,
  FaUser,
  FaGear,
  FaPlus,
  FaRightFromBracket,
  FaAngleLeft,
  FaAngleRight,
  FaBars,
  FaXmark,
} from 'react-icons/fa6';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Primitives';
import { StatusDot } from '@/components/ui/Display';
import { useAuth } from '@/context/AuthContext';

/* ============================================================
   navConfig
   ============================================================ */

/**
 * Single source of truth for the dashboard navigation.
 * Used by both the desktop Sidebar and the mobile drawer.
 */
export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', Icon: FaHouse },
      { to: '/devices',   label: 'Devices',   Icon: FaDroplet },
      { to: '/alerts',    label: 'Alerts',    Icon: FaBell },
      { to: '/history',   label: 'History',   Icon: FaChartColumn },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile',  label: 'Profile',  Icon: FaUser },
      { to: '/settings', label: 'Settings', Icon: FaGear },
    ],
  },
];

/* ============================================================
   SidebarContent
   ============================================================ */

/* Hover / keyboard-focus label shown next to icons in the collapsed rail */
function Tip({ show, children }) {
  if (!show) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-line-strong bg-raised px-2 py-1 text-xs font-medium text-fg opacity-0 shadow-e2 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

function leakLabel(leak) {
  if (!leak) return '';
  if (leak.level === 'leak') {
    return leak.leakCount === 1
      ? 'Leak detected on 1 device'
      : `Leak detected on ${leak.leakCount} devices`;
  }
  if (leak.level === 'warn') return 'Flow anomaly detected';
  return '';
}

/**
 * Brand + Add Device + navigation + user block.
 * Rendered inside the desktop <Sidebar /> (collapsible) and the mobile drawer.
 *
 *   collapsed    icon-only rail (desktop only)
 *   onNavigate   called after any link / action (the drawer uses it to close)
 *   onAddDevice  opens the Add Device dialog
 *   leak         result of useLeakStatus() — drives the Dashboard dot
 *   headerAction optional node shown at the right of the brand row
 */
export function SidebarContent({
  collapsed = false,
  onNavigate,
  onAddDevice,
  leak,
  headerAction,
}) {
  const { user, signOutUser } = useAuth();

  const displayName = user?.displayName || 'HydroTrack User';
  const email       = user?.email || '';
  const initial     = displayName.charAt(0).toUpperCase();

  const dotStatus = leak?.level === 'leak' ? 'leak' : leak?.level === 'warn' ? 'warn' : null;
  const dotText   = leakLabel(leak);

  const handleAdd = () => {
    onNavigate?.();
    onAddDevice?.();
  };

  const linkCls = ({ isActive }) =>
    [
      'nav-item group relative',
      isActive ? 'active' : '',
      collapsed ? 'justify-center !gap-0 !px-0' : '',
    ].join(' ');

  return (
    <div className="flex h-full min-h-0 flex-col">

      {/* ============================================================
          BRAND
          ============================================================ */}
      <div className={`flex h-9 items-center ${collapsed ? 'justify-center' : 'gap-2.5 px-1'} mb-3`}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-gradient-to-br from-teal-400 to-teal-300 text-white">
          <FaDroplet size={14} />
        </span>
        {!collapsed && (
          <span className="min-w-0 flex-1 truncate text-[16px] font-bold tracking-tight text-fg">
            HydroTrack
          </span>
        )}
        {!collapsed && headerAction}
      </div>

      {/* ============================================================
          ADD DEVICE
          ============================================================ */}
      <div className={collapsed ? 'group relative flex justify-center pb-3' : 'pb-3'}>
        {collapsed ? (
          <>
            <Button size="icon" aria-label="Add device" onClick={handleAdd}>
              <FaPlus size={12} />
            </Button>
            <Tip show>Add Device</Tip>
          </>
        ) : (
          <Button fullWidth leftIcon={<FaPlus size={11} />} onClick={handleAdd}>
            Add Device
          </Button>
        )}
      </div>

      {/* ============================================================
          NAVIGATION
          ============================================================ */}
      <nav
        aria-label="Main navigation"
        className={`min-h-0 flex-1 ${collapsed ? 'overflow-visible' : 'overflow-y-auto'}`}
      >
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.label}>
            {collapsed ? (
              gi > 0 && <div className="mx-2 my-2 h-px bg-fill-3" />
            ) : (
              <p className={`px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle ${gi === 0 ? 'pt-0' : 'pt-4'}`}>
                {group.label}
              </p>
            )}

            <div className="space-y-0.5">
              {group.items.map(({ to, label, Icon }) => {
                const showDot = to === '/dashboard' && dotStatus;

                return (
                  <NavLink
                    key={to}
                    to={to}
                    className={linkCls}
                    onClick={onNavigate}
                    aria-label={collapsed ? label : undefined}
                  >
                    <Icon size={14} className="shrink-0" />

                    <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate'}>
                      {label}
                    </span>

                    {/* Leak indicator on the Dashboard item */}
                    {showDot && (
                      <>
                        <span
                          className={collapsed ? 'absolute right-1.5 top-1.5' : 'ml-auto'}
                          title={dotText}
                        >
                          <StatusDot
                            status={dotStatus}
                            pulse={dotStatus === 'leak'}
                            className="rounded-full ring-2 ring-canvas"
                          />
                        </span>
                        <span className="sr-only">{dotText}</span>
                      </>
                    )}

                    <Tip show={collapsed}>
                      {label}
                      {showDot ? ` · ${dotText}` : ''}
                    </Tip>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ============================================================
          USER BLOCK
          ============================================================ */}
      <div className="mt-2 border-t border-line-strong pt-2">
        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <span
              title={displayName}
              className="grid h-8 w-8 place-items-center rounded-full bg-teal-soft text-xs font-bold text-teal-300"
            >
              {initial}
            </span>
            <span className="group relative">
              <button
                onClick={signOutUser}
                aria-label="Sign out"
                className="grid h-8 w-8 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-leak-soft hover:text-leak-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
              >
                <FaRightFromBracket size={13} />
              </button>
              <Tip show>Sign out</Tip>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-md p-1.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal-soft text-xs font-bold text-teal-300">
              {initial}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-fg">{displayName}</p>
              <p className="truncate text-[12px] text-fg-muted">{email}</p>
            </div>

            <button
              onClick={signOutUser}
              title="Sign out"
              aria-label="Sign out"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-leak-soft hover:text-leak-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
            >
              <FaRightFromBracket size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Sidebar
   ============================================================ */

/**
 * Desktop sidebar (md and up) — a flat, full-height rail. Collapses to icons.
 * The parent (DashboardLayout) owns the `collapsed` state and persists it.
 */
export function Sidebar({ collapsed, onToggle, onAddDevice, leak }) {
  return (
    <aside
      aria-label="Sidebar"
      className={[
        'relative flex h-full flex-col rounded-lg border border-white/70 bg-surface px-3 py-4 shadow-e2',
        'transition-[width] duration-200 ease-out',
        collapsed ? 'w-[68px]' : 'w-60',
      ].join(' ')}
    >
      {/* Collapse / expand handle, straddling the right edge */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        className="absolute -right-3 top-[22px] z-10 grid h-6 w-6 place-items-center rounded-full border border-line-strong bg-raised text-fg-muted transition-colors hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
      >
        {collapsed ? <FaAngleRight size={10} /> : <FaAngleLeft size={10} />}
      </button>

      <SidebarContent collapsed={collapsed} onAddDevice={onAddDevice} leak={leak} />
    </aside>
  );
}

/* ============================================================
   MobileNav
   ============================================================ */

const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Mobile top bar (menu · brand · profile) plus a slide-in drawer.
 * Visible below the md breakpoint only.
 * The drawer is portalled to <body> so `fixed` positioning is never
 * affected by a parent's styles.
 */
export function MobileNav({ onAddDevice, leak }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  const initial = (user?.displayName || 'H').charAt(0).toUpperCase();
  const dotStatus = leak?.level === 'leak' ? 'leak' : leak?.level === 'warn' ? 'warn' : null;

  const close = () => setOpen(false);

  /* Close after every route change */
  useEffect(() => { setOpen(false); }, [pathname]);

  /* Close if the viewport grows past the mobile breakpoint */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => { if (e.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* Scroll lock, Esc, focus trap, focus restore */
  useEffect(() => {
    if (!open) return undefined;

    const toggle = toggleRef.current;
    const panel = panelRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    panel?.querySelector('button')?.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !panel) return;

      const items = Array.from(panel.querySelectorAll(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      toggle?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      {/* ============================================================
          TOP BAR
          ============================================================ */}
      <div className="sticky top-0 z-30 border-b border-line bg-canvas/85 pt-safe backdrop-blur-md md:hidden">
       <div className="px-3">
        <div className="flex h-14 items-center justify-between">
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            className="relative grid h-9 w-9 place-items-center rounded-md text-fg-2 transition-colors hover:bg-fill-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
          >
            <FaBars size={16} />
            {dotStatus && (
              <span className="absolute right-1.5 top-1.5" title="Leak alert on the dashboard">
                <StatusDot
                  status={dotStatus}
                  pulse={dotStatus === 'leak'}
                  className="rounded-full ring-2 ring-canvas"
                />
              </span>
            )}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-teal-400 to-teal-300 text-white">
              <FaDroplet size={12} />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-fg">HydroTrack</span>
          </Link>

          <Link
            to="/profile"
            aria-label="Profile"
            className="grid h-9 w-9 place-items-center rounded-md transition-colors hover:bg-fill-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-teal-soft text-xs font-bold text-teal-300">
              {initial}
            </span>
          </Link>
        </div>
       </div>
      </div>

      {/* ============================================================
          SLIDE-IN DRAWER
          ============================================================ */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-[#0c2d48]/30 backdrop-blur-sm animate-fade-in"
              onClick={close}
              aria-hidden="true"
            />

            <aside
              id="mobile-drawer"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              className="absolute inset-y-0 left-0 flex w-[17.5rem] max-w-[92%] animate-slide-in-left"
              style={{
                padding: '0.75rem',
                paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
                paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
              }}
            >
             <div className="flex h-full w-full flex-col rounded-2xl border border-line-strong bg-surface px-3 py-4 shadow-e3">
              <SidebarContent
                onNavigate={close}
                onAddDevice={onAddDevice}
                leak={leak}
                headerAction={
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close navigation menu"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-fill-3 hover:text-fg-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/40"
                  >
                    <FaXmark size={14} />
                  </button>
                }
              />
             </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}

/* ============================================================
   TopBar
   ============================================================ */

/**
 * Compact page header. Existing usage `<TopBar title="…" icon={Icon} />` is unchanged.
 *
 *   title      page title
 *   icon       optional react-icons component, shown beside the title
 *   subtitle   optional one-line description under the title
 *   actions    optional node (buttons, pickers) aligned to the right
 */
export function TopBar({ title, icon: Icon, subtitle, actions, className = '' }) {
  return (
    <div className={`mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 ${className}`}>
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-teal-line bg-teal-soft text-teal-300">
            <Icon size={14} />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold leading-8 tracking-tight text-fg">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-fg-muted">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
