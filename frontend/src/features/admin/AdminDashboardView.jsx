import { useState } from 'react';
import { CalendarCheck2, Edit3, Flame, Layers, PlusCircle, Trash2, Users } from 'lucide-react';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'];

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: 50,
  seatsAvailable: 100,
};

function toDateTimeLocal(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminDashboardView({
  events,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onAddSeats,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [nowMs] = useState(() => Date.now());

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(evt) {
    setEditingId(evt.id);
    setForm({
      eventCode: evt.eventCode,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      dateTime: toDateTimeLocal(evt.dateTime),
      ticketPrice: evt.ticketPrice,
      seatsAvailable: evt.seatsAvailable,
    });
    setFormError('');
    setFeedback('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFeedback('');
    setSubmitting(true);

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editingId) {
        await onUpdate(editingId, payload);
        setFeedback('Event updated successfully.');
        setEditingId(null);
      } else {
        await onCreate(payload);
        setFeedback('Event created successfully.');
      }
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || 'Failed to save event.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddSeatsClick(eventId) {
    setFormError('');
    setFeedback('');
    const seats = Number(seatInputs[eventId] ?? 10);
    try {
      await onAddSeats(eventId, seats);
      setFeedback(`Added ${seats} seat(s) successfully.`);
    } catch (err) {
      setFormError(err.message || 'Failed to add seats.');
    }
  }

  async function handleDeleteClick(eventId) {
    setFormError('');
    setFeedback('');
    try {
      await onDelete(eventId);
      if (editingId === eventId) cancelEdit();
      setFeedback('Event deleted.');
    } catch (err) {
      setFormError(err.message || 'Failed to delete event.');
    }
  }

  const totalEvents = events.length;
  const upcomingCount = events.filter(
    (evt) => new Date(evt.dateTime).getTime() > nowMs
  ).length;
  const soldOutCount = events.filter((evt) => evt.seatsAvailable <= 0).length;
  const totalSeats = events.reduce((sum, evt) => sum + Number(evt.seatsAvailable || 0), 0);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-slate-950 p-6 shadow-xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
          Organizer Console
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
          Admin Event Management
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Create, update, delete events, and allocate additional seats.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div
          data-testid="admin-kpi-total-events"
          className="rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Events
            </p>
            <Layers className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">{totalEvents}</p>
        </div>
        <div
          data-testid="admin-kpi-upcoming"
          className="rounded-2xl border border-indigo-500/25 bg-indigo-950/25 p-5 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/80">
              Upcoming
            </p>
            <CalendarCheck2 className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-indigo-300">{upcomingCount}</p>
        </div>
        <div
          data-testid="admin-kpi-sold-out"
          className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-5 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-rose-300/80">
              Sold Out
            </p>
            <Flame className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-400">{soldOutCount}</p>
        </div>
        <div
          data-testid="admin-kpi-total-seats"
          className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-5 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-300/80">
              Total Seats Left
            </p>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-300">{totalSeats}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-xl backdrop-blur"
      >
        <h2 className="mb-4 text-lg font-bold text-white">
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>

        {(formError || error) && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            {formError || error}
          </div>
        )}

        {feedback && (
          <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="admin-code" className="mb-1 block text-xs font-medium text-slate-300">
              Event Code
            </label>
            <input
              id="admin-code"
              type="text"
              required
              value={form.eventCode}
              onChange={(e) => updateField('eventCode', e.target.value)}
              placeholder="ROCK-2026"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-name" className="mb-1 block text-xs font-medium text-slate-300">
              Event Name
            </label>
            <input
              id="admin-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Summer Music Festival"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-venue" className="mb-1 block text-xs font-medium text-slate-300">
              Venue
            </label>
            <input
              id="admin-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              placeholder="Metro Arena"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-category" className="mb-1 block text-xs font-medium text-slate-300">
              Category
            </label>
            <select
              id="admin-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-datetime" className="mb-1 block text-xs font-medium text-slate-300">
              Date &amp; Time
            </label>
            <input
              id="admin-datetime"
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => updateField('dateTime', e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-price" className="mb-1 block text-xs font-medium text-slate-300">
                Ticket Price ($)
              </label>
              <input
                id="admin-price"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={(e) => updateField('ticketPrice', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-seats" className="mb-1 block text-xs font-medium text-slate-300">
                Seats Available
              </label>
              <input
                id="admin-seats"
                type="number"
                min={0}
                step={1}
                required
                value={form.seatsAvailable}
                onChange={(e) => updateField('seatsAvailable', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            <PlusCircle className="h-4 w-4" />
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Update Event'
              : 'Create Event'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">Managed Events</h2>

        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-400">No events created yet.</p>
        ) : (
          <div className="space-y-3">
            {events.map((evt) => (
              <div
                key={evt.id}
                data-testid={`admin-event-${evt.id}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:flex-row lg:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-300">
                      {evt.eventCode}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs capitalize text-slate-300">
                      {evt.category}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-white">{evt.name}</h3>
                  <p className="text-xs text-slate-400">
                    {evt.venue} • {new Date(evt.dateTime).toLocaleString()} • $
                    {Number(evt.ticketPrice).toFixed(2)} •{' '}
                    <strong className="text-slate-200">{evt.seatsAvailable}</strong> seats
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      aria-label={`Seats to add for ${evt.name}`}
                      value={seatInputs[evt.id] ?? 10}
                      onChange={(e) =>
                        setSeatInputs((prev) => ({
                          ...prev,
                          [evt.id]: e.target.value,
                        }))
                      }
                      className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeatsClick(evt.id)}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      Add Seats
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEdit(evt)}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteClick(evt.id)}
                    className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
