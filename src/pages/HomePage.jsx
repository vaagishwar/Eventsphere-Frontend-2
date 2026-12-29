import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar onSearch={setSearchTerm} searchValue={searchTerm} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-12 pb-16 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto">
          {/* Logo Badge in Hero */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-3">
              <img
                src="/assets/logo.png"
                alt="EventSphere Logo"
                className="w-14 h-14 object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <span className="font-montserrat font-bold text-3xl sm:text-4xl text-ink">
                EventSphere
              </span>
            </div>
          </div>

          {/* Hero Headline (Exact text from Figma 1:2) */}
          <h1 className="font-medium text-2xl sm:text-3xl lg:text-[32px] leading-snug sm:leading-relaxed text-ink max-w-3xl mx-auto mb-8 font-montserrat">
            The all-in-one platform for effortless event management, ticketing, and
            attendee engagement.
          </h1>

          {/* Large Hero Search Bar (Exact pill style from Figma 5:166) */}
          <form
            onSubmit={handleHeroSearch}
            className="max-w-md mx-auto mb-16 px-4"
          >
            <div className="relative flex items-center">
              <div className="absolute left-5 text-subtle pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events..."
                className="w-full h-[62px] pl-14 pr-6 bg-panel border border-outline rounded-full text-base text-ink placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 shadow-sm transition-all"
              />
            </div>
          </form>

          {/* Upcoming Events Section Header */}
          <div className="flex items-center justify-between mb-8 text-left border-b border-outline pb-4">
            <div>
              <h2 className="font-bold text-2xl sm:text-3xl text-ink">
                Upcoming events
              </h2>

              {/* Location Selector (Pondicherry ↕ from Figma 5:807) */}
              <p className="mt-2 text-sm text-muted">Sign in to browse approved upcoming events.</p>
            </div>

            {/* "view all" link from Figma */}
            <Link
              to="/events"
              className="text-[#004ac6] dark:text-blue-400 hover:underline font-medium text-base"
            >
              view all
            </Link>
          </div>

          {/* Events Horizontal Scroll / Grid (Matches exact Figma Cards 5:306, 17:88...) */}
          <div className="rounded-2xl border border-dashed border-outline py-12 text-center text-muted dark:border-outline">
            <p>Event listings are available after you sign in.</p>
            <Link to="/login" className="mt-4 inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-brand dark:text-slate-950">Sign in to explore</Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
