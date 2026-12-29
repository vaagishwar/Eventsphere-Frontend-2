import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Calendar, Users, DollarSign, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatCard from '../components/StatCard';
import EventCard from '../components/EventCard';
import { StatCardSkeleton, EventCardSkeleton } from '../components/Skeleton';
import { eventsApi } from '../api/eventsApi';
import { organizerApi } from '../api';
import { useToast } from '../components/Toast';

export default function OrganizerDashboardPage() {
  const [events, setEvents] = useState([]);
  const [eventMetrics, setEventMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEvents: 0,
    requestedEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const { showToast } = useToast();

  const deleteEvent = async (event) => {
    if (!window.confirm(`Delete “${event.title}”? Events with payment orders or confirmed bookings cannot be deleted.`)) return;
    try {
      await eventsApi.delete(event._id);
      setEvents((current) => current.filter((item) => item._id !== event._id));
      setStats((current) => ({ ...current, totalEvents: Math.max(0, current.totalEvents - 1), requestedEvents: Math.max(0, current.requestedEvents - (event.isApproved ? 0 : 1)) }));
      showToast('Event deleted.', 'success');
    } catch (error) { showToast(error.message || 'Could not delete this event.', 'error'); }
  };

  useEffect(() => {
    const fetchOrganizerEvents = async () => {
      try {
        setLoading(true);
        const res = await eventsApi.getAll();
        const myEvents = res?.data?.events || [];
        setEvents(myEvents);

        const analytics = await Promise.all(myEvents.map(async (event) => {
          try { return [event._id, (await organizerApi.getEventAnalytics(event._id))?.data]; } catch { return [event._id, null]; }
        }));
        const metricMap = Object.fromEntries(analytics);
        setEventMetrics(metricMap);
        const bookingsCount = analytics.reduce((sum, [, item]) => sum + (item?.totalBookings || 0), 0);
        const revenueSum = analytics.reduce((sum, [, item]) => sum + (item?.revenue || 0), 0);

        setStats({
          totalEvents: myEvents.length,
          requestedEvents: myEvents.filter((e) => !e.isApproved).length,
          totalBookings: bookingsCount,
          totalRevenue: revenueSum,
        });
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizerEvents();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-12">
        {/* Header with Title and Create Event */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-montserrat font-bold text-3xl sm:text-4xl text-ink">
              Dashboard
            </h1>
            <p className="text-sm text-muted mt-1">
              Manage your organized events, view attendee analytics, and track revenue.
            </p>
          </div>

          <Link
            to="/organizer/create-event"
            className="inline-flex items-center gap-2 bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-semibold text-sm px-6 py-3 rounded-full transition-all shadow-md self-start sm:self-auto"
          >
            <PlusCircle className="w-5 h-5" />
            Create event
          </Link>
        </div>

        {/* 4 Stat Cards (Matches Figma 8:1115) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Total Events"
                value={stats.totalEvents}
                icon={Calendar}
              />
              <StatCard
                label="Requested Events"
                value={stats.requestedEvents}
                icon={Clock}
                subtext="Pending approval"
              />
              <StatCard
                label="Total Bookings"
                value={stats.totalBookings}
                icon={Users}
              />
              <StatCard
                label="Paid Revenue"
                value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(stats.totalRevenue)}
                icon={DollarSign}
              />
            </>
          )}
        </div>

        {/* Section: My Events (Matches Figma 8:1115) */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-montserrat font-bold text-2xl text-ink">
              My Events
            </h2>
            <span className="text-xs text-muted font-medium">
              Showing {events.length} event{events.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {events.map((ev) => (
                <EventCard key={ev._id} event={ev} isOrganizerView={true} totalSold={Math.max(0, (ev.totalSeats || 0) - (ev.availableSeats || 0))} revenue={eventMetrics[ev._id] ? eventMetrics[ev._id].revenue : null} onDelete={deleteEvent} />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-outline rounded-2xl p-12 text-center bg-panel-muted/50">
              <Calendar className="w-12 h-12 text-zinc-300 dark:text-muted mx-auto mb-3" />
              <h3 className="font-semibold text-lg text-ink dark:text-ink mb-1">
                No events created yet
              </h3>
              <p className="text-sm text-muted mb-6">
                Start by creating your first event to start accepting ticket bookings.
              </p>
              <Link
                to="/organizer/create-event"
                className="inline-flex items-center gap-2 bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-semibold text-sm px-6 py-2.5 rounded-full transition"
              >
                <PlusCircle className="w-4 h-4" />
                Create your first event
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
