import { FaDroplet } from 'react-icons/fa6';

/**
 * Shared frame for Login, Register and Forgot Password:
 * brand mark + heading above a raised form card, lit by a soft teal glow.
 *
 *   title, subtitle   heading text
 *   footer            node shown under the card (e.g. "Don't have an account?")
 *   width             'sm' | 'md'  (Register uses md for its longer form)
 */
export function AuthShell({ title, subtitle, footer, width = 'md', children }) {
  return (
    <div className="relative grid min-h-[calc(100vh-10rem)] place-items-center px-4 py-12 sm:py-16">
      <div className="hero-glow !top-[-6rem] !h-[30rem] opacity-70" aria-hidden="true" />

      <div className={`w-full animate-fade-in-up ${width === 'sm' ? 'max-w-sm' : 'max-w-md'}`}>
        <div className="mb-8 text-center">
          <span className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-300 text-white shadow-teal">
            <FaDroplet size={20} />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-fg">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-fg-muted">{subtitle}</p>}
        </div>

        <div className="panel-raised rounded-3xl p-6 sm:p-8">{children}</div>

        {footer && <p className="mt-6 text-center text-sm text-fg-muted">{footer}</p>}
      </div>
    </div>
  );
}

/** Consistent inline link style for auth pages. */
export const authLinkCls =
  'font-medium text-teal-300 transition-colors hover:text-teal-200 focus-visible:outline-none focus-visible:underline';
