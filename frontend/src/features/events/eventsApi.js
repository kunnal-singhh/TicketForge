import http from '../../api/http';

export async function fetchUpcomingEvents() {
  const res = await http.get('/events');
  return res.data.data.events;
}

export async function searchEvents(filters) {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params[key] = value;
    }
  });
  const res = await http.get('/events/search', { params });
  return res.data.data.events;
}

export async function bookEventTickets(eventId, tickets, idempotencyKey) {
  const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
  const res = await http.post(`/events/${eventId}/book`, { tickets }, { headers });
  return res.data.data;
}
