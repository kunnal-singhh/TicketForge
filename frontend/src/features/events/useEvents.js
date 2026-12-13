import { useCallback, useEffect, useState } from 'react';
import { bookEventTickets, fetchUpcomingEvents, searchEvents } from './eventsApi';

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchUpcomingEvents()
      .then((data) => {
        if (active) setEvents(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load events.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      const data = await searchEvents(filters);
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Failed to search events.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleBook = useCallback(async (eventId, tickets, idempotencyKey) => {
    try {
      const result = await bookEventTickets(eventId, tickets, idempotencyKey);
      setEvents((prev) =>
        prev.map((evt) =>
          evt.id === eventId
            ? { ...evt, seatsAvailable: result.seatsRemaining }
            : evt
        )
      );
      return result;
    } catch (err) {
      if (err.status === 409) {
        fetchUpcomingEvents().then(setEvents).catch(() => {});
      }
      throw err;
    }
  }, []);

  return {
    events,
    loading,
    error,
    loadUpcoming,
    handleSearch,
    handleBook,
  };
}
