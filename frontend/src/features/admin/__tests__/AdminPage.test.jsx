import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import AdminDashboardView from '../AdminDashboardView';

const futureIso = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();

const existingEvents = [
  {
    id: 'evt-1',
    eventCode: 'CONF-26',
    name: 'Cloud Summit',
    venue: 'Expo Center',
    category: 'conference',
    dateTime: futureIso,
    ticketPrice: 120,
    seatsAvailable: 40,
  },
];

describe('AdminDashboardView', () => {
  it('allows admin to create an event, add seats, and delete an event', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue({});
    const onUpdate = vi.fn().mockResolvedValue({});
    const onDelete = vi.fn().mockResolvedValue({});
    const onAddSeats = vi.fn().mockResolvedValue({});

    render(
      <AdminDashboardView
        events={existingEvents}
        loading={false}
        error={null}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
        onAddSeats={onAddSeats}
      />
    );

    expect(screen.getByTestId('admin-kpi-total-events')).toHaveTextContent('1');
    expect(screen.getByTestId('admin-kpi-total-seats')).toHaveTextContent('40');

    await user.type(screen.getByLabelText(/event code/i), 'ROCK-99');
    await user.type(screen.getByLabelText(/event name/i), 'Festival Live');
    await user.type(screen.getByLabelText(/venue/i), 'Open Grounds');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.type(screen.getByLabelText(/date & time/i), '2026-12-25T19:00');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '75');
    await user.clear(screen.getByLabelText(/seats available/i));
    await user.type(screen.getByLabelText(/seats available/i), '150');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: 'ROCK-99',
        name: 'Festival Live',
        venue: 'Open Grounds',
        category: 'concert',
        ticketPrice: 75,
        seatsAvailable: 150,
      })
    );

    const row = screen.getByTestId('admin-event-evt-1');
    const seatsInput = within(row).getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '25');
    await user.click(within(row).getByRole('button', { name: /add seats/i }));
    expect(onAddSeats).toHaveBeenCalledWith('evt-1', 25);

    await user.click(within(row).getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith('evt-1');
  });
});
