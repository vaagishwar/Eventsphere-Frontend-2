import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, CalendarCheck, DollarSign, Check, Eye, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatCard from '../components/StatCard';
import { StatCardSkeleton, TableRowSkeleton } from '../components/Skeleton';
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

  const handleApprove = async (eventId) => {
    try {
      setApprovingId(eventId);
      const result = await eventsApi.approve(eventId);
      setEvents((current) => current.map((event) => event._id === eventId ? result?.data?.event || { ...event, isApproved: true } : event));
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
  const visibleEvents = useMemo(() => events.filter((event) => filter === 'all' || (filter === 'pending' ? !event.isApproved : event.isApproved)).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)), [events, filter]);
  const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Title */}
        <div>
          <h1 className="font-montserrat font-bold text-3xl sm:text-4xl text-ink">
            Dashboard
          </h1>
          <p className="text-sm text-muted mt-1">
            Platform-wide overview, event verification, and system analytics.
          </p>
        </div>

        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">{error}<button onClick={fetchEvents} className="font-semibold underline">Retry</button></div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Total Users"
                value={analytics?.totalUsers ?? '—'}
                icon={Users}
              />
              <StatCard
                label="Total Organizers"
                value={analytics?.totalOrganizers ?? '—'}
                icon={UserCheck}
              />
              <StatCard
                label="Active Events"
                value={analytics?.activeEvents ?? '—'}
                icon={CalendarCheck}
              />
              <StatCard
                label="Total Revenue (MTD)"
                value={analytics ? money(analytics.totalRevenueMtd) : '—'}
                icon={DollarSign}
              />
            </>
          )}
        </div>

        <section className="border border-outline rounded-2xl bg-panel overflow-hidden shadow-sm">
            <div className="p-6 border-b border-outline flex items-center justify-between">
              <div><h2 className="font-semibold text-lg text-ink">Event review</h2><p className="mt-1 text-sm text-muted">{analytics?.pendingEvents ?? 0} awaiting approval</p></div>
              <div className="flex items-center gap-2"><select aria-label="Filter events" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-outline bg-panel px-3 py-2 text-sm dark:border-outline dark:bg-panel-muted"><option value="all">All events</option><option value="pending">Pending</option><option value="approved">Approved</option></select><button onClick={fetchEvents} className="rounded-lg border border-outline p-2 dark:border-outline" aria-label="Refresh events"><RefreshCw className="h-4 w-4" /></button></div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-outline text-[11px] font-bold text-subtle dark:text-muted uppercase tracking-wider bg-panel-muted/50">
                    <th className="py-3 px-6">Event Name</th>
                    <th className="py-3 px-6">Organizer</th>
                    <th className="py-3 px-6">Proposed Date</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {loading ? (
                    [1, 2, 3].map((i) => <TableRowSkeleton key={i} />)
                  ) : visibleEvents.length > 0 ? (
                    visibleEvents.slice(0, 20).map((ev) => {
                      const orgName =
                        typeof ev.organizerId === 'object' && ev.organizerId?.name
                          ? ev.organizerId.name
                          : 'Organizer';
                      const dateStr = ev.eventDate
                        ? new Date(ev.eventDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'TBA';

                      return (
                        <tr
                          key={ev._id}
                          className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                        >
                          <td className="py-4 px-6">
                            <p className="font-semibold text-ink truncate max-w-xs">
                              {ev.title}
                            </p>
                            <span className="text-xs text-subtle">ID: #{ev._id?.slice(-6)}</span>
                          </td>
                          <td className="py-4 px-6 text-muted font-medium truncate max-w-[150px]">
                            {orgName}
                          </td>
                          <td className="py-4 px-6 text-muted">
                            {dateStr}
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            {!ev.isApproved ? (
                              <button
                                onClick={() => handleApprove(ev._id)}
                                disabled={approvingId === ev._id}
                                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-xs transition disabled:opacity-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                                {approvingId === ev._id ? 'Approving...' : 'Approve'}
                              </button>
                            ) : (
                              <span className="inline-block text-xs text-emerald-600 dark:text-emerald-400 font-medium px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-full">
                                Approved
                              </span>
                            )}
                            <Link
                              to={`/events/${ev._id}`}
                              className="inline-flex items-center gap-1 text-xs text-muted dark:text-muted hover:text-black dark:hover:text-white font-medium p-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-subtle">
                        No events match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
