import { useCallback, useEffect, useState } from 'react';
import { cancelBookingById, fetchMyBookings } from './bookingsApi';

export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchMyBookings()
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load bookings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = useCallback(async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      const result = await cancelBookingById(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'cancelled', cancelledAt: result.booking.cancelledAt }
            : b
        )
      );
      return result;
    } catch (err) {
      setError(err.message || 'Failed to cancel booking.');
      throw err;
    } finally {
      setCancellingId(null);
    }
  }, []);

  return {
    bookings,
    loading,
    error,
    cancellingId,
    handleCancel,
    reload: loadBookings,
  };
}
