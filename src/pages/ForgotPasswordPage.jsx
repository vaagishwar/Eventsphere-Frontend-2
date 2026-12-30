import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout, { EmailField, Submit } from '../components/AuthLayout';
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
    try {
      await authApi.forgotPassword(email);
      setRequested(true);
      showToast('If that account exists, a reset code was sent.', 'success');
    } catch (error) {
      showToast(error.message || 'Could not request a reset code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, newPassword });
      showToast('Password reset. Sign in with your new password.', 'success');
      window.location.assign('/login');
    } catch (error) {
      showToast(error.message || 'Could not reset your password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      description={
        requested
          ? 'Enter the code from your email and choose a new password.'
          : 'We’ll send a one-time code to your account email.'
      }
    >
      <form onSubmit={requested ? resetPassword : requestCode} className="space-y-5">
        <EmailField email={email} setEmail={setEmail} disabled={requested} />
        {requested && (
          <>
            <label className="field">
              Verification code
              <input
                className="input"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </label>
            <label className="field">
              New password
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </label>
          </>
        )}
        <Submit loading={loading}>{requested ? 'Reset password' : 'Send reset code'}</Submit>
      </form>
      <Link to="/login" className="text-link mt-6">
        <ArrowLeft size={16} />
        Back to login
      </Link>
    </AuthLayout>
  );
}
