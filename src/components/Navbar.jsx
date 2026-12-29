import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, User as UserIcon, LogOut, Settings, PlusCircle, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ onSearch, searchValue = '' }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchValue);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(localSearch);
    } else {
      navigate(`/events?search=${encodeURIComponent(localSearch)}`);
    }
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate('/');
  };

  const role = user?.role || 'user';

  return (
    <header className="sticky top-0 z-40 bg-app/95 backdrop-blur-md border-b border-outline transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/assets/logo.png"
              alt="EventSphere"
              className="h-9 w-auto object-contain transform group-hover:scale-105 transition-transform"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <span className="font-montserrat font-bold text-2xl tracking-tight text-ink">
              EventSphere
            </span>
          </Link>

          {/* Search bar (Center) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-md mx-4 items-center"
          >
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-subtle">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  if (onSearch) onSearch(e.target.value);
                }}
                placeholder="Search events..."
                className="w-full pl-10 pr-4 py-2.5 bg-panel border border-outline rounded-full text-sm text-ink placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 transition-all"
              />
            </div>
          </form>

          {/* Nav Items (Right) */}
          <nav className="hidden lg:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                {role === 'organizer' ? (
                  <>
                    <Link
                      to="/organizer"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/organizer'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/events"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/events'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Events
                    </Link>
                    <Link
                      to="/organizer/create-event"
                      className="inline-flex items-center gap-1.5 bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-sm"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Create event
                    </Link>
                  </>
                ) : role === 'admin' ? (
                  <>
                    <Link
                      to="/admin"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/admin'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/events"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/events'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Events
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/dashboard"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/dashboard'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      My bookings
                    </Link>
                    <Link
                      to="/events"
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === '/events'
                          ? 'text-ink font-semibold'
                          : 'text-muted hover:text-black dark:hover:text-white'
                      }`}
                    >
                      All Events
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/events"
                  className="text-sm font-medium text-muted hover:text-black dark:hover:text-white transition-colors"
                >
                  All Events
                </Link>
                <Link
                  to="/login"
                  className="text-sm font-medium text-muted hover:text-black dark:hover:text-white transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}

            {/* Dark / Light Mode Toggle */}
            <ThemeToggle />

            {/* Profile Avatar or Get Started Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-zinc-400 transition"
                  aria-label="User menu"
                >
                  <img
                    src="/assets/avatar.png"
                    alt={user?.name || 'User'}
                    className="w-10 h-10 rounded-full border border-outline object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.name || 'User');
                    }}
                  />
                </button>

                {profileOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-panel rounded-2xl shadow-xl border border-outline py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onMouseLeave={() => setProfileOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-outline">
                      <p className="text-sm font-semibold text-ink truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {user?.email}
                      </p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-panel-muted text-muted dark:text-muted">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-muted dark:text-muted hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      <Settings className="w-4 h-4 text-subtle" />
                      Account Settings
                    </Link>

                    {role === 'organizer' && (
                      <Link
                        to="/organizer"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-muted dark:text-muted hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      >
                        <UserIcon className="w-4 h-4 text-subtle" />
                        Organizer Dashboard
                      </Link>
                    )}

                    {role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-muted dark:text-muted hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      >
                        <UserIcon className="w-4 h-4 text-subtle" />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/register"
                className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-bold text-sm px-6 py-2.5 rounded-full transition-all shadow-sm"
              >
                Get Started
              </Link>
            )}
          </nav>

          {/* Mobile hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-muted dark:text-muted"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-outline flex flex-col gap-3">
            <form onSubmit={handleSearchSubmit} className="mb-2">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full px-4 py-2 bg-zinc-100 dark:bg-panel border border-outline rounded-full text-sm"
              />
            </form>

            <Link
              to="/events"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium py-1.5"
            >
              All Events
            </Link>

            {isAuthenticated ? (
              <>
                {role === 'user' && <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5"
                >
                  My Bookings
                </Link>}
                {role === 'organizer' && (
                  <>
                    <Link
                      to="/organizer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-sm font-medium py-1.5"
                    >
                      Organizer Dashboard
                    </Link>
                    <Link
                      to="/organizer/create-event"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-sm font-medium py-1.5 font-semibold text-ink"
                    >
                      + Create Event
                    </Link>
                  </>
                )}
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium py-1.5"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium py-1.5"
                >
                  Account Settings
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-sm font-medium py-1.5 text-rose-600 text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-semibold border border-outline dark:border-outline rounded-full"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-semibold bg-black text-white dark:bg-white dark:text-black rounded-full"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
