import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-outline bg-app py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo.png"
              alt="EventSphere"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <span className="font-montserrat font-bold text-xl tracking-tight text-ink">
              EventSphere
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted">
            <Link to="/events" className="hover:text-black dark:hover:text-white transition">
              All Events
            </Link>
            <Link to="/register" className="hover:text-black dark:hover:text-white transition">
              Organizer Sign Up
            </Link>
            <Link to="/login" className="hover:text-black dark:hover:text-white transition">
              Sign In
            </Link>
            <a href="#contact" className="hover:text-black dark:hover:text-white transition">
              Contact
            </a>
          </div>

          <p className="text-xs text-subtle dark:text-muted">
            &copy; {new Date().getFullYear()} EventSphere Inc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
