import { useState } from 'react';
import { Calendar, MapPin, Search, SlidersHorizontal, Ticket, Users } from 'lucide-react';
import BookingModal from './BookingModal';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'];

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

export default function EventsDashboard({
  events,
  loading,
  error,
  onSearch,
  onReset,
  onBook,
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  function updateFilter(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmitFilters(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    onReset();
  }

  async function handleConfirmBooking(eventId, tickets, idempotencyKey) {
    const result = idempotencyKey
      ? await onBook(eventId, tickets, idempotencyKey)
      : await onBook(eventId, tickets);
    setSuccessMsg(
      `Confirmed ${tickets} ticket(s) — Total $${Number(result?.booking?.totalPrice || 0).toFixed(2)}`
    );
  }

  const nowMs = Date.now();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Upcoming Events
          </h1>
          <p className="text-sm text-slate-400">
            Browse live concerts, conferences, sports, and theatre shows with atomic seat reservations.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmitFilters}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
          Search &amp; Filter Events
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search event name..."
              value={filters.name}
              onChange={(e) => updateFilter('name', e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => updateFilter('venue', e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />

          <select
            aria-label="Category"
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min $"
              value={filters.minPrice}
              onChange={(e) => updateFilter('minPrice', e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={(e) => updateFilter('startDate', e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={(e) => updateFilter('endDate', e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Apply Filters
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {successMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {successMsg}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 py-14 text-center">
          <Ticket className="mx-auto mb-3 h-8 w-8 text-slate-600" />
          <p className="text-base font-medium text-slate-300">No events match your criteria</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filters or check back soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const isPast = new Date(event.dateTime).getTime() <= nowMs;
            const isSoldOut = event.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;

            let buttonLabel = 'Book Tickets';
            if (isPast) buttonLabel = 'Event Started';
            else if (isSoldOut) buttonLabel = 'Sold Out';

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg transition hover:border-slate-700"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-300">
                      {event.category}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {event.eventCode}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white">{event.name}</h2>

                  <div className="mt-3 space-y-1.5 text-sm text-slate-400">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-500" />
                      {event.venue}
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-500" />
                      {new Date(event.dateTime).toLocaleString()}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-500" />
                      <span
                        className={
                          isSoldOut ? 'font-medium text-rose-400' : 'text-slate-300'
                        }
                      >
                        {event.seatsAvailable} seats available
                      </span>
                      {!isPast && event.seatsAvailable > 0 && event.seatsAvailable <= 10 && (
                        <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                          Only {event.seatsAvailable} left!
                        </span>
                      )}
                    </p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isSoldOut
                            ? 'bg-rose-500/60'
                            : event.seatsAvailable <= 10
                            ? 'bg-amber-400'
                            : 'bg-emerald-500'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(isSoldOut ? 0 : 8, event.seatsAvailable))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                  <div>
                    <span className="text-xs text-slate-500">Ticket Price</span>
                    <p className="text-xl font-bold text-white">
                      ${Number(event.ticketPrice).toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedEvent(event)}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    {buttonLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
