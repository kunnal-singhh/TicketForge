import { Calendar, MapPin, Printer, Ticket, X } from 'lucide-react';

export default function TicketPassModal({ booking, onClose }) {
  if (!booking) return null;

  const evt = booking.event;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-pass-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-indigo-500/30 bg-slate-900 shadow-2xl shadow-indigo-950/50">
        <div className="flex items-center justify-between border-b border-dashed border-slate-700 bg-gradient-to-r from-indigo-600/20 to-violet-600/20 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Ticket className="h-5 w-5 text-indigo-400" />
            <h2 id="ticket-pass-title" className="text-base font-bold text-white">
              Ticket Forge Pass
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pass"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                {evt?.eventCode || 'EVENT'}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-300">
                {booking.status}
              </span>
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-white">
              {evt?.name || 'Confirmed Event'}
            </h3>
          </div>

          {evt && (
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-400" />
                {evt.venue}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-400" />
                {new Date(evt.dateTime).toLocaleString()}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs">
            <div>
              <p className="text-slate-500">Booking Reference</p>
              <p className="mt-0.5 truncate font-mono font-semibold text-slate-200">
                {booking.id}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Admit</p>
              <p className="mt-0.5 font-semibold text-white">
                {booking.tickets} Ticket(s)
              </p>
            </div>
            <div>
              <p className="text-slate-500">Unit Price Snapshot</p>
              <p className="mt-0.5 font-semibold text-slate-200">
                ${Number(booking.unitPriceSnapshot).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Total Paid</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-400">
                ${Number(booking.totalPrice).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              Print Pass
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
