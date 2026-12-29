import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CreditCard, ShieldCheck } from 'lucide-react';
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
  }, [id, isAuthenticated, navigate]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!event) return;

    if (quantity > event.availableSeats) {
      showToast(`Only ${event.availableSeats} seats available`, 'error');
      return;
    }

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
      const orderRes = await paymentApi.createOrder({ bookingId });
      const { order, keyId } = orderRes?.data || {};
      if (!isValidRazorpayOrder(order, keyId)) throw new Error('The payment order response is incomplete or invalid. Your booking remains unpaid.');
      const Razorpay = await loadRazorpayCheckout();
      const checkout = new Razorpay({
        key: keyId, amount: order.amount, currency: order.currency, name: 'EventSphere',
        description: event.title, order_id: order.id,
        handler: async (response) => {
          try {
            await paymentApi.confirmSuccess({ bookingId, razorpay_order_id: response.razorpay_order_id, razorpay_payment_id: response.razorpay_payment_id, razorpay_signature: response.razorpay_signature });
            showToast('Payment verified. Your booking is confirmed.', 'success');
            navigate('/dashboard', { replace: true });
          } catch (verifyErr) { showToast(`Payment could not be verified: ${verifyErr.message}`, 'error'); }
        },
        modal: { ondismiss: () => showToast('Checkout closed. The booking remains unpaid.', 'info') },
        theme: { color: '#243b73' },
      });
      checkout.on('payment.failed', (response) => showToast(response.error?.description || 'Payment failed. No booking was confirmed.', 'error'));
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

  if (!event) {
    return null;
  }

  const totalAmount = (event.price || 0) * quantity;

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Back navigation */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-black dark:hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to event
          </button>
        </div>

        {/* Heading (Exact match from Figma 17:1867) */}
        <h1 className="font-sulphur font-bold text-3xl sm:text-4xl lg:text-5xl text-ink mb-10">
          Enter Booking details
        </h1>

        <form onSubmit={handleBookingSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Form Fields with exact Figma labels (17:1859) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Title
                </label>
                <input
                  type="text"
                  value={event.title}
                  readOnly
                  className="flex-1 px-4 py-3 bg-panel-muted text-ink dark:text-ink rounded-lg text-base cursor-not-allowed font-medium"
                />
              </div>

              {/* Quantity */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  quantity
                </label>
                <div className="flex-1 flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max={event.availableSeats || 10}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    required
                    className="w-32 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition font-semibold"
                  />
                  <span className="text-xs text-muted">
                    Max: {event.availableSeats} available
                  </span>
                </div>
              </div>

              {/* Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  status
                </label>
                <input
                  type="text"
                  value="pending"
                  readOnly
                  className="flex-1 px-4 py-3 bg-panel-muted text-muted rounded-lg text-base cursor-not-allowed capitalize font-medium"
                />
              </div>

              {/* Payment Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Payment status
                </label>
                <input
                  type="text"
                  value="pending"
                  readOnly
                  className="flex-1 px-4 py-3 bg-panel-muted text-muted rounded-lg text-base cursor-not-allowed capitalize font-medium"
                />
              </div>

              {/* Booking Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Booking status
                </label>
                <input
                  type="text"
                  value="pending"
                  readOnly
                  className="flex-1 px-4 py-3 bg-panel-muted text-muted rounded-lg text-base cursor-not-allowed capitalize font-medium"
                />
              </div>
            </div>

            {/* Right Column: Payment Card Box (Matches Figma 17:1876) */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full bg-panel-muted rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-inner h-64 sm:h-72">
                <div className="flex items-center justify-between">
                  <span className="font-sulphur font-bold text-2xl text-ink">
                    payment card
                  </span>
                  <CreditCard className="w-8 h-8 text-muted" />
                </div>

                <div className="space-y-2 py-4 border-y border-outline dark:border-outline">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Tickets ({quantity}x):</span>
                    <span className="font-semibold text-ink">
                      ₹{event.price} each
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold">
                    <span className="text-ink dark:text-ink">Total Amount:</span>
                    <span className="text-xl text-ink font-montserrat">
                      ₹{totalAmount}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Secure 256-bit encrypted checkout</span>
                </div>
              </div>

              {/* Book event submit button (Matches Figma 17:1878) */}
              <div className="w-full flex justify-end mt-12">
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-bold text-xl px-12 py-3.5 rounded-full shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-w-[200px]"
                >
                  {bookingLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Book event'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
