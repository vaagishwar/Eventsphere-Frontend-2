import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EventImage from '../components/EventImage';
import { money, dateTime } from '../utils/events';
import EventCard from '../components/EventCard';
import { EventCardSkeleton } from '../components/Skeleton';
import { bookingsApi, paymentApi } from '../api';
import { eventsApi } from '../api/eventsApi';
import { useToast } from '../components/Toast';
import { isValidRazorpayOrder, loadRazorpayCheckout } from '../utils/razorpay';

export default function UserDashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [bookingError, setBookingError] = useState(false);
  const [eventError, setEventError] = useState(false);
  const [search, setSearch] = useState('');
  const [payingId, setPayingId] = useState(null);
  const { showToast } = useToast();

  const resumePayment = async (booking) => {
    try {
      setPayingId(booking._id);
      const orderResponse = await paymentApi.createOrder({ bookingId: booking._id });
      const { order, keyId } = orderResponse?.data || {};
      if (!isValidRazorpayOrder(order, keyId))
        throw new Error('Payment order details are incomplete or invalid.');
      const Razorpay = await loadRazorpayCheckout();
      const checkout = new Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: 'EventSphere',
        description: booking.eventId?.title || 'Event tickets',
        handler: async (response) => {
          try {
            await paymentApi.confirmSuccess({
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            showToast('Payment verified. Your booking is confirmed.', 'success');
            const updated = await bookingsApi.getMyBookings();
            setBookings(updated?.data?.bookings || []);
          } catch (error) {
            showToast(error.message || 'Payment verification failed.', 'error');
          }
        },
        modal: { ondismiss: () => showToast('Checkout closed. Your booking remains unpaid.', 'info') },
      });
      checkout.on('payment.failed', (result) =>
        showToast(result.error?.description || 'Payment failed.', 'error'),
      );
      checkout.open();
    } catch (error) {
      showToast(error.message || 'Could not start payment.', 'error');
    } finally {
      setPayingId(null);
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      // 1. Fetch user bookings
      try {
        setLoadingBookings(true);
        const res = await bookingsApi.getMyBookings();
        const myBookings = res?.data?.bookings || [];
        setBookings(myBookings);
      } catch {
        setBookingError(true);
      } finally {
        setLoadingBookings(false);
      }

      // 2. Fetch upcoming events
      try {
        setLoadingEvents(true);
        const res = await eventsApi.getAll();
        const all = res?.data?.events || [];
        setUpcomingEvents(all.filter((ev) => new Date(ev.eventDate) > new Date()));
      } catch {
        setEventError(true);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchUserData();
  }, []);

  const filteredUpcoming = upcomingEvents.filter(
    (ev) =>
      ev.title?.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page">
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h1 className="page-title">My bookings</h1>
            <Link to="/events" className="btn">
              Explore events <ArrowRight size={17} />
            </Link>
          </div>
          {loadingBookings ? (
            <div className="surface h-32 animate-pulse" />
          ) : bookingError ? (
            <p role="alert" className="empty">
              Couldn’t load your bookings. Refresh to try again.
            </p>
          ) : bookings.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {bookings.map((booking) => {
                const event = booking.eventId;
                const cancelled = booking.bookingStatus === 'cancelled';
                const canResume =
                  event?._id &&
                  booking.paymentStatus === 'pending' &&
                  !cancelled &&
                  new Date(event.eventDate) > new Date();
                return (
                  <article key={booking._id} className="surface flex flex-col overflow-hidden sm:flex-row">
                    <EventImage src={event?.banner} className="h-32 w-full object-cover sm:h-auto sm:w-32" />
                    <div className="min-w-0 flex-1 p-5">
                      <p className="text-xs font-semibold text-brand">{dateTime(event?.eventDate)}</p>
                      <h2 className="mt-2 text-xl font-bold">
                        {event?._id ? (
                          <Link className="hover:underline" to={'/events/' + event._id}>
                            {event.title}
                          </Link>
                        ) : (
                          'Event unavailable'
                        )}
                      </h2>
                      <p className="mt-1 text-sm break-words text-muted">{event?.venue}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-outline pt-4 text-sm">
                        <span>
                          {booking.quantity} {booking.quantity === 1 ? 'ticket' : 'tickets'} ·{' '}
                          <strong>{money(booking.amount)}</strong>
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${booking.paymentStatus === 'paid' && !cancelled ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-panel-muted text-muted'}`}
                        >
                          {booking.paymentStatus === booking.bookingStatus
                            ? booking.paymentStatus
                            : [booking.bookingStatus, booking.paymentStatus].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                      {canResume && (
                        <button
                          onClick={() => resumePayment(booking)}
                          disabled={!!payingId}
                          className="btn mt-4 w-full py-2"
                        >
                          {payingId === booking._id ? 'Opening checkout…' : 'Complete payment'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-5 border-y border-outline py-7">
              <img src="/assets/pass.svg" alt="" className="w-16 shrink-0 -rotate-12 sm:w-24" />
              <div>
                <h2 className="text-lg font-bold">No bookings yet</h2>
                <p className="mt-1 text-sm text-muted">Your tickets and payment status will appear here.</p>
              </div>
            </div>
          )}
        </section>
        <section className="pt-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="section-title">Upcoming events</h2>
            <label className="relative w-full sm:w-72">
              <Search size={17} className="absolute top-3.5 left-3 text-muted" />
              <input
                className="input pl-10"
                type="search"
                placeholder="Search upcoming events"
                aria-label="Search upcoming events"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>
          {loadingEvents || filteredUpcoming.length ? (
            <div className="event-grid">
              {loadingEvents
                ? [1, 2, 3, 4].map((i) => <EventCardSkeleton key={i} />)
                : filteredUpcoming.slice(0, 4).map((ev) => <EventCard key={ev._id} event={ev} />)}
            </div>
          ) : (
            <p className="empty">
              {eventError
                ? 'Couldn’t load events.'
                : search
                  ? 'No results for this search.'
                  : 'No upcoming events yet.'}
            </p>
          )}
          <Link className="text-link mt-6" to={'/events?search=' + encodeURIComponent(search)}>
            View all {search ? 'results' : 'events'} <ArrowRight size={16} />
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
