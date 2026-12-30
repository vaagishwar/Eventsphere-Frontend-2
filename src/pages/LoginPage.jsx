import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { destination } from '../utils/destination';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import AuthLayout, { EmailField, PasswordField, Submit } from '../components/AuthLayout';

// Opt in with local demo accounts only. Production has no shortcuts.
const demos =
  import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? [
        {
          label: 'Attendee',
          email: import.meta.env.VITE_DEMO_USER_EMAIL,
          password: import.meta.env.VITE_DEMO_USER_PASSWORD,
        },
        {
          label: 'Organizer',
          email: import.meta.env.VITE_DEMO_ORGANIZER_EMAIL,
          password: import.meta.env.VITE_DEMO_ORGANIZER_PASSWORD,
        },
      ].filter((account) => account.email && account.password)
    : [];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const signIn = async (address, secret) => {
    if (loading) return;
    if (!address || !secret) {
      showToast('Please enter your email and password', 'error');
      return;
    }

    try {
      setLoading(true);
      const user = await login(address, secret);
      showToast('Welcome back!', 'success');

      navigate(destination(user?.role, location.state?.from), { replace: true });
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description={
        location.state?.from?.pathname?.startsWith('/events')
          ? 'Log in to continue to your events.'
          : 'Log in to find events and manage your tickets.'
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          signIn(email, password);
        }}
        className="space-y-5"
      >
        <EmailField email={email} setEmail={setEmail} />
        <PasswordField password={password} setPassword={setPassword} />
        <div className="text-right">
          <Link className="text-link" to="/forgot-password">
            Forgot password?
          </Link>
        </div>
        <Submit loading={loading}>Log in</Submit>
      </form>
      {demos.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 text-sm">
          <span className="text-muted max-[390px]:w-full max-[390px]:text-center">Try a demo</span>
          {demos.map((account) => (
            <button
              type="button"
              className="text-link py-2"
              key={account.label}
              disabled={loading}
              onClick={() => signIn(account.email, account.password)}
            >
              {account.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      <p className="mt-6 text-center text-sm text-muted text-balance">
        New to EventSphere?{' '}
        <Link className="text-link whitespace-nowrap" state={location.state} to="/register">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
