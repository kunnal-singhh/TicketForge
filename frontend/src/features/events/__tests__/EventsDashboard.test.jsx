import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import EventsDashboard from '../EventsDashboard';

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents = [
  {
    id: 'evt-open',
    eventCode: 'ROCK-01',
    name: 'Midnight Rock Live',
    venue: 'Metro Arena',
    category: 'concert',
    dateTime: futureIso,
    ticketPrice: 55,
    seatsAvailable: 5,
  },
  {
    id: 'evt-sold',
    eventCode: 'SOLD-01',
    name: 'Sold Out Jazz',
    venue: 'Blue Note',
    category: 'concert',
    dateTime: futureIso,
    ticketPrice: 80,
    seatsAvailable: 0,
  },
  {
    id: 'evt-past',
    eventCode: 'PAST-01',
    name: 'Yesterday Conf',
    venue: 'Old Expo',
    category: 'conference',
    dateTime: pastIso,
    ticketPrice: 40,
    seatsAvailable: 25,
  },
];

describe('EventsDashboard', () => {
  let mockOnSearch;
  let mockOnBook;

  beforeEach(() => {
    mockOnSearch = vi.fn();
    mockOnBook = vi.fn().mockResolvedValue({ booking: { id: 'b1', totalPrice: 110 } });
  });

  it('disables Book button when event is sold out or already started, and enables it for available upcoming events', () => {
    render(
      <EventsDashboard
        events={sampleEvents}
        loading={false}
        error={null}
        onSearch={mockOnSearch}
        onReset={vi.fn()}
        onBook={mockOnBook}
      />
    );

    const openCard = screen.getByTestId('event-card-evt-open');
    const soldCard = screen.getByTestId('event-card-evt-sold');
    const pastCard = screen.getByTestId('event-card-evt-past');

    expect(within(openCard).getByRole('button', { name: /book/i })).toBeEnabled();
    expect(within(openCard).getByText(/only 5 left/i)).toBeInTheDocument();
    expect(within(soldCard).getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(within(pastCard).getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('opens ticket selector modal and submits booking for chosen ticket count', async () => {
    const user = userEvent.setup();

    render(
      <EventsDashboard
        events={sampleEvents}
        loading={false}
        error={null}
        onSearch={mockOnSearch}
        onReset={vi.fn()}
        onBook={mockOnBook}
      />
    );

    const openCard = screen.getByTestId('event-card-evt-open');
    await user.click(within(openCard).getByRole('button', { name: /book/i }));

    const dialog = screen.getByRole('dialog');
    const qtyInput = within(dialog).getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(within(dialog).getByRole('button', { name: /confirm booking/i }));

    expect(mockOnBook).toHaveBeenCalledWith('evt-open', 2, expect.any(String));
  });

  it('triggers onSearch with filter values', async () => {
    const user = userEvent.setup();

    render(
      <EventsDashboard
        events={sampleEvents}
        loading={false}
        error={null}
        onSearch={mockOnSearch}
        onReset={vi.fn()}
        onBook={mockOnBook}
      />
    );

    await user.type(screen.getByPlaceholderText(/search event name/i), 'Rock');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(mockOnSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Rock',
        category: 'concert',
      })
    );
  });
});
