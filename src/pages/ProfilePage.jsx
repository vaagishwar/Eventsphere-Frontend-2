import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { profileApi } from '../api';
import { authApi } from '../api/authApi';
import { useToast } from '../components/Toast';

const roleName = (role) =>
  ({ user: 'Attendee', organizer: 'Organizer', admin: 'Administrator' })[role] || 'Member';

export default function ProfilePage() {
  const { user, logout, updateUserState } = useAuth();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => setName(user?.name || ''), [user?.name]);
  const isDirty = name.trim() !== (user?.name || '');
  const initials = (user?.name || 'Event Sphere')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleSave = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) return showToast('Name must contain at least 2 characters.', 'error');
    if (cleanName.length > 100) return showToast('Name must be 100 characters or fewer.', 'error');
    try {
      setSaving(true);
      const response = await profileApi.updateProfile({ name: cleanName });
      const updatedUser = response?.data?.user;
      if (!updatedUser) throw new Error('The profile response was incomplete.');
      updateUserState(updatedUser);
      showToast('Profile changes saved.', 'success');
    } catch (error) {
      showToast(error.message || 'Could not save profile changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleVerification = async () => {
    if (!user?.email) return;
    try {
      setSendingOtp(true);
      await authApi.sendVerificationOtp(user.email);
      showToast('A verification code was sent to your email.', 'success');
      navigate(`/verify-otp?email=${encodeURIComponent(user.email)}`);
    } catch (error) {
      showToast(error.message || 'Could not send a verification code.', 'error');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      navigate('/welcome', { replace: true });
      await logout();
      showToast('You are signed out.', 'info');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page max-w-6xl">
        <header>
          <h1 className="page-title">Profile &amp; settings</h1>
          <p className="mt-2 text-muted">Manage your account, security and appearance.</p>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <aside className="surface overflow-hidden">
            <div className="h-28 bg-zinc-950">
              <img className="size-full object-cover" alt="" src="/assets/confetti.webp" />
            </div>
            <div className="px-6 pb-6">
              <div className="relative -mt-10 mb-4 grid size-20 place-items-center rounded-full border-4 border-panel bg-ink text-2xl font-bold text-app">
                {initials || <UserRound />}
              </div>
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="mt-1 text-sm text-muted">{roleName(user.role)}</p>
              <div className="mt-5 space-y-3 border-t border-outline pt-5 text-sm">
                <p className="flex items-center gap-2 break-all">
                  <Mail className="shrink-0 text-muted" size={16} />
                  {user.email}
                </p>
                {user.isVerified ? (
                  <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={16} />
                    Verified email
                  </p>
                ) : (
                  <button className="text-link" disabled={sendingOtp} onClick={handleVerification}>
                    <ShieldCheck size={16} />
                    {sendingOtp ? 'Sending code…' : 'Verify your email'}
                  </button>
                )}
              </div>
              <button
                className="btn-alt mt-7 w-full text-rose-700 dark:text-rose-300"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <LogOut size={17} />
                {loggingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          </aside>
          <div className="min-w-0 space-y-5">
            <form onSubmit={handleSave} className="panel space-y-5">
              <h2 className="flex items-center gap-3 text-xl font-bold">
                <UserRound className="text-brand" size={21} />
                Personal information
              </h2>
              <label className="field" htmlFor="profile-name">
                Full name
                <input
                  id="profile-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  autoComplete="name"
                />
              </label>
              <div className="flex flex-wrap items-center justify-end gap-3">
                {isDirty && (
                  <button
                    type="button"
                    className="btn-alt"
                    disabled={saving}
                    onClick={() => setName(user.name)}
                  >
                    Cancel
                  </button>
                )}
                <button className="btn" disabled={!isDirty || saving}>
                  <Check size={16} />
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
            <section className="panel">
              <h2 className="text-xl font-bold">Appearance</h2>
              <p className="mt-1 text-sm text-muted">Your theme is saved in this browser.</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  [Sun, 'light', 'Light'],
                  [Moon, 'dark', 'Dark'],
                ].map(([Icon, value, label]) => (
                  <button
                    key={value}
                    aria-pressed={theme === value}
                    onClick={() => setTheme(value)}
                    className="btn-alt gap-2 px-2 py-4 aria-pressed:border-brand aria-pressed:bg-brand/5 aria-pressed:text-brand"
                  >
                    <Icon size={19} />
                    {label}
                    {theme === value && <Check size={16} />}
                  </button>
                ))}
              </div>
            </section>
            <section className="panel flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-3 text-xl font-bold">
                  <KeyRound size={20} className="text-brand" />
                  Security
                </h2>
                <p className="mt-2 text-sm text-muted">Reset your password with a code sent by email.</p>
              </div>
              <Link className="text-link" to="/forgot-password">
                Reset password <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
