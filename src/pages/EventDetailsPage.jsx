import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Ticket, ArrowLeft, Share2, ShieldCheck, AlertCircle } from 'lucide-react';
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

        // If current user is organizer or admin, fetch analytics & attendee list
        const isOwner =
          user?.role === 'admin' ||
          (user?.role === 'organizer' &&
            (eventData?.organizerId === user?._id ||
              eventData?.organizerId?._id === user?._id ||
              eventData?.organizerId === user?.id ||
              eventData?.organizerId?._id === user?.id));

        if (isOwner) {
          try {
            const anRes = await organizerApi.getEventAnalytics(id);
            setAnalytics(anRes?.data);
          } catch {
            // Organizer analytics endpoint may not be accessible or empty
          }
        }
      } catch (err) {
        showToast(err.message || 'Failed to load event details', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEventData();
    }
  }, [id, user]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Date TBA';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        weekday: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-app text-ink">
        <Navbar />
        <EventDetailSkeleton />
        <Footer />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col bg-app text-ink">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Event Not Found</h2>
          <p className="text-muted mb-6">
            The event you are looking for does not exist or has been removed.
          </p>
          <Link
            to="/events"
            className="bg-black text-white px-6 py-2.5 rounded-full font-semibold"
          >
            Back to Events
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isOwner =
    user?.role === 'admin' ||
    (user?.role === 'organizer' &&
      (event.organizerId === user?._id ||
        event.organizerId?._id === user?._id ||
        event.organizerId === user?.id ||
        event.organizerId?._id === user?.id));

  const bookedAttendees = analytics?.recentBookings || [];

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Back navigation */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-black dark:hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        {/* Big Rounded Hero Banner (Matches Figma 19:345) */}
        <div className="relative w-full h-[320px] sm:h-[420px] rounded-3xl overflow-hidden shadow-xl bg-zinc-900 mb-10">
          <img
            src={event.banner || '/assets/default-event.png'}
            alt={event.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/default-event.png';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Floating Pill on top right: Seats available */}
          <div className="absolute top-6 right-6 bg-panel/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-white/20 text-sm font-bold text-ink flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>
              {event.availableSeats}/{event.totalSeats} seat available
            </span>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Info (col-span-8) */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <div className="flex items-center justify-between gap-4 mb-2">
                <h1 className="font-montserrat font-bold text-3xl sm:text-4xl text-ink leading-tight">
                  {event.title}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    showToast('Event link copied to clipboard!', 'info');
                  }}
                  className="p-2.5 rounded-full border border-outline hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                  title="Share event"
                >
                  <Share2 className="w-4 h-4 text-muted dark:text-muted" />
                </button>
              </div>

              {/* Organizer */}
              <p className="text-sm font-medium text-muted">
                Organized by{' '}
                <span className="font-semibold text-ink dark:text-ink">
                  {typeof event.organizerId === 'object' && event.organizerId?.name
                    ? event.organizerId.name
                    : 'Design Council'}
                </span>
              </p>
            </div>

            {/* Date & Venue Info (Exact style from Figma 19:345) */}
            <div className="space-y-3 py-4 border-y border-outline">
              <div className="flex items-center gap-3 text-base text-muted dark:text-muted">
                <Calendar className="w-5 h-5 text-subtle" />
                <span className="font-medium">{formatDate(event.eventDate)}</span>
              </div>
              <div className="flex items-center gap-3 text-base text-muted dark:text-muted">
                <MapPin className="w-5 h-5 text-subtle" />
                <span className="font-medium">{event.venue}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg text-ink mb-3">
                About this event
              </h3>
              <p className="text-muted dark:text-muted leading-relaxed whitespace-pre-line text-base">
                {event.description ||
                  'Each and every one of you made Techfest 2026 truly magical and successful, your energy and support brought it to life ✨ From the bottom of our hearts, thank you for being part of this incredible journey ❤️ We are deeply grateful for all the love and support.'}
              </p>
            </div>

            {/* Price & Book Ticket Card (Matches Figma 19:345) */}
            <div className="p-6 rounded-2xl bg-panel-muted border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-subtle">
                  Admission Price
                </span>
                <p className="font-montserrat font-bold text-3xl text-ink mt-0.5">
                  Rs {event.price}
                </p>
              </div>

              {user?.role === 'user' && event.availableSeats > 0 ? (
                <Link
                  to={`/events/${event._id}/book`}
                  className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-bold text-lg px-8 py-3.5 rounded-full shadow-lg transition-all inline-flex items-center justify-center gap-2"
                >
                  <Ticket className="w-5 h-5" />
                  Book Ticket
                </Link>
              ) : user?.role === 'user' ? (
                <button
                  disabled
                  className="bg-zinc-300 dark:bg-panel-muted text-muted font-bold text-lg px-8 py-3.5 rounded-full cursor-not-allowed"
                >
                  Sold Out
                </button>
              ) : <span className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold text-muted dark:bg-panel-muted dark:text-muted">{event.isApproved ? 'Approved event' : 'Pending approval'}</span>}
            </div>
          </div>

          {/* Right Sidebar: Users Booked your Event (Figma 19:345) */}
          <div className="lg:col-span-4 border border-outline rounded-3xl p-6 bg-panel shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink">
                Users Booked your Event
              </h3>
              {analytics?.totalBookings !== undefined && (
                <span className="text-xs font-semibold px-2 py-0.5 bg-panel-muted rounded-full text-muted dark:text-muted">
                  {analytics.totalBookings} Total
                </span>
              )}
            </div>

            {/* List of Attendee avatars (Exact match to Figma Frame 18 user1, user1...) */}
            <div className="space-y-4">
              {bookedAttendees.length > 0 ? (
                bookedAttendees.map((b, idx) => {
                  const attendeeName = b.userId?.name || `user${idx + 1}`;
                  return (
                    <div key={b._id || idx} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#d9d9d9] dark:bg-zinc-700 flex items-center justify-center font-bold text-xs text-muted dark:text-ink uppercase">
                        {attendeeName.slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink dark:text-ink truncate">
                          {attendeeName}
                        </p>
                        <p className="text-xs text-subtle capitalize">
                          {b.quantity || 1} Ticket(s) &bull; {b.paymentStatus || 'confirmed'}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                // Sample preview matching Figma Frame 18 if no attendees yet
                [1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-panel-muted" />
                    <span className="text-sm font-medium text-muted">
                      user{i}
                    </span>
                  </div>
                ))
              )}
              <div className="pt-2 text-xs text-subtle text-center font-medium">
                more...
              </div>
            </div>

            {/* Analytics Mini-Stats for Organizer */}
            {analytics && (
              <div className="pt-4 border-t border-outline space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Total Revenue:</span>
                  <span className="font-bold text-ink">
                    ₹{analytics.revenue}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Seat Fill Rate:</span>
                  <span className="font-bold text-ink">
                    {analytics.fillRate}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
