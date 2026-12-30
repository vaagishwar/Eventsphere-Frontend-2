import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { destination } from '../utils/destination';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { authApi } from '../api/authApi';
import AuthLayout, { Submit } from '../components/AuthLayout';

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
      navigate(destination(role, location.state?.from), { replace: true });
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
    <AuthLayout
      title="Check your email"
      description={
        email
          ? 'Enter the six-digit code we sent to ' + email
          : 'Return to registration to request a verification code.'
      }
    >
      {email && (
        <>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  aria-label={'Digit ' + (i + 1)}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  className="input h-14 px-0 text-center text-xl font-bold sm:text-2xl"
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                />
              ))}
            </div>
            <Submit loading={loading}>Verify code</Submit>
          </form>
          <p className="my-5 text-sm text-muted">
            No email yet?{' '}
            <button className="text-link" onClick={handleResend} disabled={resending}>
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          </p>
        </>
      )}
      <Link to="/register" className="text-link" state={location.state}>
        Back to registration
      </Link>
    </AuthLayout>
  );
}
