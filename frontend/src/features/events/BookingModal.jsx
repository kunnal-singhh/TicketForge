import { useRef, useState } from 'react';
import { Ticket, X } from 'lucide-react';

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `tf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  if (!event) return null;

  const total = (Number(tickets || 0) * event.ticketPrice).toFixed(2);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const count = Number(tickets);
    if (!Number.isInteger(count) || count < 1 || count > event.seatsAvailable) {
      setError(`Please enter a whole number between 1 and ${event.seatsAvailable}.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, count, idempotencyKeyRef.current);
      onClose();
    } catch (err) {
      idempotencyKeyRef.current = createIdempotencyKey();
      setError(err.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <span className="inline-block rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-300">
              {event.eventCode}
            </span>
            <h2 id="booking-modal-title" className="mt-2 text-xl font-bold text-white">
              {event.name}
            </h2>
            <p className="text-sm text-slate-400">
              {event.venue} • {event.seatsAvailable} seats left
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="ticket-count-input"
              className="mb-1.5 block text-sm font-medium text-slate-300"
            >
              Number of tickets
            </label>
            <input
              id="ticket-count-input"
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              required
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <span className="text-sm text-slate-400">
              Total ({tickets || 0} × ${event.ticketPrice.toFixed(2)})
            </span>
            <span className="text-lg font-bold text-emerald-400">${total}</span>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              <Ticket className="h-4 w-4" />
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
