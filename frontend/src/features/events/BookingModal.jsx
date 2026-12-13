import { useRef, useState } from 'react';
import { ShieldCheck, Ticket, X } from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070913]/80 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl shadow-indigo-950/60">
        <div className="flex items-start justify-between border-b border-white/10 bg-gradient-to-r from-indigo-600/20 via-violet-600/15 to-transparent p-6 pb-5">
          <div>
            <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wide text-indigo-300">
              {event.eventCode}
            </span>
            <h2 id="booking-modal-title" className="mt-2 text-xl font-extrabold text-white">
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
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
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
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white transition focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>
                  Subtotal ({tickets || 0} × ${event.ticketPrice.toFixed(2)})
                </span>
                <span className="text-xl font-extrabold text-emerald-400">${total}</span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Price locked at booking • Idempotent checkout
              </p>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
              >
                <Ticket className="h-4 w-4" />
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
