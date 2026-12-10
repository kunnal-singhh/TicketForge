import http from '../../api/http';

export async function fetchAllEventsAdmin() {
  const res = await http.get('/events/search', { params: { includePast: true } });
  return res.data.data.events;
}

export async function createEventAdmin(payload) {
  const res = await http.post('/events', payload);
  return res.data.data.event;
}

export async function updateEventAdmin(eventId, payload) {
  const res = await http.put(`/events/${eventId}`, payload);
  return res.data.data.event;
}

export async function deleteEventAdmin(eventId) {
  await http.delete(`/events/${eventId}`);
}

export async function addSeatsAdmin(eventId, seats) {
  const res = await http.post(`/events/${eventId}/add-seats`, { seats });
  return res.data.data.event;
}
