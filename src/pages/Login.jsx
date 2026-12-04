import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaEnvelope, FaLock } from 'react-icons/fa6';
import { FcGoogle } from 'react-icons/fc';
import { auth, signInWithEmailAndPassword } from '@/services/firebase';
import { ensureUserMirror, authErrorMessage, signInWithGoogle, LOGIN_ERRORS } from '@/lib/auth';
import { useAuth } from '@/context/AuthContext';
import { AuthShell, authLinkCls } from '@/components/layout/AuthShell';
import { FloatingInput } from '@/components/ui/Form';
import { GlassButton } from '@/components/ui/Glass';
import { Notice } from '@/components/ui/Feedback';

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [notice, setNotice]     = useState('');
  const [busy, setBusy]         = useState(false);

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  useEffect(() => {
    if (params.get('reason') === 'inactivity') {
      setNotice('You were signed out due to inactivity.');
    }
  }, [params]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setNotice(''); setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserMirror(cred.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(authErrorMessage(err, LOGIN_ERRORS));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(''); setNotice(''); setBusy(true);
    try {
      await signInWithGoogle();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(authErrorMessage(err, LOGIN_ERRORS));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your HydroTrack account."
      width="sm"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className={authLinkCls}>Create one</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {notice && <Notice tone="warning">{notice}</Notice>}
        {error && <Notice tone="error">{error}</Notice>}

        <FloatingInput
          id="login-email"
          label="Email"
          type="email"
          icon={FaEnvelope}
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <FloatingInput
          id="login-password"
          label="Password"
          type="password"
          icon={FaLock}
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="rounded-md text-xs font-semibold text-ink-500 transition-colors hover:text-hydro focus-visible:outline-none focus-visible:underline"
          >
            Forgot password?
          </Link>
        </div>

        <GlassButton type="submit" loading={busy} fullWidth>
          {busy ? 'Signing in…' : 'Sign In'}
        </GlassButton>

        <div className="flex items-center gap-4 py-1">
          <div className="h-px flex-1 bg-ink-200/70" />
          <span className="text-xs font-semibold text-ink-400">or</span>
          <div className="h-px flex-1 bg-ink-200/70" />
        </div>

        <GlassButton
          type="button"
          variant="google"
          disabled={busy}
          leftIcon={<FcGoogle size={18} />}
          onClick={handleGoogle}
          fullWidth
        >
          Continue with Google
        </GlassButton>
      </form>
    </AuthShell>
  );
}
