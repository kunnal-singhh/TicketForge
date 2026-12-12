import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import MyBookingsView from '../MyBookingsView';

const futureIso = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const bookings = [
  {
    id: 'bkg-active',
    tickets: 2,
    unitPriceSnapshot: 50,
    totalPrice: 100,
    status: 'confirmed',
    bookedAt: '2026-06-01T10:00:00.000Z',
    event: {
      id: 'evt-1',
      eventCode: 'LIVE-01',
      name: 'Future Concert',
      venue: 'Grand Hall',
      category: 'concert',
      dateTime: futureIso,
    },
  },
  {
    id: 'bkg-cancelled',
    tickets: 1,
    unitPriceSnapshot: 75,
    totalPrice: 75,
    status: 'cancelled',
    bookedAt: '2026-05-20T10:00:00.000Z',
    event: {
      id: 'evt-2',
      eventCode: 'THEA-01',
      name: 'Stage Drama',
      venue: 'Royal Theatre',
      category: 'theatre',
      dateTime: futureIso,
    },
  },
  {
    id: 'bkg-past',
    tickets: 3,
    unitPriceSnapshot: 30,
    totalPrice: 90,
    status: 'confirmed',
    bookedAt: '2026-04-01T10:00:00.000Z',
    event: {
      id: 'evt-3',
      eventCode: 'PAST-01',
      name: 'Past Match',
      venue: 'City Stadium',
      category: 'sports',
      dateTime: pastIso,
    },
  },
];

describe('MyBookingsView', () => {
  it('renders Cancel button only for confirmed upcoming bookings and calls onCancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn().mockResolvedValue({});

    render(
      <MyBookingsView
        bookings={bookings}
        loading={false}
        error={null}
        cancellingId={null}
        onCancel={onCancel}
      />
    );

    const activeCard = screen.getByTestId('booking-card-bkg-active');
    const cancelledCard = screen.getByTestId('booking-card-bkg-cancelled');
    const pastCard = screen.getByTestId('booking-card-bkg-past');

    const cancelBtn = within(activeCard).getByRole('button', { name: /cancel booking/i });
    expect(cancelBtn).toBeEnabled();
    expect(within(cancelledCard).queryByRole('button', { name: /cancel booking/i })).toBeNull();
    expect(within(pastCard).queryByRole('button', { name: /cancel booking/i })).toBeNull();

    await user.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledWith('bkg-active');
  });

  it('opens Digital Ticket Pass modal when clicking View Pass on a confirmed booking', async () => {
    const user = userEvent.setup();

    render(
      <MyBookingsView
        bookings={bookings}
        loading={false}
        error={null}
        cancellingId={null}
        onCancel={vi.fn()}
      />
    );

    const activeCard = screen.getByTestId('booking-card-bkg-active');
    await user.click(within(activeCard).getByRole('button', { name: /view pass/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/ticket forge pass/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/bkg-active/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/LIVE-01/i)).toBeInTheDocument();
  });
});
