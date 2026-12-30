import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Ticket, ArrowLeft, Share2, Pencil, AlertCircle } from 'lucide-react';
import EventImage from '../components/EventImage';
import { dateTime, money } from '../utils/events';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { EventDetailSkeleton } from '../components/Skeleton';
import { eventsApi } from '../api/eventsApi';
import { organizerApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        setLoading(true);
        const res = await eventsApi.getById(id);
        const eventData = res?.data?.event;
        setEvent(eventData);

        setAnalytics(null);
        if (user?.role === 'organizer' && eventData) {
          try {
            const anRes = await organizerApi.getEventAnalytics(id);
            setAnalytics(anRes?.data);
          } catch {
            // Organizer analytics endpoint may not be accessible or empty
          }
        }
      } catch (err) {
        setEvent(null);
        showToast(err.message || 'Failed to load event details', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEventData();
    }
  }, [id, user, showToast]);

  const ended = new Date(event?.eventDate) <= new Date();
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + '/events/' + id);
      showToast('Event link copied.', 'success');
    } catch {
      showToast('Could not copy the link. Copy the address from your browser.', 'error');
    }
  };
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {loading ? (
        <EventDetailSkeleton />
      ) : !event ? (
        <main className="page">
          <div className="empty">
            <AlertCircle />
            This event is unavailable.
            <Link className="btn-alt" to="/events">
              Back to events
            </Link>
          </div>
        </main>
      ) : (
        <main className="page">
          <div className="flex items-center justify-between">
            <button
              className="text-link"
              onClick={() => (window.history.state?.idx ? navigate(-1) : navigate('/events'))}
            >
              <ArrowLeft size={17} />
              Back
            </button>
            <button className="btn-alt py-2" onClick={copyLink}>
              <Share2 size={16} />
              Share
            </button>
          </div>
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.9fr)_minmax(320px,1fr)]">
            <section className="min-w-0">
              <EventImage src={event.banner} className="mb-7 aspect-[2] w-full rounded-2xl object-cover" />
              <h1 className="page-title">{event.title}</h1>
              {event.organizerId?.name && (
                <p className="mt-3 break-words text-muted">
                  Organized by <strong className="text-ink">{event.organizerId.name}</strong>
                </p>
              )}
              <h2 className="mt-7 border-t border-outline pt-7 text-xl font-bold">About this event</h2>
              <p className="mt-3 leading-relaxed break-words whitespace-pre-line text-muted">
                {event.description || 'No description available.'}
              </p>
            </section>
            <aside className="panel space-y-5 lg:sticky lg:top-26">
              <h2 className="text-xl font-bold">Event details</h2>
              {[
                [Calendar, 'Date and time', dateTime(event.eventDate)],
                [MapPin, 'Venue', event.venue],
                [Users, 'Seats available', event.availableSeats + ' of ' + event.totalSeats],
              ].map(([Icon, label, value]) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={19} className="mt-1 shrink-0 text-brand" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{label}</p>
                    <p className="font-semibold break-words">{value}</p>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-outline pt-5">
                Per ticket <strong className="text-2xl">{money(event.price)}</strong>
              </div>
              {user.role === 'user' ? (
                ended || !event.availableSeats ? (
                  <button className="btn-alt w-full" disabled>
                    {ended ? 'Event ended' : 'Sold out'}
                  </button>
                ) : (
                  <Link className="btn w-full" to={'/events/' + event._id + '/book'}>
                    <Ticket size={18} />
                    Book tickets
                  </Link>
                )
              ) : (
                <p className="rounded-xl bg-panel-muted p-3 text-center text-sm font-semibold">
                  {event.isApproved ? 'Approved' : 'Pending approval'}
                </p>
              )}
              {user.role === 'organizer' && (
                <Link className="btn-alt w-full" to={'/organizer/events/' + event._id + '/edit'}>
                  <Pencil size={16} />
                  Edit event
                </Link>
              )}
            </aside>
          </div>
          {user.role === 'organizer' && (
            <section className="panel">
              <h2 className="section-title">Booking activity</h2>
              {!analytics ? (
                <p className="mt-4 text-muted">Analytics are unavailable.</p>
              ) : (
                <>
                  <dl className="my-6 grid grid-cols-2 gap-4 rounded-xl bg-panel-muted p-5 sm:grid-cols-4">
                    {[
                      ['Bookings', analytics.totalBookings],
                      ['Confirmed', analytics.confirmedBookings],
                      ['Paid revenue', money(analytics.revenue)],
                      ['Seat fill rate', analytics.fillRate + '%'],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-sm text-muted">{label}</dt>
                        <dd className="text-xl font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <h3 className="text-lg font-bold">Recent bookings</h3>
                  {analytics.recentBookings?.length ? (
                    analytics.recentBookings.map((b) => (
                      <div
                        className="mt-3 flex flex-wrap justify-between gap-3 border-t border-outline pt-3 text-sm"
                        key={b._id}
                      >
                        <strong>{b.userId?.name || 'Attendee unavailable'}</strong>
                        <span>
                          {b.quantity} × ticket · {money(b.amount)}
                        </span>
                        <span className="capitalize">
                          {b.bookingStatus} · {b.paymentStatus}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="mt-2 text-muted">No bookings yet.</p>
                  )}
                </>
              )}
            </section>
          )}
        </main>
      )}
      <Footer />
    </div>
  );
}
