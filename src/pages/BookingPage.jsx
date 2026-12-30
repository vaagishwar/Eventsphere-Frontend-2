import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Minus, Plus, ShieldCheck } from 'lucide-react';
import EventImage from '../components/EventImage';
import { dateTime, money } from '../utils/events';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { eventsApi } from '../api/eventsApi';
import { bookingsApi, paymentApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { isValidRazorpayOrder, loadRazorpayCheckout } from '../utils/razorpay';

export default function BookingPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [initiated, setInitiated] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      showToast('Please sign in to book event tickets', 'info');
      navigate(`/login?redirect=/events/${id}/book`);
      return;
    }

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await eventsApi.getById(id);
        setEvent(res?.data?.event);
      } catch (err) {
        showToast(err.message || 'Failed to load event details', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchEvent();
  }, [id, isAuthenticated, navigate, showToast]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!event || bookingLoading || initiated || unavailable || !valid) return;

    try {
      setBookingLoading(true);

      // Step 1: Create the booking
      const bookRes = await bookingsApi.create({
        eventId: event._id,
        quantity: Number(quantity),
      });

      const bookingId = bookRes?.data?.booking?._id || bookRes?.data?.booking?.id;
      showToast('Booking initiated. Processing payment...', 'info');

      if (!bookingId) throw new Error('The booking could not be created. Please try again.');
      setInitiated(true);
      const orderRes = await paymentApi.createOrder({ bookingId });
      const { order, keyId } = orderRes?.data || {};
      if (!isValidRazorpayOrder(order, keyId))
        throw new Error('The payment order response is incomplete or invalid. Your booking remains unpaid.');
      const Razorpay = await loadRazorpayCheckout();
      const checkout = new Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'EventSphere',
        description: event.title,
        order_id: order.id,
        handler: async (response) => {
          try {
            await paymentApi.confirmSuccess({
              bookingId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            showToast('Payment verified. Your booking is confirmed.', 'success');
            navigate('/dashboard', { replace: true });
          } catch (verifyErr) {
            showToast(`Payment could not be verified: ${verifyErr.message}`, 'error');
          }
        },
        modal: { ondismiss: () => showToast('Checkout closed. The booking remains unpaid.', 'info') },
        theme: { color: '#d83c0d' },
      });
      checkout.on('payment.failed', (response) =>
        showToast(response.error?.description || 'Payment failed. No booking was confirmed.', 'error'),
      );
      checkout.open();
    } catch (err) {
      showToast(err.message || 'Failed to complete booking', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-app text-ink">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-subtle" />
        </div>
        <Footer />
      </div>
    );
  }

  const unavailable = !event?.availableSeats || new Date(event?.eventDate) <= new Date();
  const valid = Number.isInteger(quantity) && quantity > 0 && quantity <= event?.availableSeats;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page max-w-5xl">
        {!event ? (
          <div className="empty">
            Couldn’t load this event.
            <Link to="/events" className="text-link">
              Browse events
            </Link>
          </div>
        ) : (
          <>
            <Link className="text-link" to={'/events/' + id}>
              <ArrowLeft size={16} />
              Back to event
            </Link>
            <h1 className="page-title">Review your tickets</h1>
            <form className="grid items-start gap-6 md:grid-cols-[1.35fr_1fr]" onSubmit={handleBookingSubmit}>
              <section className="surface overflow-hidden">
                <EventImage src={event.banner} className="aspect-[2.4] w-full object-cover" />
                <div className="p-6">
                  <h2 className="text-2xl font-bold">{event.title}</h2>
                  <p className="mt-2 text-sm text-muted">{dateTime(event.eventDate)}</p>
                  <p className="text-sm break-words text-muted">{event.venue}</p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-6">
                    <div>
                      <label htmlFor="quantity" className="font-bold">
                        Tickets
                      </label>
                      <p className="text-sm text-muted">{event.availableSeats} available</p>
                    </div>
                    <fieldset
                      disabled={bookingLoading || initiated || unavailable}
                      className="flex items-center gap-2"
                    >
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Remove a ticket"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity(quantity - 1)}
                      >
                        <Minus size={17} />
                      </button>
                      <input
                        type="number"
                        id="quantity"
                        min={1}
                        max={event.availableSeats}
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                        className="input w-18 px-2 text-center"
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Add a ticket"
                        disabled={quantity >= event.availableSeats}
                        onClick={() => setQuantity(Number(quantity) + 1)}
                      >
                        <Plus size={17} />
                      </button>
                    </fieldset>
                  </div>
                </div>
              </section>
              <aside className="panel space-y-5">
                <h2 className="text-xl font-bold">Order summary</h2>
                <p className="flex justify-between gap-2 text-sm text-muted">
                  Price per ticket <span>{money(event.price)}</span>
                </p>
                <p className="flex justify-between gap-2 text-sm text-muted">
                  Quantity <span>{quantity || '—'}</span>
                </p>
                <div className="flex items-center justify-between border-t border-dashed border-outline pt-5 font-bold">
                  Total <strong className="text-2xl">{valid ? money(event.price * quantity) : '—'}</strong>
                </div>
                {initiated && !bookingLoading ? (
                  <>
                    <p role="status" className="text-sm text-muted">
                      Your booking has been created. Check its payment status or resume checkout from My
                      bookings.
                    </p>
                    <Link className="btn w-full" to="/dashboard">
                      My bookings
                    </Link>
                  </>
                ) : (
                  <button
                    type="submit"
                    disabled={unavailable || bookingLoading || !valid}
                    className="btn w-full"
                  >
                    {bookingLoading
                      ? 'Opening checkout…'
                      : unavailable
                        ? 'Booking unavailable'
                        : 'Continue to payment'}
                  </button>
                )}
                <p className="flex items-center justify-center gap-2 text-xs text-muted">
                  <ShieldCheck size={16} />
                  Secure checkout by Razorpay
                </p>
              </aside>
            </form>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
