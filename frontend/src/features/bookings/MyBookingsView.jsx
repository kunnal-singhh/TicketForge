import { useState } from 'react';
import { Calendar, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import TicketPassModal from './TicketPassModal';

export default function MyBookingsView({
  bookings,
  loading,
  error,
  cancellingId,
  onCancel,
}) {
  const [selectedPass, setSelectedPass] = useState(null);
  const [nowMs] = useState(() => Date.now());

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-slate-950 p-6 shadow-xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
          Pass Wallet
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review your snapshotted ticket receipts, open digital passes, or cancel upcoming reservations.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-3xl border border-white/10 bg-slate-900/50"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-slate-900/30 py-16 text-center">
          <Ticket className="mx-auto mb-3 h-9 w-9 text-slate-600" />
          <p className="text-base font-semibold text-slate-300">No bookings yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Reserve tickets from the Events page to see your passes here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const evt = booking.event;
            const eventStarted = evt
              ? new Date(evt.dateTime).getTime() <= nowMs
              : true;
            const canCancel = booking.status === 'confirmed' && !eventStarted;
            const isConfirmed = booking.status === 'confirmed';

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 shadow-lg transition hover:border-white/20 sm:flex-row sm:items-stretch"
              >
                <div
                  className={`w-full shrink-0 sm:w-1.5 ${
                    isConfirmed
                      ? 'h-1.5 bg-gradient-to-b from-emerald-400 to-indigo-500 sm:h-auto'
                      : 'h-1.5 bg-slate-700 sm:h-auto'
                  }`}
                />

                <div className="flex-1 space-y-2 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        isConfirmed
                          ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-600/40 bg-slate-700/50 text-slate-400'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {evt?.eventCode && (
                      <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                        {evt.eventCode}
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      Booked {new Date(booking.bookedAt).toLocaleString()}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white">
                    {evt?.name || 'Event Unavailable'}
                  </h2>

                  {evt && (
                    <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        {evt.venue}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        {new Date(evt.dateTime).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-white/15 bg-slate-950/45 p-5 sm:border-t-0 sm:border-l">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-400">
                      {booking.tickets} ticket(s) × $
                      {Number(booking.unitPriceSnapshot).toFixed(2)}
                    </p>
                    <p className="text-xl font-extrabold text-white">
                      ${Number(booking.totalPrice).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isConfirmed && (
                      <button
                        type="button"
                        onClick={() => setSelectedPass(booking)}
                        className="flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-3.5 py-2 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                      >
                        <QrCode className="h-4 w-4" />
                        View Pass
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => onCancel(booking.id)}
                        className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedPass && (
        <TicketPassModal booking={selectedPass} onClose={() => setSelectedPass(null)} />
      )}
    </div>
  );
}
