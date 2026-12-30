import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Brand from './Brand';

export default function Footer() {
  const { isAuthenticated } = useAuth();
  return (
    <footer className="mt-8 border-t border-outline bg-panel">
      <div className="wrap flex flex-col items-center justify-between gap-6 py-9 md:flex-row">
        <Brand />
        <nav
          aria-label="Footer"
          className="flex flex-wrap justify-center gap-6 text-sm font-medium text-muted"
        >
          <Link to="/events" className="hover:text-brand">
            Explore events
          </Link>
          {isAuthenticated ? (
            <Link to="/profile" className="hover:text-brand">
              Account settings
            </Link>
          ) : (
            <>
              <Link to="/register?role=organizer" className="hover:text-brand">
                For organizers
              </Link>
              <Link to="/login" className="hover:text-brand">
                Log in
              </Link>
            </>
          )}
        </nav>
        <small className="text-subtle">© {new Date().getFullYear()} EventSphere</small>
      </div>
    </footer>
  );
}
