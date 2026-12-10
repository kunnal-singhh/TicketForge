import http from '../../api/http';

export async function fetchMyBookings() {
  const res = await http.get('/bookings/me');
  return res.data.data.bookings;
}

export async function cancelBookingById(bookingId) {
  const res = await http.post(`/bookings/${bookingId}/cancel`);
  return res.data.data;
}
