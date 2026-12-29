import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { authApi } from '../api/authApi';
import ThemeToggle from '../components/ThemeToggle';

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  const { verifyOtp, user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Extract email from query parameter or user context
  const searchParams = new URLSearchParams(location.search);
  const email = searchParams.get('email') || user?.email || '';

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index, value) => {
    // Only allow alphanumeric / digits
    if (value.length > 1) {
      value = value.slice(-1);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().slice(0, 6);
    if (/^[0-9a-zA-Z]+$/.test(pastedData)) {
      const digits = pastedData.split('');
      const newOtp = [...otp];
      digits.forEach((digit, idx) => {
        if (idx < 6) newOtp[idx] = digit;
      });
      setOtp(newOtp);
      const nextIndex = Math.min(digits.length, 5);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length < 6) {
      showToast('Please enter all 6 digits of the verification code', 'error');
      return;
    }
    if (!email) {
      showToast('Email address is missing. Please log in or register again.', 'error');
      return;
    }

    try {
      setLoading(true);
      const result = await verifyOtp(email, otpValue);
      showToast('Your account is verified and you are signed in.', 'success');
      const role = result?.data?.user?.role;
      navigate(role === 'admin' ? '/admin' : role === 'organizer' ? '/organizer' : '/dashboard', { replace: true });
    } catch (err) {
      showToast(err.message || 'OTP verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      showToast('Email address is missing', 'error');
      return;
    }

    try {
      setResending(true);
      await authApi.sendVerificationOtp(email);
      showToast('A new OTP has been sent to your email.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to resend OTP', 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-app text-ink flex flex-col justify-between transition-colors">
      {/* Top Header */}
      <header className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/assets/logo.png"
            alt="EventSphere"
            className="h-9 w-auto"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <span className="font-montserrat font-bold text-2xl tracking-tight text-ink">
            EventSphere
          </span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Main OTP Verification Form (Exact layout from Figma 4:5) */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full text-center">
          <h1 className="font-redhat font-normal text-3xl sm:text-4xl text-ink mb-4">
            Verify OTP sent to your mail
          </h1>

          {email && (
            <p className="text-sm text-muted mb-10">
              We sent a 6-digit code to <span className="font-semibold text-ink dark:text-ink">{email}</span>
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* 6 OTP boxes (Matches Figma 17:168) */}
            <div
              className="flex justify-center items-center gap-3 sm:gap-4"
              onPaste={handlePaste}
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 sm:w-16 sm:h-20 text-center font-bold text-2xl sm:text-3xl bg-panel-muted text-ink border-2 border-transparent focus:border-black dark:focus:border-white rounded-lg focus:outline-none transition-all shadow-inner"
                />
              ))}
            </div>

            {/* Verify Button (Exact pill style from Figma 17:170) */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-extrabold text-xl px-12 py-4 rounded-full shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-w-[200px]"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Verify otp'}
              </button>
            </div>
          </form>

          {/* Resend OTP */}
          <div className="mt-8 text-sm text-muted">
            Didn't receive the email?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-ink font-semibold underline hover:opacity-80 disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>
        </div>
      </main>

      <footer className="p-6 text-center text-xs text-subtle">
        &copy; {new Date().getFullYear()} EventSphere. All rights reserved.
      </footer>
    </div>
  );
}
