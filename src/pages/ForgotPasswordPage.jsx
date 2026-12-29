import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { authApi } from '../api/authApi';
import { useToast } from '../components/Toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const requestCode = async (event) => {
    event.preventDefault();
    setLoading(true);
    try { await authApi.forgotPassword(email); setRequested(true); showToast('If that account exists, a reset code was sent.', 'success'); }
    catch (error) { showToast(error.message || 'Could not request a reset code.', 'error'); }
    finally { setLoading(false); }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setLoading(true);
    try { await authApi.resetPassword({ email, otp, newPassword }); showToast('Password reset. Sign in with your new password.', 'success'); window.location.assign('/login'); }
    catch (error) { showToast(error.message || 'Could not reset your password.', 'error'); }
    finally { setLoading(false); }
  };

  return <main className="min-h-screen bg-app text-ink"><header className="mx-auto flex max-w-7xl items-center justify-between p-6"><Link to="/" className="text-xl font-bold">EventSphere</Link><ThemeToggle /></header><section className="mx-auto max-w-md px-6 py-16"><Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted"><ArrowLeft className="h-4 w-4" />Back to sign in</Link><h1 className="mt-6 text-3xl font-bold">Reset your password</h1><p className="mt-2 text-sm text-muted">We’ll send a one-time code to your account email.</p><form onSubmit={requested ? resetPassword : requestCode} className="mt-8 space-y-5"><label className="block text-sm font-medium">Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={requested} className="mt-2 w-full rounded-xl border border-outline bg-panel px-4 py-3" /></label>{requested && <><label className="block text-sm font-medium">Verification code<input inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(event) => setOtp(event.target.value)} className="mt-2 w-full rounded-xl border border-outline bg-panel px-4 py-3" /></label><label className="block text-sm font-medium">New password<input type="password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-outline bg-panel px-4 py-3" /></label></>}<button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-slate-950">{loading && <Loader2 className="h-4 w-4 animate-spin" />}{requested ? 'Reset password' : 'Send reset code'}</button></form></section></main>;
}
