import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, LogOut, Settings, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import Brand from './Brand';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState('');
  const header = useRef(null);
  const trigger = useRef(null);
  const toggle = (event, menu) => {
    trigger.current = event.currentTarget;
    setOpen((current) => (current === menu ? '' : menu));
  };
  const close = () => setOpen('');
  useEffect(() => setOpen(''), [location]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e) => {
      if (e.key === 'Escape') {
        close();
        trigger.current?.focus();
      } else if (!header.current?.contains(e.target)) close();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, [open]);

  const items = isAuthenticated
    ? [
        user.role === 'user' ? ['/dashboard', 'My bookings'] : ['/' + user.role, 'Dashboard'],
        ['/events', 'Events'],
        ...(user.role === 'organizer' ? [['/organizer/create-event', 'Create event']] : []),
      ]
    : [
        ['/welcome', 'Discover'],
        ['/welcome#how', 'How it works'],
        ['/welcome#organizers', 'For organizers'],
      ];
  const links = items.map(([url, label]) => {
    const active = url === location.pathname + location.hash;
    return (
      <Link
        key={url}
        to={url}
        onClick={close}
        aria-current={active ? 'page' : undefined}
        className={`relative py-2 text-sm font-semibold hover:text-brand ${active ? 'text-ink after:absolute after:inset-x-0 after:bottom-0 after:mx-auto after:h-0.5 after:rounded-full after:bg-flare max-lg:after:hidden' : 'text-muted'}`}
      >
        {label}
      </Link>
    );
  });
  const account = isAuthenticated ? (
    <>
      <p className="truncate px-3 py-2 text-xs text-muted">{user.email}</p>
      <Link
        className="flex items-center gap-2 rounded-lg p-3 hover:bg-panel-muted"
        to="/profile"
        onClick={close}
      >
        <Settings size={17} />
        Account settings
      </Link>
      <button
        className="flex w-full items-center gap-2 rounded-lg p-3 text-rose-700 hover:bg-panel-muted dark:text-rose-300"
        onClick={async () => {
          close();
          navigate('/welcome', { replace: true });
          await logout();
        }}
      >
        <LogOut size={17} />
        Sign out
      </button>
    </>
  ) : (
    <Link to="/login" className="btn-alt">
      Log in
    </Link>
  );

  return (
    <header ref={header} className="sticky top-0 z-40 bg-app/95 backdrop-blur-lg">
      <div className="wrap relative flex h-18 items-center justify-between gap-2 sm:h-21">
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {links}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          {isAuthenticated && location.pathname !== '/events' && (
            <Link
              to="/events"
              aria-label="Search events"
              className="hidden rounded-xl p-2.5 hover:bg-panel-muted sm:block"
            >
              <Search size={19} />
            </Link>
          )}
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              onClick={(event) => toggle(event, 'account')}
              aria-controls="account-links"
              aria-expanded={open === 'account'}
              aria-label="Account menu"
              className="hidden items-center gap-2 rounded-full lg:flex"
            >
              <span className="grid size-10 place-items-center rounded-full bg-brand/10 font-bold text-brand">
                {user.name?.[0]?.toUpperCase() || 'E'}
              </span>
              <ChevronDown
                className={`transition-transform duration-200 ${open === 'account' ? 'rotate-180' : ''}`}
                size={16}
              />
            </button>
          ) : (
            <>
              <Link to="/login" className="mx-2 hidden text-sm font-semibold hover:text-brand sm:block">
                Log in
              </Link>
              <Link to="/register" className="btn rounded-full px-4 py-2.5 max-[410px]:hidden sm:px-5">
                Get started <ArrowUpRight size={16} />
              </Link>
            </>
          )}
          <button
            aria-label="Navigation menu"
            aria-expanded={open === 'mobile'}
            onClick={(event) => toggle(event, 'mobile')}
            aria-controls="navigation-links"
            className="nav-toggle grid size-11 place-items-center rounded-full hover:bg-panel-muted lg:hidden"
          >
            <span aria-hidden="true" />
          </button>
        </div>
        {isAuthenticated && (
          <div
            id="account-links"
            inert={open !== 'account'}
            className="menu-popover absolute top-full right-12 hidden w-64 p-2 text-sm font-medium lg:block"
          >
            {account}
          </div>
        )}
        <nav
          aria-label="Mobile"
          id="navigation-links"
          inert={open !== 'mobile'}
          className="menu-popover absolute inset-x-4 top-full flex max-h-[78dvh] flex-col gap-2 overflow-auto p-4 text-sm font-medium lg:hidden"
        >
          {links}
          <hr className="border-outline" />
          {account}
          {!isAuthenticated && (
            <Link to="/register" className="btn">
              Get started
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
