import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaLock, FaUser, FaUserPlus } from 'react-icons/fa6';
import { FcGoogle } from 'react-icons/fc';
import { auth, createUserWithEmailAndPassword, updateProfile } from '@/services/firebase';
import {
  ensureUserMirror,
  authErrorMessage,
  signInWithGoogle,
  validateEmail,
  EMAIL_RE,
  REGISTER_ERRORS,
} from '@/lib/auth';
import { useAuth } from '@/context/AuthContext';
import { AuthShell, authLinkCls } from '@/components/layout/AuthShell';
import { FloatingInput, PasswordStrength, usePasswordRules } from '@/components/ui/Form';
import { GlassButton } from '@/components/ui/Glass';
import { Notice, FieldError } from '@/components/ui/Feedback';

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirm: '',
  });
  const [error, setError]               = useState('');
  const [busy, setBusy]                 = useState(false);
  const [googleBusy, setGoogleBusy]     = useState(false);
  const [pwFocused, setPwFocused]       = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  /* ============================================================
     REAL-TIME VALIDATION STATE
     ============================================================ */
  const { checks: pwChecks, score: pwScore, isValid: pwIsValid, confirmError } =
    usePasswordRules(form.password, form.confirm);

  const emailError = useMemo(() => {
    if (!emailTouched && form.email.length < 5) return null;
    return validateEmail(form.email);
  }, [form.email, emailTouched]);

  const showStrength = pwFocused || form.password.length > 0;

  const canSubmit =
    form.fullName.trim().length >= 2 &&
    !emailError && form.email.length > 0 &&
    pwIsValid &&
    form.password === form.confirm &&
    !busy && !googleBusy;

  /* ============================================================
     EMAIL/PASSWORD SUBMIT
     ============================================================ */
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!EMAIL_RE.test(form.email.trim())) return setError('Enter a valid email address.');
    if (!pwIsValid)                        return setError('Password does not meet all requirements.');
    if (form.password !== form.confirm)    return setError('Passwords do not match.');

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
      const displayName = form.fullName.trim();

      await updateProfile(cred.user, { displayName });
      await ensureUserMirror(cred.user);

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(authErrorMessage(err, REGISTER_ERRORS));
    } finally {
      setBusy(false);
    }
  }

  /* ============================================================
     GOOGLE SIGN-UP
     ============================================================ */
  async function handleGoogle() {
    setError('');
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(authErrorMessage(err, REGISTER_ERRORS));
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start monitoring in under two minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className={authLinkCls}>Sign in</Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        noValidate
        className="space-y-4"
      >
        {error && <Notice tone="error">{error}</Notice>}

        {/* ---------- Full Name ---------- */}
        <FloatingInput
          id="reg-full-name"
          label="Full name"
          icon={FaUser}
          required
          autoComplete="off"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="words"
          value={form.fullName}
          onChange={update('fullName')}
          minLength={2}
          maxLength={60}
        />

        {/* ---------- Email ---------- */}
        <div>
          <FloatingInput
            id="reg-email"
            label="Email"
            type="email"
            icon={FaEnvelope}
            required
            autoComplete="off"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            value={form.email}
            onChange={update('email')}
            onBlur={() => setEmailTouched(true)}
            error={Boolean(emailError)}
          />
          {emailError && <FieldError>{emailError}</FieldError>}
        </div>

        {/* ---------- Password ---------- */}
        <div>
          <FloatingInput
            id="reg-password"
            label="Password"
            type="password"
            icon={FaLock}
            required
            autoComplete="new-password"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            value={form.password}
            onChange={update('password')}
            onFocus={() => setPwFocused(true)}
            onBlur={() => setPwFocused(false)}
          />
          {showStrength && (
            <div className="mt-2 animate-fade-in">
              <PasswordStrength checks={pwChecks} score={pwScore} />
            </div>
          )}
        </div>

        {/* ---------- Confirm Password ---------- */}
        <div>
          <FloatingInput
            id="reg-confirm"
            label="Confirm password"
            type="password"
            icon={FaLock}
            required
            autoComplete="new-password"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            value={form.confirm}
            onChange={update('confirm')}
            error={Boolean(confirmError)}
          />
          {confirmError && <FieldError>{confirmError}</FieldError>}
        </div>

        {/* ---------- Submit ---------- */}
        <GlassButton
          type="submit"
          loading={busy}
          disabled={!canSubmit || googleBusy}
          leftIcon={<FaUserPlus size={14} />}
          fullWidth
        >
          {busy ? 'Creating account…' : 'Sign Up'}
        </GlassButton>

        {/* ---------- Divider ---------- */}
        <div className="flex items-center gap-4 py-1">
          <div className="h-px flex-1 bg-ink-200/70" />
          <span className="text-xs font-semibold text-ink-400">or</span>
          <div className="h-px flex-1 bg-ink-200/70" />
        </div>

        {/* ---------- Google ---------- */}
        <GlassButton
          type="button"
          variant="google"
          disabled={busy || googleBusy}
          leftIcon={<FcGoogle size={18} />}
          onClick={handleGoogle}
          fullWidth
        >
          {googleBusy ? 'Signing up…' : 'Continue with Google'}
        </GlassButton>
      </form>
    </AuthShell>
  );
}
