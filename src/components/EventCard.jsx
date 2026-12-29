import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, DollarSign, Pencil, Trash2 } from 'lucide-react';

export default function EventCard({
  event,
  isOrganizerView = false,
  totalSold,
  revenue,
  onDelete,
}) {
  if (!event) return null;

  const {
    _id,
    title = 'Untitled Event',
    price = 0,
    venue = 'Venue TBA',
    eventDate,
    banner,
    organizerId,
    totalSeats = 0,
    availableSeats = 0,
    isApproved,
  } = event;

  // Format date nicely: "June 8, Monday, 2026"
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Date TBA';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        weekday: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const organizerName =
    typeof organizerId === 'object' && organizerId?.name
      ? organizerId.name
      : typeof organizerId === 'string'
      ? organizerId
      : 'Organizer';

  const seatsSold = totalSold !== undefined ? totalSold : Math.max(0, totalSeats - availableSeats);
  const eventRevenue = revenue !== undefined ? revenue : seatsSold * price;

  return (
    <div className="group border border-outline rounded-[12px] overflow-hidden bg-panel shadow-[0px_2px_4px_0px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-[340px] w-full max-w-[280px]">
      {/* Top Banner Image */}
      <div className="relative h-[125px] w-full bg-[#dae2fd] dark:bg-panel-muted overflow-hidden shrink-0">
        <img
          src={banner || '/assets/default-event.png'}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/assets/default-event.png';
          }}
        />

        {/* Status tag if unapproved */}
        {isApproved === false && (
          <span className="absolute top-2 left-2 bg-amber-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
            Pending Approval
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & Bookmark */}
          <div className="flex items-start justify-between gap-1 mb-1">
            <h3 className="font-semibold text-[17px] leading-tight text-ink line-clamp-2">
              {title}
            </h3>
          </div>

          {/* Organizer tag */}
          <p className="text-xs text-muted mb-2 font-medium">
            By {organizerName}
          </p>

          {isOrganizerView ? (
            <div className="space-y-1 text-xs text-muted dark:text-muted">
              <div className="flex items-center gap-1 font-medium">
                <Users className="w-3.5 h-3.5 text-subtle" />
                <span>
                  Total Seat Sold - {seatsSold}/{totalSeats}
                </span>
              </div>
              <div className="flex items-center gap-1 font-medium">
                <DollarSign className="w-3.5 h-3.5 text-subtle" />
                <span>{revenue === null ? 'Revenue unavailable' : `Paid revenue - ₹${new Intl.NumberFormat('en-IN').format(eventRevenue)}`}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1 text-xs text-[#434655] dark:text-muted">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-subtle shrink-0" />
                <span className="truncate">{formatDate(eventDate)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-subtle shrink-0" />
                <span className="truncate">{venue}</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Price & Action */}
        <div className="pt-3 border-t border-outline flex items-center justify-between gap-2 mt-2">
          <div>
              <span className="font-semibold text-lg text-ink">
              ₹{new Intl.NumberFormat('en-IN').format(price)}
            </span>
          </div>

          {isOrganizerView ? (
            <div className="flex gap-1"><Link to={`/organizer/events/${_id}/edit`} aria-label={`Edit ${title}`} className="rounded-full border border-outline p-1.5 text-muted dark:border-outline dark:text-ink"><Pencil className="h-3.5 w-3.5" /></Link>{onDelete && <button onClick={() => onDelete(event)} aria-label={`Delete ${title}`} className="rounded-full border border-rose-200 p-1.5 text-rose-600 dark:border-rose-900 dark:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>}<Link to={`/organizer/events/${_id}/analytics`} className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black text-xs font-semibold px-3 py-1.5 rounded-full transition-all">Analytics</Link></div>
          ) : (
            <Link
              to={`/events/${_id}`}
              className="bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-[#eeefff] dark:text-black text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all shadow-xs"
            >
              View details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
