import EventsDashboard from './EventsDashboard';
import { useEvents } from './useEvents';

export default function EventsPage() {
  const { events, loading, error, loadUpcoming, handleSearch, handleBook } = useEvents();

  return (
    <EventsDashboard
      events={events}
      loading={loading}
      error={error}
      onSearch={handleSearch}
      onReset={loadUpcoming}
      onBook={handleBook}
    />
  );
}
