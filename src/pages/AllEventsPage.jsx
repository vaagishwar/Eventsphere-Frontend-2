import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EventCard from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeleton';
import { eventsApi } from '../api/eventsApi';

export default function AllEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
    }
  }, [location.search]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await eventsApi.getAll();
        const data = res?.data?.events || [];
        setEvents(data);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filtered = events
    .filter((ev) => {
      const q = searchTerm.toLowerCase();
      return (
        ev.title?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        (typeof ev.organizerId === 'object' && ev.organizerId?.name?.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price-high') return (b.price || 0) - (a.price || 0);
      return new Date(a.eventDate || 0) - new Date(b.eventDate || 0);
    });

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar onSearch={setSearchTerm} searchValue={searchTerm} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Page Header & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline pb-6">
          <div>
            <h1 className="font-montserrat font-bold text-3xl text-ink">
              All Events
            </h1>
            <p className="text-sm text-muted mt-1">
              Explore upcoming concerts, conferences, tech fests, and cultural events.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter events..."
                className="pl-9 pr-4 py-2 text-sm bg-panel-muted border border-outline rounded-full focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 w-48 sm:w-64"
              />
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-subtle" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm bg-panel-muted border border-outline rounded-full px-3 py-2 text-muted dark:text-muted focus:outline-none"
              >
                <option value="date">Upcoming Date</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* 5-Column Grid (Matches Figma 8:1116) */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-items-center">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-items-center">
            {filtered.map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <Filter className="w-12 h-12 text-zinc-300 dark:text-muted mx-auto mb-3" />
            <h3 className="font-semibold text-lg text-ink dark:text-ink">
              No matching events
            </h3>
            <p className="text-sm text-muted mt-1">
              Try adjusting your search terms or filters.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
