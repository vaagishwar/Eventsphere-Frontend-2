import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Calendar, Users, IndianRupee, Clock } from 'lucide-react';
import { money } from '../utils/events';
import Navbar from '../components/Navbar';
import EventConfirmation from '../components/EventConfirmation';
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
  const [failed, setFailed] = useState(false);
  const [stats, setStats] = useState({
    totalEvents: 0,
    requestedEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const { showToast } = useToast();

  const [deleting, setDeleting] = useState(null);
  const deleteEvent = async (event) => {
    try {
      await eventsApi.delete(event._id);
      setEvents((current) => current.filter((item) => item._id !== event._id));
      setStats((current) => ({
        ...current,
        totalEvents: Math.max(0, current.totalEvents - 1),
        requestedEvents: Math.max(0, current.requestedEvents - (event.isApproved ? 0 : 1)),
      }));
      showToast('Event deleted.', 'success');
    } catch (error) {
      showToast(error.message || 'Could not delete this event.', 'error');
    }
  };

  useEffect(() => {
    const fetchOrganizerEvents = async () => {
      try {
        setLoading(true);
        const res = await eventsApi.getAll();
        const myEvents = res?.data?.events || [];
        setEvents(myEvents);

        const analytics = await Promise.all(
          myEvents.map(async (event) => {
            try {
              return [event._id, (await organizerApi.getEventAnalytics(event._id))?.data];
            } catch {
              return [event._id, null];
            }
          }),
        );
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
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizerEvents();
  }, []);

  const complete = !failed && events.every((event) => eventMetrics[event._id]);
  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="page">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Organizer</p>
            <h1 className="page-title">Dashboard</h1>
            <p className="text-sm text-muted mt-1">Manage your events, bookings and ticket sales.</p>
          </div>

          <Link to="/organizer/create-event" className="btn">
            <PlusCircle className="w-5 h-5" />
            Create event
          </Link>
        </div>

        <div className="metrics">
          {loading ? (
            [1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total events" value={failed ? '—' : stats.totalEvents} icon={Calendar} />
              <StatCard label="Awaiting review" value={failed ? '—' : stats.requestedEvents} icon={Clock} />
              <StatCard label="Total bookings" value={complete ? stats.totalBookings : '—'} icon={Users} />
              <StatCard
                label="Paid revenue"
                value={!complete ? '—' : money(stats.totalRevenue)}
                icon={IndianRupee}
              />
            </>
          )}
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-2xl text-ink">My Events</h2>
            <span className="text-xs text-muted font-medium">
              {!loading && !complete && 'Some metrics are unavailable.'}
            </span>
          </div>

          {loading ? (
            <div className="event-grid">
              {[1, 2, 3, 4].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : failed ? (
            <div className="empty" role="alert">
              Couldn’t load events. Refresh to try again.
            </div>
          ) : events.length > 0 ? (
            <div className="event-grid">
              {events.map((ev) => (
                <EventCard
                  key={ev._id}
                  event={ev}
                  isOrganizerView={true}
                  totalSold={Math.max(0, (ev.totalSeats || 0) - (ev.availableSeats || 0))}
                  revenue={eventMetrics[ev._id] ? eventMetrics[ev._id].revenue : null}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-outline rounded-2xl p-12 text-center bg-panel-muted/50">
              <Calendar className="w-12 h-12 text-brand mx-auto mb-3" />
              <h3 className="font-semibold text-lg text-ink dark:text-ink mb-1">No events created yet</h3>
              <p className="text-sm text-muted mb-6">
                Submit your first event for approval to start selling tickets.
              </p>
              <Link to="/organizer/create-event" className="btn">
                <PlusCircle className="w-4 h-4" />
                Create your first event
              </Link>
            </div>
          )}
        </section>
      </main>

      {deleting && (
        <EventConfirmation
          action="delete"
          event={deleting}
          onCancel={() => setDeleting(null)}
          onConfirm={deleteEvent}
        />
      )}
      <Footer />
    </div>
  );
}
