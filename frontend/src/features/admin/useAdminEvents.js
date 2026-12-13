import { useCallback, useEffect, useState } from 'react';
import {
  addSeatsAdmin,
  createEventAdmin,
  deleteEventAdmin,
  fetchAllEventsAdmin,
  updateEventAdmin,
} from './adminApi';

export function useAdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAllEventsAdmin()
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

  const handleCreate = useCallback(async (payload) => {
    const created = await createEventAdmin(payload);
    setEvents((prev) => [...prev, created]);
    return created;
  }, []);

  const handleUpdate = useCallback(async (eventId, payload) => {
    const updated = await updateEventAdmin(eventId, payload);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
    return updated;
  }, []);

  const handleDelete = useCallback(async (eventId) => {
    await deleteEventAdmin(eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  }, []);

  const handleAddSeats = useCallback(async (eventId, seats) => {
    const updated = await addSeatsAdmin(eventId, seats);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
    return updated;
  }, []);

  return {
    events,
    loading,
    error,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleAddSeats,
  };
}
