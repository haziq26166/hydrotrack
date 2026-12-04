/**
 * Profile modals
 *
 * EditNameModal and ChangePasswordModal.
 */

import { useEffect, useState } from 'react';
import { FaUser, FaFloppyDisk, FaLock } from 'react-icons/fa6';
import { FloatingInput, PasswordStrength, usePasswordRules } from '@/components/ui/Form';
import { GlassButton } from '@/components/ui/Glass';
import { Modal } from '@/components/ui/Modal';
import { Notice, FieldError } from '@/components/ui/Feedback';
import { useAuth } from '@/context/AuthContext';
import {
  database,
  ref,
  set,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from '@/services/firebase';
import { authErrorMessage, CHANGE_PASSWORD_ERRORS } from '@/lib/auth';

/* ============================================================
   EditNameModal
   ============================================================ */

/**
 * Modal for changing the display name.
 *   open, onClose
 *   onSaved(name)  called after the name has been saved
 */
export function EditNameModal({ open, onClose, onSaved }) {
  const { user } = useAuth();
  const [name, setName]   = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);

  /* Start from the current name every time the modal opens */
  useEffect(() => {
    if (open) {
      setName(user?.displayName || '');
      setError('');
    }
  }, [open, user]);

  const trimmed = name.trim();
  const unchanged = trimmed === (user?.displayName || '');
  const canSave = trimmed.length >= 2 && !unchanged && !busy;

  async function handleSubmit(e) {
    e.preventDefault();
    if (trimmed.length < 2) return setError('Name must be at least 2 characters.');
    if (!canSave) return undefined;

    setBusy(true);
    setError('');
    try {
      await updateProfile(user, { displayName: trimmed });
      await set(ref(database, `users/${user.uid}/displayName`), trimmed);
      onSaved?.(trimmed);
      onClose?.();
    } catch (err) {
      setError((err.message || 'Could not update your name.').replace('Firebase: ', ''));
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title="Change name"
      description="This is the name shown in the sidebar and in notifications."
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {error && <Notice tone="error">{error}</Notice>}

        <FloatingInput
          id="edit-name"
          label="Full name"
          icon={FaUser}
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={60}
          autoComplete="name"
          required
        />

        <div className="flex justify-end gap-2 pt-1">
          <GlassButton variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </GlassButton>
          <GlassButton
            type="submit"
            loading={busy}
            disabled={!canSave}
            leftIcon={<FaFloppyDisk size={12} />}
          >
            {busy ? 'Saving…' : 'Save'}
          </GlassButton>
        </div>
      </form>
    </Modal>
  );
}

/* ============================================================
   ChangePasswordModal
   ============================================================ */

const EMPTY = { current: '', next: '', confirm: '' };

/**
 * Modal for changing the account password (email / password accounts).
 *   open, onClose
 *   onSaved()  called after the password has been changed
 */
export function ChangePasswordModal({ open, onClose, onSaved }) {
  const { user } = useAuth();
  const [pw, setPw]           = useState(EMPTY);
  const [busy, setBusy]       = useState(false);
  const [error, setError]     = useState('');
  const [newPwFocused, setNewPwFocused] = useState(false);

  /* Fresh form every time the modal opens */
  useEffect(() => {
    if (open) {
      setPw(EMPTY);
      setError('');
      setNewPwFocused(false);
    }
  }, [open]);

  /* ---- Real-time validation ---- */
  const { checks, score, isValid, confirmError } = usePasswordRules(pw.next, pw.confirm);

  const showStrength = newPwFocused || pw.next.length > 0;

  const canSubmit =
    pw.current.length > 0 && isValid && pw.next === pw.confirm && !busy;

  async function handleSubmit(e) {
    e.preventDefault();

    /* Final safety checks (button should already be disabled otherwise) */
    if (!isValid)             return setError('Password does not meet all requirements.');
    if (pw.next !== pw.confirm) return setError('Passwords do not match.');

    setBusy(true);
    setError('');
    try {
      const cred = EmailAuthProvider.credential(user.email, pw.current);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, pw.next);
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(authErrorMessage(err, CHANGE_PASSWORD_ERRORS, 'Could not change your password.'));
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title="Change password"
      description="Enter your current password to set a new one."
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {error && <Notice tone="error">{error}</Notice>}

        <FloatingInput
          id="pw-current"
          label="Current password"
          type="password"
          icon={FaLock}
          value={pw.current}
          onChange={(e) => setPw({ ...pw, current: e.target.value })}
          autoComplete="current-password"
          required
        />

        <div>
          <FloatingInput
            id="pw-new"
            label="New password"
            type="password"
            icon={FaLock}
            value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })}
            onFocus={() => setNewPwFocused(true)}
            onBlur={() => setNewPwFocused(false)}
            autoComplete="new-password"
            required
          />
          {showStrength && (
            <div className="mt-2 animate-fade-in">
              <PasswordStrength checks={checks} score={score} />
            </div>
          )}
        </div>

        <div>
          <FloatingInput
            id="pw-confirm"
            label="Confirm new password"
            type="password"
            icon={FaLock}
            value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
            autoComplete="new-password"
            error={Boolean(confirmError)}
            required
          />
          {confirmError && <FieldError>{confirmError}</FieldError>}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <GlassButton variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </GlassButton>
          <GlassButton
            type="submit"
            loading={busy}
            disabled={!canSubmit}
            leftIcon={<FaLock size={11} />}
          >
            {busy ? 'Updating…' : 'Update password'}
          </GlassButton>
        </div>
      </form>
    </Modal>
  );
}
