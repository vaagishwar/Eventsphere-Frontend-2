import { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Trash2 } from 'lucide-react';
import { dateTime } from '../utils/events';

export default function EventConfirmation({ event, action, onCancel, onConfirm }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const deleting = action === 'delete';
  const Icon = deleting ? Trash2 : CalendarCheck;
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const confirm = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onConfirm(event);
    } finally {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="action-title"
      aria-describedby="action-description"
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onCancel();
      }}
      className="panel m-auto w-[calc(100%-2rem)] max-w-md text-ink shadow-xl backdrop:bg-black/60 backdrop:backdrop-blur-xs"
    >
      <Icon className={deleting ? 'text-rose-700 dark:text-rose-300' : 'text-brand'} />
      <h2 id="action-title" className="mt-5 text-2xl font-bold">
        {deleting ? 'Delete event?' : 'Approve event?'}
      </h2>
      <div id="action-description" className="mt-4 space-y-4 text-sm text-muted">
        <div className="rounded-xl bg-panel-muted p-4">
          <h3 className="mb-1 text-base font-bold text-ink">{event.title}</h3>
          {dateTime(event.eventDate)}
        </div>
        <p>
          {deleting
            ? 'This cannot be undone. Events with payment orders or confirmed bookings cannot be deleted.'
            : 'Attendees will be able to find this event and book tickets.'}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button className="btn-alt" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
        <button
          className={
            deleting
              ? 'btn bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-700 dark:text-white dark:hover:bg-rose-800'
              : 'btn'
          }
          disabled={saving}
          onClick={confirm}
        >
          {saving ? 'Saving…' : deleting ? 'Delete event' : 'Approve event'}
        </button>
      </div>
    </dialog>
  );
}
