import AdminDashboardView from './AdminDashboardView';
import { useAdminEvents } from './useAdminEvents';

export default function AdminPage() {
  const {
    events,
    loading,
    error,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleAddSeats,
  } = useAdminEvents();

  return (
    <AdminDashboardView
      events={events}
      loading={loading}
      error={error}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onAddSeats={handleAddSeats}
    />
  );
}
