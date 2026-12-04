/**
 * Authentication helpers shared by Login, Register, Forgot/Reset password
 * and the Change-password modal:
 *   • ensureUserMirror   – make sure the user's profile record exists
 *   • signInWithGoogle   – one Google flow for Login AND Register
 *   • authErrorMessage   – ONE table of Firebase error code → friendly text
 *   • validateEmail      – live email validation
 */
import {
  auth,
  database,
  ref,
  get,
  update,
  googleProvider,
  signInWithPopup,
} from '@/services/firebase';

/* ============================================================
   USER PROFILE RECORD
   ============================================================ */

/**
 * Idempotent: creates any missing profile fields for a signed-in user.
 *
 * Every account (email/password and Google) ends up with the same record:
 *   users/{uid}/email
 *   users/{uid}/displayName
 *   users/{uid}/createdAt
 *   users/{uid}/settings/email_notifications
 *
 * Only the four small fields are read (never the whole user subtree, which also
 * holds alerts and history), and every missing field is written in one update.
 */
export async function ensureUserMirror(user) {
  if (!user) return;

  const base = `users/${user.uid}`;
  const keys = ['email', 'displayName', 'createdAt', 'settings'];

  const snaps = await Promise.all(keys.map((k) => get(ref(database, `${base}/${k}`))));
  const has = Object.fromEntries(keys.map((k, i) => [k, snaps[i].exists()]));

  const patch = {};
  if (!has.email       && user.email)       patch.email       = user.email;
  if (!has.displayName && user.displayName) patch.displayName = user.displayName;
  if (!has.createdAt)                       patch.createdAt   = Date.now();
  if (!has.settings)                        patch.settings    = { email_notifications: true };

  if (Object.keys(patch).length > 0) {
    await update(ref(database, base), patch);
  }
}

/** Google popup sign-in/sign-up (same thing in Firebase) + profile record. */
export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  await ensureUserMirror(cred.user);
  return cred.user;
}

/* ============================================================
   ERROR MESSAGES
   ============================================================ */

/* Messages every screen agrees on. '' means "say nothing"
   (the user simply closed the Google popup). */
const COMMON_ERRORS = {
  'auth/invalid-email':            'Please enter a valid email address.',
  'auth/too-many-requests':        'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed':   'Network error, please try again.',
  'auth/popup-closed-by-user':     '',
  'auth/cancelled-popup-request':  '',
};

/**
 * Friendly text for a Firebase auth error.
 *
 * @param {Error} err
 * @param {Record<string,string>} overrides  screen-specific messages by error code
 * @param {string} fallback                  used when Firebase gives no message
 */
export function authErrorMessage(err, overrides = {}, fallback = 'Something went wrong.') {
  const table = { ...COMMON_ERRORS, ...overrides };
  if (err?.code && err.code in table) return table[err.code];
  return (err?.message || fallback).replace('Firebase: ', '');
}

/* Login: one generic message so account existence is never revealed. */
const WRONG_LOGIN = 'Incorrect email or password.';
export const LOGIN_ERRORS = {
  'auth/invalid-credential': WRONG_LOGIN,
  'auth/wrong-password':     WRONG_LOGIN,
  'auth/user-not-found':     WRONG_LOGIN,
};

export const REGISTER_ERRORS = {
  'auth/email-already-in-use': 'An account with this email already exists.',
};

export const CHANGE_PASSWORD_ERRORS = {
  'auth/wrong-password':     'Incorrect current password.',
  'auth/invalid-credential': 'Incorrect current password.',
};

/* Reset password page — the reset *link* itself can be bad. */
export const RESET_LINK_ERROR_CODES = ['auth/expired-action-code', 'auth/invalid-action-code'];

const RESET_LINK_ERRORS = {
  'auth/expired-action-code': 'This reset link has expired. Reset links are only valid for a short time.',
  'auth/invalid-action-code': 'This reset link is invalid or has already been used.',
  'auth/user-disabled':       'The account for this link has been disabled.',
  'auth/user-not-found':      'We could not find the account for this link.',
};

/** Explanation for a reset link that can't be used (`undefined` error = link had no code). */
export function resetLinkMessage(err) {
  if (!err) return 'This reset link is incomplete. Please use the full link from your email.';
  return RESET_LINK_ERRORS[err.code]
    ?? (err.message || 'We could not verify this link.').replace('Firebase: ', '');
}

/* ============================================================
   EMAIL VALIDATION
   ============================================================ */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns an error message, or null when the email is fine (or still empty). */
export function validateEmail(raw) {
  const v = raw.trim();
  if (!v) return null;
  if (v.includes('..')) return 'Email cannot contain consecutive dots.';
  if (!v.includes('@')) return 'Email must contain an @ sign.';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address (name@example.com).';
  return null;
}
