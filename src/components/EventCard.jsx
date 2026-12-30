import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { dateTime, money } from '../utils/events';
import EventImage from './EventImage';

export default function EventCard({ event, isOrganizerView, totalSold, revenue, onDelete }) {
  if (!event) return null;
  const { _id, title, price, venue, eventDate, banner, organizerId, totalSeats, availableSeats, isApproved } =
    event;
  const status =
    new Date(eventDate) <= new Date()
      ? 'Ended'
      : isApproved === false
        ? 'Pending approval'
        : availableSeats === 0
          ? 'Sold out'
          : isOrganizerView
            ? 'Approved'
            : '';
  return (
    <article className="group relative flex min-w-0 flex-col">
      <div className="relative aspect-[1.85] overflow-hidden rounded-2xl bg-panel-muted">
        <EventImage
          src={banner}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
        />
        {status && (
          <span className="absolute top-3 left-3 rounded-full bg-panel/95 px-3 py-1 text-xs font-semibold">
            {status}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="flex items-center gap-2 text-xs font-semibold text-brand">
          <CalendarDays size={15} />
          {dateTime(eventDate)}
        </p>
        <h3 className="mt-3 line-clamp-2 text-xl font-bold">{title}</h3>
        {organizerId?.name && <p className="mt-1 truncate text-sm text-muted">By {organizerId.name}</p>}
        <p className="mt-2 mb-3 flex items-start gap-1.5 text-sm text-muted">
          <MapPin size={15} className="mt-0.5 shrink-0" />
          <span className="line-clamp-2 [overflow-wrap:anywhere]">{venue}</span>
        </p>
        {isOrganizerView && (
          <div className="mt-auto mb-2 grid grid-cols-2 gap-2 text-xs text-muted">
            <p>
              Seats sold
              <strong className="block text-base text-ink">
                {totalSold} / {totalSeats}
              </strong>
            </p>
            <p>
              Paid revenue<strong className="block text-base text-ink">{money(revenue)}</strong>
            </p>
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          {isOrganizerView ? (
            <>
              <Link className="text-link" to={`/organizer/events/${_id}/analytics`}>
                Analytics <ArrowUpRight size={16} />
              </Link>
              <div className="flex gap-2">
                <Link
                  to={`/organizer/events/${_id}/edit`}
                  aria-label={'Edit ' + title}
                  className="icon-btn border-none bg-transparent"
                >
                  <Pencil size={16} />
                </Link>
                {onDelete && (
                  <button
                    onClick={() => onDelete(event)}
                    aria-label={'Delete ' + title}
                    className="icon-btn border-none bg-transparent text-rose-700 dark:text-rose-300"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <strong className="text-lg">{money(price)}</strong>
              <Link
                to={'/events/' + _id}
                aria-label={'View details for ' + title}
                className="text-link after:absolute after:inset-0 focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-4"
              >
                View details <ArrowUpRight size={17} />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
