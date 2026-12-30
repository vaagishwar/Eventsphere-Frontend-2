import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ticket, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import AuthLayout, { EmailField, PasswordField, Submit } from '../components/AuthLayout';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const location = useLocation();
  const [role, setRole] = useState(
    new URLSearchParams(location.search).get('role') === 'organizer' ? 'organizer' : 'user',
  );
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    try {
      setLoading(true);
      await register(name, email, password, role);
      showToast('Registration successful! Please verify your email with the OTP sent.', 'success');
      navigate(`/verify-otp?email=${encodeURIComponent(email)}`, { state: location.state });
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      description={
        role === 'organizer'
          ? 'Publish events and manage your guest list.'
          : 'Find events and keep your tickets in one place.'
      }
      photo="confetti"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <fieldset>
          <legend className="sr-only">Account type</legend>
          <div className="relative grid grid-cols-2 border-b border-outline">
            {[
              [Ticket, 'user', 'Attend events'],
              [CalendarDays, 'organizer', 'Organize events'],
            ].map(([Icon, value, title]) => (
              <label key={value} className="group relative cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center gap-2 px-1 py-2 text-sm font-semibold text-muted group-hover:text-ink peer-checked:text-brand peer-focus-visible:outline-2 peer-focus-visible:outline-brand max-[365px]:text-xs">
                  <Icon size={17} aria-hidden="true" />
                  {title}
                </span>
              </label>
            ))}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 -bottom-px h-[3px] w-1/2 rounded-full bg-brand transition-transform duration-200 ease-out ${role === 'organizer' ? 'translate-x-full' : ''}`}
            />
          </div>
        </fieldset>
        <label className="field">
          Full name
          <input
            autoComplete="name"
            required
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </label>
        <EmailField email={email} setEmail={setEmail} />
        <PasswordField fresh password={password} setPassword={setPassword} />
        <Submit loading={loading}>Create account</Submit>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link className="text-link" to="/login" state={location.state}>
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
