import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EventCard from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeleton';
import { eventsApi } from '../api/eventsApi';
import { categories } from '../utils/events';

export default function AllEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = categories.find(([name]) => name === params.get('category'));
  const sort = params.get('sort') || 'date';
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  async function load() {
    setLoading(true);
    setFailed(false);
    try {
      const res = await eventsApi.getAll();
      setEvents(res.data.events);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  const query = search.trim().toLowerCase();
  const filtered = events
    .filter(
      (event) =>
        (!category || category[1].test(event.title + ' ' + event.description)) &&
        [event.title, event.venue, event.organizerId?.name].some((value) =>
          value?.toLowerCase().includes(query),
        ),
    )
    .sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      return new Date(a.eventDate) - new Date(b.eventDate);
    });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page">
        <div className="relative isolate overflow-hidden rounded-2xl bg-[#101014] px-5 py-8 text-white sm:p-10">
          <img
            src="/assets/confetti.webp"
            className="absolute inset-y-0 right-0 -z-20 h-full w-3/4 object-cover"
            alt=""
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#101014] from-25% to-black/20" />
          <h1 className="page-title">Explore events</h1>
          <label className="mt-6 flex max-w-lg items-center gap-3 rounded-xl bg-panel px-4 text-ink focus-within:ring-3 focus-within:ring-flare">
            <Search size={19} className="shrink-0 text-muted" />
            <input
              type="search"
              aria-label="Search events"
              value={search}
              onChange={(e) => update('search', e.target.value)}
              placeholder="Search events, venues or organizers"
              className="min-w-0 flex-1 py-3.5 text-sm focus:outline-none max-[400px]:text-xs"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['All', ...categories.map(([name]) => name)].map((name) => (
              <button
                key={name}
                onClick={() => update('category', name === 'All' ? '' : name)}
                aria-pressed={name === (category?.[0] || 'All')}
                className="press rounded-full px-3.5 py-2 text-sm font-semibold text-muted hover:bg-panel-muted aria-pressed:bg-ink aria-pressed:text-app"
              >
                {name}
              </button>
            ))}
          </div>
          <select
            className="input w-auto py-2"
            aria-label="Sort events"
            value={sort}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="date">Date (earliest first)</option>
            <option value="price-low">Price (low to high)</option>
            <option value="price-high">Price (high to low)</option>
          </select>
        </div>
        {loading ? (
          <div className="event-grid">
            {[1, 2, 3, 4].map((i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : failed ? (
          <div className="empty" role="alert">
            Couldn’t load events.
            <button onClick={load} className="btn-alt">
              Try again
            </button>
          </div>
        ) : filtered.length ? (
          <div className="event-grid">
            {filtered.map((ev) => (
              <EventCard key={ev._id} event={ev} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <SearchX />
            <h2 className="text-lg font-semibold">
              {events.length ? 'No matching events' : 'No events available yet'}
            </h2>
            {events.length > 0 && (
              <button className="text-link" onClick={() => setParams({})}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
