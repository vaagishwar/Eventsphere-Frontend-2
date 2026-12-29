import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, KeyRound, LogOut, Mail, Moon, ShieldCheck, Sun, UserRound } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { profileApi } from '../api';
import { authApi } from '../api/authApi';
import { useToast } from '../components/Toast';

const roleName = (role) => ({ user: 'Attendee', organizer: 'Organizer', admin: 'Administrator' }[role] || 'Member');

export default function ProfilePage() {
  const { user, logout, updateUserState } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => setName(user?.name || ''), [user?.name]);
  const isDirty = name.trim() !== (user?.name || '');
  const initials = (user?.name || 'Event Sphere').trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');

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
    } finally { setSaving(false); }
  };

  const handleVerification = async () => {
    if (!user?.email) return;
    try {
      setSendingOtp(true);
      await authApi.sendVerificationOtp(user.email);
      showToast('A verification code was sent to your email.', 'success');
      navigate(`/verify-otp?email=${encodeURIComponent(user.email)}`);
    } catch (error) { showToast(error.message || 'Could not send a verification code.', 'error'); }
    finally { setSendingOtp(false); }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      showToast('You are signed out.', 'info');
      navigate('/', { replace: true });
    } finally { setLoggingOut(false); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold text-brand">ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Profile &amp; Settings</h1>
          <p className="mt-2 max-w-2xl text-muted">Manage your personal details, account security, and EventSphere preferences.</p>
        </header>

        <section aria-label="Profile overview" className="mb-6 flex flex-col gap-5 rounded-2xl border border-outline bg-panel p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand/10 text-xl font-bold text-brand ring-1 ring-brand/20">{initials || <UserRound />}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold">{user?.name || 'EventSphere member'}</h2>
              <span className="rounded-full bg-panel-muted px-3 py-1 text-xs font-semibold text-muted">{roleName(user?.role)}</span>
            </div>
            <p className="mt-1 break-all text-sm text-muted">{user?.email || 'Email unavailable'}</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-outline bg-panel-muted px-3 py-2 text-sm sm:self-center">
            {user?.isVerified ? <><CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /><span className="font-medium">Verified account</span></> : <><ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" /><span className="font-medium">Email not verified</span></>}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
          <section aria-labelledby="profile-heading" className="rounded-2xl border border-outline bg-panel p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="rounded-xl bg-panel-muted p-2.5 text-brand"><UserRound className="h-5 w-5" /></div>
              <div><h2 id="profile-heading" className="text-lg font-semibold">Profile information</h2><p className="mt-1 text-sm text-muted">Update the name shown on your account.</p></div>
            </div>
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label htmlFor="profile-name" className="mb-2 block text-sm font-medium">Full name</label>
                <input id="profile-name" type="text" autoComplete="name" minLength={2} maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-outline bg-panel-muted px-4 py-3 text-ink placeholder:text-subtle focus:border-brand focus:bg-panel focus:outline-none focus:ring-2 focus:ring-brand/20" />
                <p className="mt-1.5 text-xs text-muted">This name is shown on your EventSphere account.</p>
              </div>
              <div>
                <label htmlFor="profile-email" className="mb-2 block text-sm font-medium">Email address</label>
                <div className="relative"><Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" /><input id="profile-email" type="email" readOnly value={user?.email || ''} className="w-full cursor-not-allowed rounded-xl border border-outline bg-panel-muted py-3 pl-11 pr-4 text-muted" /></div>
                <p className="mt-1.5 text-xs text-muted">Email changes are not supported by the current account API.</p>
              </div>
              {!user?.isVerified && <div className="flex flex-col gap-3 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100 sm:flex-row sm:items-center sm:justify-between"><span>Verify your email to protect access to your account.</span><button type="button" onClick={handleVerification} disabled={sendingOtp} className="font-semibold underline underline-offset-4 disabled:opacity-60">{sendingOtp ? 'Sending code…' : 'Send verification code'}</button></div>}
              <div className="flex flex-col-reverse gap-3 border-t border-outline pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">{isDirty ? 'You have unsaved changes.' : 'Your profile is up to date.'}</p>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setName(user?.name || '')} disabled={!isDirty || saving} className="rounded-xl border border-outline px-4 py-2.5 text-sm font-semibold text-muted hover:bg-panel-muted disabled:cursor-not-allowed disabled:opacity-50">Cancel</button>
                  <button type="submit" disabled={!isDirty || saving} className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-300 dark:text-slate-950 dark:hover:bg-indigo-200">{saving ? 'Saving…' : <><Check className="h-4 w-4" />Save changes</>}</button>
                </div>
              </div>
            </form>
          </section>

          <aside className="space-y-6">
            <section aria-labelledby="preferences-heading" className="rounded-2xl border border-outline bg-panel p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-panel-muted p-2.5 text-brand">{theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}</div><div><h2 id="preferences-heading" className="text-lg font-semibold">Preferences</h2><p className="mt-1 text-sm text-muted">Choose how EventSphere looks.</p></div></div>
              <button type="button" aria-pressed={theme === 'dark'} onClick={toggleTheme} className="flex w-full items-center justify-between rounded-xl border border-outline bg-panel-muted px-4 py-3 text-left hover:bg-panel-raised focus-visible:outline-brand"><span><span className="block text-sm font-semibold">Dark appearance</span><span className="mt-0.5 block text-xs text-muted">{theme === 'dark' ? 'On · saved for this browser' : 'Off · saved for this browser'}</span></span><span className={`relative h-6 w-11 rounded-full transition-colors ${theme === 'dark' ? 'bg-brand' : 'bg-zinc-300 dark:bg-zinc-600'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'}`} /></span></button>
            </section>

            <section aria-labelledby="security-heading" className="rounded-2xl border border-outline bg-panel p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-start gap-3"><div className="rounded-xl bg-panel-muted p-2.5 text-brand"><KeyRound className="h-5 w-5" /></div><div><h2 id="security-heading" className="text-lg font-semibold">Security</h2><p className="mt-1 text-sm text-muted">Keep your sign-in details current.</p></div></div>
              <div className="rounded-xl border border-outline bg-panel-muted p-4"><p className="text-sm font-semibold">Password</p><p className="mt-1 text-xs text-muted">Reset it with an email verification code.</p><Link to="/forgot-password" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">Reset password <ArrowRight className="h-4 w-4" /></Link></div>
            </section>

            <section aria-labelledby="actions-heading" className="rounded-2xl border border-outline bg-panel p-5 shadow-sm sm:p-6">
              <h2 id="actions-heading" className="text-lg font-semibold">Account actions</h2><p className="mt-1 text-sm text-muted">Sign out of this device.</p><button type="button" onClick={handleLogout} disabled={loggingOut} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-950/70"><LogOut className="h-4 w-4" />{loggingOut ? 'Signing out…' : 'Sign out'}</button>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
