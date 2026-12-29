import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Ticket, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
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
  const [search, setSearch] = useState('');
  const [payingId, setPayingId] = useState(null);
  const { showToast } = useToast();

  const resumePayment = async (booking) => {
    try {
      setPayingId(booking._id);
      const orderResponse = await paymentApi.createOrder({ bookingId: booking._id });
      const { order, keyId } = orderResponse?.data || {};
      if (!isValidRazorpayOrder(order, keyId)) throw new Error('Payment order details are incomplete or invalid.');
      const Razorpay = await loadRazorpayCheckout();
      const checkout = new Razorpay({
        key: keyId, amount: order.amount, currency: order.currency, order_id: order.id,
        name: 'EventSphere', description: booking.eventId?.title || 'Event tickets',
        handler: async (response) => {
          try {
            await paymentApi.confirmSuccess({ bookingId: booking._id, razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature });
            showToast('Payment verified. Your booking is confirmed.', 'success');
            const updated = await bookingsApi.getMyBookings();
            setBookings(updated?.data?.bookings || []);
          } catch (error) { showToast(error.message || 'Payment verification failed.', 'error'); }
        },
        modal: { ondismiss: () => showToast('Checkout closed. Your booking remains unpaid.', 'info') },
      });
      checkout.on('payment.failed', (result) => showToast(result.error?.description || 'Payment failed.', 'error'));
      checkout.open();
    } catch (error) { showToast(error.message || 'Could not start payment.', 'error'); }
    finally { setPayingId(null); }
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
        setBookings([]);
      } finally {
        setLoadingBookings(false);
      }

      // 2. Fetch upcoming events
      try {
        setLoadingEvents(true);
        const res = await eventsApi.getAll();
        const all = res?.data?.events || [];
        setUpcomingEvents(all);
      } catch {
        setUpcomingEvents([]);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchUserData();
  }, []);

  const filteredUpcoming = upcomingEvents.filter(
    (ev) =>
      ev.title?.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar onSearch={setSearch} searchValue={search} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-14">
        {/* Section 1: Recent Bookings (Matches Figma 8:2595) */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-montserrat font-bold text-2xl text-ink">
              Recent Bookings
            </h2>
            {bookings.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 bg-panel-muted rounded-full text-muted dark:text-muted">
                {bookings.length} Booked
              </span>
            )}
          </div>

          {loadingBookings ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {[1, 2].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : bookings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {bookings.map((booking) => {
                const eventData = booking.eventId || {
                  title: 'Booked Event',
                  price: booking.amount / (booking.quantity || 1),
                  banner: '/assets/default-event.png',
                };
                return (
                  <div key={booking._id} className="relative">
                    <EventCard event={eventData} />
                    <div className="mt-2 text-xs flex items-center justify-between px-1 text-muted">
                      <span>Qty: {booking.quantity || 1}</span>
                      <span
                        className={`font-semibold capitalize px-2 py-0.5 rounded-full ${
                          booking.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {booking.paymentStatus || 'Pending'}
                      </span>
                    </div>
                    {booking.paymentStatus === 'pending' && booking.bookingStatus !== 'cancelled' && <button type="button" onClick={() => resumePayment(booking)} disabled={payingId === booking._id} className="mt-2 w-full rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-brand dark:text-slate-950">{payingId === booking._id ? 'Opening checkout…' : 'Complete payment'}</button>}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="border border-dashed border-outline rounded-2xl p-10 text-center bg-panel-muted/50">
              <Ticket className="w-12 h-12 text-zinc-300 dark:text-muted mx-auto mb-3" />
              <p className="text-muted font-medium">
                You haven't booked any events yet.
              </p>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-ink underline hover:opacity-80"
              >
                Browse upcoming events <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </section>

        {/* Section 2: Upcoming events (Matches Figma 8:2595) */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-montserrat font-bold text-2xl text-ink">
              Upcoming events
            </h2>

            {/* Location selector dropdown from Figma */}
            <p className="mt-1 text-sm text-muted">Discover approved upcoming events</p>
          </div>

          {loadingEvents ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredUpcoming.slice(0, 4).map((ev) => (
                <EventCard key={ev._id} event={ev} />
              ))}

              {/* "View more" card from Figma 8:2595 */}
              <Link
                to="/events"
                className="border border-outline rounded-[12px] p-6 bg-panel hover:bg-zinc-50 dark:hover:bg-panel-raised shadow-[0px_2px_4px_0px_rgba(0,0,0,0.03)] hover:shadow-md transition-all flex flex-col items-center justify-center gap-3 text-center h-[340px] max-w-[280px] w-full group"
              >
                <div className="w-12 h-12 rounded-full bg-panel-muted flex items-center justify-center text-muted dark:text-muted group-hover:scale-110 transition-transform">
                  <ArrowRight className="w-5 h-5" />
                </div>
                <span className="font-semibold text-lg text-ink">
                  View more
                </span>
                <p className="text-xs text-subtle">Browse all upcoming events</p>
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
