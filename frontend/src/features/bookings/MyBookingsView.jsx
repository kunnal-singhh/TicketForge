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
  const nowMs = Date.now();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">My Bookings</h1>
        <p className="text-sm text-slate-400">
          Review your confirmed receipts and cancel upcoming reservations before the event begins.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 py-14 text-center">
          <Ticket className="mx-auto mb-3 h-8 w-8 text-slate-600" />
          <p className="text-base font-medium text-slate-300">No bookings yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Reserve tickets from the Events page to see your receipts here.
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

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-700/60 text-slate-400'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {evt?.eventCode && (
                      <span className="font-mono text-xs text-indigo-300">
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-400">
                      {booking.tickets} ticket(s) × $
                      {Number(booking.unitPriceSnapshot).toFixed(2)}
                    </p>
                    <p className="text-xl font-bold text-white">
                      ${Number(booking.totalPrice).toFixed(2)}
                    </p>
                  </div>

                  {booking.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => setSelectedPass(booking)}
                      className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3.5 py-2 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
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
