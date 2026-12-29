import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ThemeToggle from '../components/ThemeToggle';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // 'user' or 'organizer'
  const [showPassword, setShowPassword] = useState(false);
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
      navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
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

      {/* Main Split Layout */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Form (Matches Figma 4:2) */}
          <div className="w-full max-w-lg mx-auto lg:mx-0">
            <h1 className="font-montserrat font-bold text-3xl sm:text-4xl text-ink mb-8">
              Create account
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-muted mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full px-5 py-4 bg-panel border border-[rgba(130,130,130,0.5)] dark:border-outline rounded-xl text-base text-ink placeholder-[#acacac] focus:outline-none focus:ring-2 focus:ring-[#2b293d] dark:focus:ring-zinc-400 transition"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-muted mb-2">
                  E-mail Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your e-mail"
                  required
                  className="w-full px-5 py-4 bg-panel border border-[rgba(130,130,130,0.5)] dark:border-outline rounded-xl text-base text-ink placeholder-[#acacac] focus:outline-none focus:ring-2 focus:ring-[#2b293d] dark:focus:ring-zinc-400 transition"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-muted mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                    className="w-full px-5 py-4 bg-panel border border-[rgba(130,130,130,0.5)] dark:border-outline rounded-xl text-base text-ink placeholder-[#acacac] focus:outline-none focus:ring-2 focus:ring-[#2b293d] dark:focus:ring-zinc-400 pr-12 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle hover:text-muted dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Role Selector (User / Organizer) */}
              <div>
                <label className="block text-sm font-medium text-muted mb-2">
                  Role
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('user')}
                    className={`flex-1 py-3 px-6 rounded-xl font-medium text-sm transition-all border ${
                      role === 'user'
                        ? 'bg-[#2b293d] text-white border-[#2b293d] shadow-sm'
                        : 'bg-panel-muted text-muted dark:text-muted border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    User
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('organizer')}
                    className={`flex-1 py-3 px-6 rounded-xl font-medium text-sm transition-all border ${
                      role === 'organizer'
                        ? 'bg-[#2b293d] text-white border-[#2b293d] shadow-sm'
                        : 'bg-panel-muted text-muted dark:text-muted border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    Organizer
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[60px] bg-[#2b293d] hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-bold text-lg rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Create Account'}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-muted">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-ink font-semibold hover:underline"
              >
                Log In
              </Link>
            </p>
          </div>

          {/* Right Visual Container (Exact Figma graphic 4:2, 4:3) */}
          <div className="hidden lg:flex flex-col items-center justify-center relative">
            <div className="relative w-full max-w-lg aspect-4/3 rounded-[40px] overflow-hidden shadow-2xl bg-[#0e0e11] border border-zinc-800">
              <img
                src="/assets/auth-branding.png"
                alt="EventSphere Branding"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/assets/default-event.png';
                }}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer bottom note */}
      <footer className="p-6 text-center text-xs text-subtle">
        &copy; {new Date().getFullYear()} EventSphere. All rights reserved.
      </footer>
    </div>
  );
}
