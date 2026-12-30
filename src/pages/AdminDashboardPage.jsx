import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, CalendarCheck, IndianRupee, Check, Eye, RefreshCw } from 'lucide-react';
import { money } from '../utils/events';
import Navbar from '../components/Navbar';
import EventConfirmation from '../components/EventConfirmation';
import Footer from '../components/Footer';
import EventImage from '../components/EventImage';
import StatCard from '../components/StatCard';
import { StatCardSkeleton } from '../components/Skeleton';
import { eventsApi } from '../api/eventsApi';
import { useToast } from '../components/Toast';
import { adminApi } from '../api';

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const [res, stats] = await Promise.all([eventsApi.getAll(), adminApi.getAnalytics()]);
      const allEvents = res?.data?.events || [];
      setEvents(allEvents);
      setAnalytics(stats?.data || null);
    } catch (err) {
      setError(err.message || 'Could not load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const [review, setReview] = useState(null);
  const handleApprove = async (eventId) => {
    try {
      setApprovingId(eventId);
      const result = await eventsApi.approve(eventId);
      setEvents((current) =>
        current.map((event) =>
          event._id === eventId ? result?.data?.event || { ...event, isApproved: true } : event,
        ),
      );
      showToast('Event approved successfully!', 'success');
      // Refresh list
      await fetchEvents();
    } catch (err) {
      showToast(err.message || 'Failed to approve event', 'error');
    } finally {
      setApprovingId(null);
    }
  };

  // Split into approved and pending
  const visibleEvents = useMemo(
    () =>
      events
        .filter((event) => filter === 'all' || (filter === 'pending' ? !event.isApproved : event.isApproved))
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
    [events, filter],
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page">
        <header>
          <p className="eyebrow">Administration</p>
          <h1 className="page-title">Platform overview</h1>
        </header>
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm"
          >
            {error}
            <button onClick={fetchEvents} className="text-link">
              Try again
            </button>
          </div>
        )}
        <div className="metrics">
          {loading ? (
            [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total users" value={analytics?.totalUsers ?? '—'} icon={Users} />
              <StatCard label="Organizers" value={analytics?.totalOrganizers ?? '—'} icon={UserCheck} />
              <StatCard label="Active events" value={analytics?.activeEvents ?? '—'} icon={CalendarCheck} />
              <StatCard
                label="Revenue MTD"
                value={analytics ? money(analytics.totalRevenueMtd) : '—'}
                icon={IndianRupee}
              />
            </>
          )}
        </div>
        <section className="surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline p-5 sm:p-6">
            <div>
              <h2 className="text-xl font-bold">Event review</h2>
              {analytics && (
                <p className="mt-1 text-sm text-muted">{analytics.pendingEvents} awaiting approval</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter events"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="input w-auto py-2"
              >
                <option value="all">All events</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
              </select>
              <button
                onClick={fetchEvents}
                disabled={loading}
                className="icon-btn"
                aria-label="Refresh events"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
          <div className="divide-y divide-outline">
            {loading ? (
              <p className="p-8 text-center text-muted" role="status">
                Loading events…
              </p>
            ) : visibleEvents.length ? (
              visibleEvents.map((ev) => {
                const past = new Date(ev.eventDate) <= new Date();
                return (
                  <article
                    key={ev._id}
                    className="grid items-center gap-4 p-5 hover:bg-panel-muted/40 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <EventImage src={ev.banner} className="size-14 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold">{ev.title}</h3>
                        <p className="mt-1 truncate text-sm text-muted">{ev.organizerId?.name}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted md:max-lg:row-start-2">
                      <span>
                        {new Date(ev.eventDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${ev.isApproved ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'}`}
                      >
                        {ev.isApproved ? 'Approved' : past ? 'Expired' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 md:max-lg:row-span-2 md:max-lg:row-start-1 md:max-lg:col-start-2 lg:w-56">
                      <Link to={'/events/' + ev._id} className="btn-alt px-3 py-2">
                        <Eye size={16} />
                        View
                      </Link>
                      {!ev.isApproved && !past && (
                        <button
                          onClick={() => setReview(ev)}
                          disabled={!!approvingId}
                          className="btn px-3 py-2"
                        >
                          <Check size={16} />
                          {approvingId === ev._id ? 'Saving…' : 'Approve'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              !error && <p className="p-10 text-center text-muted">No events match this filter.</p>
            )}
          </div>
        </section>
      </main>
      {review && (
        <EventConfirmation
          action="approve"
          event={review}
          onCancel={() => setReview(null)}
          onConfirm={(event) => handleApprove(event._id)}
        />
      )}
      <Footer />
    </div>
  );
}
