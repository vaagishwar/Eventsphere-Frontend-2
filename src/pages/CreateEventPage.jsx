import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Image as ImageIcon } from 'lucide-react';
import EventImage from '../components/EventImage';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { eventsApi } from '../api/eventsApi';
import { useToast } from '../components/Toast';

function localDateTime(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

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
  const [loadError, setLoadError] = useState(false);
  const [ready, setReady] = useState(!id);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    setLoadError(false);
    setReady(false);
    let active = true;
    eventsApi
      .getById(id)
      .then((res) => {
        if (!active) return;
        const event = res?.data?.event;
        setLoadError(!event);
        setReady(!!event);
        if (event)
          setFormData({
            title: event.title || '',
            price: event.price ?? '',
            venue: event.venue || '',
            totalSeats: event.totalSeats ?? '',
            eventDate: event.eventDate ? localDateTime(event.eventDate) : '',
            description: event.description || '',
            banner: event.banner || '',
          });
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.title ||
      !formData.description ||
      !formData.price ||
      !formData.venue ||
      !formData.totalSeats ||
      !formData.eventDate
    ) {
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
      showToast(
        id ? 'Event updated and resubmitted for approval.' : 'Event created and submitted for approval.',
        'success',
      );
      navigate('/organizer');
    } catch (err) {
      showToast(err.message || 'Failed to create event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = 'text', props = {}) => (
    <label className="field">
      {label}
      <input
        className="input"
        type={type}
        name={name}
        required
        value={formData[name]}
        onChange={handleChange}
        {...props}
      />
    </label>
  );
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="page max-w-6xl">
        <Link className="text-link" to="/organizer">
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
        <div>
          <h1 className="page-title">{id ? 'Edit event' : 'Create an event'}</h1>
          <p className="mt-2 text-muted">Your event will be reviewed before it appears in search.</p>
        </div>
        {loadError ? (
          <p className="empty" role="alert">
            Couldn’t open this event. Check your permissions or try again from your dashboard.
          </p>
        ) : !ready ? (
          <p className="empty" role="status">
            Loading event details…
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
            <fieldset disabled={loading} className="panel space-y-5">
              <h2 className="text-xl font-bold">Event information</h2>
              {field('title', 'Event title', 'text', { placeholder: 'Give your event a name' })}
              <label className="field">
                Description
                <textarea
                  name="description"
                  required
                  rows={5}
                  value={formData.description}
                  onChange={handleChange}
                  className="input resize-y"
                  placeholder="What can attendees expect?"
                />
              </label>
              {field('venue', 'Venue', 'text', { placeholder: 'Venue name and location' })}
              {field('eventDate', 'Local date and time', 'datetime-local')}
              <div className="grid gap-4 sm:grid-cols-2">
                {field('totalSeats', 'Total seats', 'number', { min: 1 })}
                {field('price', 'Ticket price (₹)', 'number', { min: 1, step: '0.01' })}
              </div>
            </fieldset>
            <aside className="panel space-y-5">
              <h2 className="text-xl font-bold">Event cover</h2>
              {formData.banner ? (
                <EventImage src={formData.banner} className="aspect-video w-full rounded-xl object-cover" />
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-outline bg-panel-muted text-sm text-muted">
                  <ImageIcon />
                  Banner preview
                </div>
              )}
              {field('banner', 'Banner URL (optional)', 'url', {
                placeholder: 'https://example.com/cover.jpg',
                required: false,
                disabled: loading,
              })}
              <p className="text-xs text-muted">Use a landscape image for the best fit.</p>
              <button className="btn w-full" disabled={loading}>
                {loading && <Loader2 className="animate-spin" size={17} />}
                {id ? 'Save and resubmit' : 'Submit for approval'}
              </button>
              <Link to="/organizer" className="btn-alt w-full">
                Cancel
              </Link>
            </aside>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
