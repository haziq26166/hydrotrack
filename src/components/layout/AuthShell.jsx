import { FaDroplet } from 'react-icons/fa6';

/**
 * Shared frame for Login, Register and Forgot Password:
 * brand mark + heading above a clean white card on the light-grey canvas.
 *
 *   title, subtitle   heading text
 *   footer            node shown under the card (e.g. "Don't have an account?")
 *   width             'sm' | 'md'  (Register uses md for its longer form)
 */
export function AuthShell({ title, subtitle, footer, width = 'md', children }) {
  return (
    <div className="grid min-h-[calc(100vh-10rem)] place-items-center bg-canvas px-4 py-12 sm:py-16">
      <div className={`w-full animate-fade-in-up ${width === 'sm' ? 'max-w-sm' : 'max-w-md'}`}>
        <div className="mb-8 text-center">
          <span className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-teal-400 text-white">
            <FaDroplet size={22} />
          </span>
          <h1 className="text-[2rem] font-semibold tracking-tight text-fg">{title}</h1>
          {subtitle && <p className="mt-2 text-base text-fg-muted">{subtitle}</p>}
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-8">{children}</div>

        {footer && <p className="mt-6 text-center text-sm text-fg-muted">{footer}</p>}
      </div>
    </div>
  );
}

/** Consistent inline link style for auth pages. */
export const authLinkCls =
  'font-medium text-teal-300 transition-colors hover:underline focus-visible:outline-none focus-visible:underline';
