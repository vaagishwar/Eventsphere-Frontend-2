import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { eventsApi } from '../api/eventsApi';
import { useToast } from '../components/Toast';
import { useEffect } from 'react';

export default function CreateEventPage() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    venue: '',
    totalSeats: '',
    eventDate: '',
    description: '',
    banner: '',
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    eventsApi.getById(id).then((res) => {
      const event = res?.data?.event;
      if (event) setFormData({ title: event.title || '', price: event.price ?? '', venue: event.venue || '', totalSeats: event.totalSeats ?? '', eventDate: event.eventDate ? new Date(event.eventDate).toISOString().slice(0, 16) : '', description: event.description || '', banner: event.banner || '' });
    }).catch((err) => showToast(err.message || 'Could not load event details.', 'error'));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.price || !formData.venue || !formData.totalSeats || !formData.eventDate) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        title: formData.title,
        price: Number(formData.price),
        venue: formData.venue,
        totalSeats: Number(formData.totalSeats),
        eventDate: new Date(formData.eventDate).toISOString(),
        description: formData.description,
        banner: formData.banner || null,
      };

      if (id) await eventsApi.update(id, payload);
      else await eventsApi.create(payload);
      showToast(id ? 'Event updated and resubmitted for approval.' : 'Event created and submitted for approval.', 'success');
      navigate('/organizer');
    } catch (err) {
      showToast(err.message || 'Failed to create event', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-app text-ink transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Back link */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-black dark:hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
          </button>
        </div>

        {/* Heading (Exact match from Figma 17:1605) */}
        <h1 className="font-sulphur font-bold text-3xl sm:text-4xl lg:text-5xl text-ink mb-10">
          {id ? 'Edit event details' : 'Create an event'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Column: Form Fields with exact Figma labels (17:1587) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>

              {/* Price */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Ticket price in INR"
                  min="1"
                  required
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>

              {/* Venue */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Venue
                </label>
                <input
                  type="text"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="Auditorium, Hall, City"
                  required
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>

              {/* Total Seat */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Total Seat
                </label>
                <input
                  type="number"
                  name="totalSeats"
                  value={formData.totalSeats}
                  onChange={handleChange}
                  placeholder="Total capacity"
                  min="1"
                  required
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>

              {/* Event Date */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Event Date
                </label>
                <input
                  type="datetime-local"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleChange}
                  required
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48 pt-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  required
                  placeholder="Detailed description of the event, agenda, special guests..."
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition resize-none"
                />
              </div>

              {/* Select Banner Input */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="font-sulphur font-bold text-2xl text-ink w-48">
                  Banner URL
                </label>
                <input
                  type="url"
                  name="banner"
                  value={formData.banner}
                  onChange={handleChange}
                  placeholder="https://example.com/event-banner.jpg"
                  className="flex-1 px-4 py-3 bg-panel-muted border border-transparent focus:border-black dark:focus:border-white rounded-lg text-base focus:outline-none transition"
                />
              </div>
            </div>

            {/* Right Column: Big Banner Upload / Preview Box (Matches Figma 17:1699) */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full h-64 sm:h-80 bg-panel-muted border border-outline rounded-2xl flex flex-col items-center justify-center overflow-hidden shadow-inner">
                {formData.banner ? (
                  <img
                    src={formData.banner}
                    alt="Banner Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center p-6 text-center">
                    <ImageIcon className="w-12 h-12 text-muted mb-3" />
                    <span className="font-sulphur font-bold text-2xl text-ink">
                      Banner preview
                    </span>
                    <span className="text-xs text-muted mt-1">
                      Add a banner URL in the form to preview it here.
                    </span>
                  </div>
                )}
              </div>

              {/* Create event submit button (Matches Figma 17:1700) */}
              <div className="w-full flex justify-end mt-12">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-bold text-xl px-10 py-3.5 rounded-full shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-w-[200px]"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : id ? 'Save changes' : 'Create event'}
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
