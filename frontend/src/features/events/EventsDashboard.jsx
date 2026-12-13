import { useState } from 'react';
import {
  Calendar,
  MapPin,
  Mic2,
  Music,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  Trophy,
  Theater,
  Users,
} from 'lucide-react';
import BookingModal from './BookingModal';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'];

const CATEGORY_THEME = {
  concert: {
    banner: 'from-indigo-600/35 via-fuchsia-600/20 to-slate-900',
    badge: 'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-200',
    Icon: Music,
  },
  conference: {
    banner: 'from-cyan-600/35 via-indigo-600/20 to-slate-900',
    badge: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200',
    Icon: Mic2,
  },
  sports: {
    banner: 'from-emerald-600/35 via-teal-600/20 to-slate-900',
    badge: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
    Icon: Trophy,
  },
  theatre: {
    banner: 'from-amber-600/35 via-rose-600/20 to-slate-900',
    badge: 'border-amber-400/30 bg-amber-500/15 text-amber-200',
    Icon: Theater,
  },
  other: {
    banner: 'from-violet-600/35 via-slate-600/20 to-slate-900',
    badge: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
    Icon: Sparkles,
  },
};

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
  const [nowMs] = useState(() => Date.now());

  function updateFilter(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmitFilters(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleCategoryChip(category) {
    const next = { ...filters, category };
    setFilters(next);
    if (!category && !next.name && !next.venue && !next.minPrice && !next.maxPrice && !next.startDate && !next.endDate) {
      onReset();
    } else {
      onSearch(next);
    }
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

  const availableCount = events.filter(
    (e) => e.seatsAvailable > 0 && new Date(e.dateTime).getTime() > nowMs
  ).length;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-slate-950 p-6 shadow-2xl shadow-indigo-950/40 sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Live Event Lineup
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Upcoming Events
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Discover curated concerts, tech summits, championship matches, and stage premieres with atomic seat reservations.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Showing
              </p>
              <p className="text-xl font-extrabold text-white">{events.length} Events</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-2.5 backdrop-blur">
              <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-300/80">
                Bookable Now
              </p>
              <p className="text-xl font-extrabold text-emerald-300">{availableCount}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChip('')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filters.category === ''
                ? 'bg-white text-slate-950 shadow-sm'
                : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
            }`}
          >
            All Events
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChip(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filters.category === cat
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                  : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <form
        onSubmit={handleSubmitFilters}
        className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 shadow-xl backdrop-blur-md"
      >
        <div className="mb-3.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
          Search &amp; Filter Events
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search event name..."
              value={filters.name}
              onChange={(e) => updateFilter('name', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pr-3 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Venue..."
            value={filters.venue}
            onChange={(e) => updateFilter('venue', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
          />

          <select
            aria-label="Category"
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white transition focus:border-indigo-500 focus:outline-none"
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
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={(e) => updateFilter('maxPrice', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={(e) => updateFilter('startDate', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white transition focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={(e) => updateFilter('endDate', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white transition focus:border-indigo-500 focus:outline-none"
          />

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
            >
              Apply Filters
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {successMsg && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
          {successMsg}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-3xl border border-white/10 bg-slate-900/50"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-slate-900/30 py-16 text-center">
          <Ticket className="mx-auto mb-3 h-9 w-9 text-slate-600" />
          <p className="text-base font-semibold text-slate-300">No events match your criteria</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filters or check back soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const eventDate = new Date(event.dateTime);
            const isPast = eventDate.getTime() <= nowMs;
            const isSoldOut = event.seatsAvailable <= 0;
            const disabled = isPast || isSoldOut;

            let buttonLabel = 'Book Tickets';
            if (isPast) buttonLabel = 'Event Started';
            else if (isSoldOut) buttonLabel = 'Sold Out';

            const theme = CATEGORY_THEME[event.category] || CATEGORY_THEME.other;
            const CategoryIcon = theme.Icon;
            const monthLabel = eventDate
              .toLocaleString('en-US', { month: 'short' })
              .toUpperCase();
            const dayLabel = String(eventDate.getDate()).padStart(2, '0');

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:border-indigo-400/35 hover:shadow-indigo-950/50"
              >
                <div>
                  <div
                    className={`relative flex items-start justify-between bg-gradient-to-br ${theme.banner} p-5 pb-4`}
                  >
                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${theme.badge}`}
                      >
                        <CategoryIcon className="h-3 w-3" />
                        {event.category}
                      </span>
                      <p className="font-mono text-xs text-slate-300/80">{event.eventCode}</p>
                    </div>

                    <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-slate-950/75 px-3 py-1.5 text-center backdrop-blur">
                      <span className="text-[10px] font-bold tracking-widest text-indigo-300">
                        {monthLabel}
                      </span>
                      <span className="text-lg font-extrabold leading-tight text-white">
                        {dayLabel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 p-5 pt-4">
                    <h2 className="text-lg font-bold leading-snug text-white transition group-hover:text-indigo-200">
                      {event.name}
                    </h2>

                    <div className="space-y-1.5 text-sm text-slate-400">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-slate-500" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-slate-500" />
                        {eventDate.toLocaleString()}
                      </p>
                      <p className="flex flex-wrap items-center gap-2 pt-0.5">
                        <Users className="h-4 w-4 shrink-0 text-slate-500" />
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
                        {!isPast && event.seatsAvailable > 10 && (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            Available
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative flex items-center justify-between border-t border-dashed border-white/15 bg-slate-950/40 px-5 py-4">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#070913]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#070913]"
                  />

                  <div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Ticket Price
                    </span>
                    <p className="text-xl font-extrabold text-white">
                      ${Number(event.ticketPrice).toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedEvent(event)}
                    className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-none disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none"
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
