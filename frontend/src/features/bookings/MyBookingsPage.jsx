import MyBookingsView from './MyBookingsView';
import { useBookings } from './useBookings';

export default function MyBookingsPage() {
  const { bookings, loading, error, cancellingId, handleCancel } = useBookings();

  return (
    <MyBookingsView
      bookings={bookings}
      loading={loading}
      error={error}
      cancellingId={cancellingId}
      onCancel={handleCancel}
    />
  );
}
