import { donationsApi } from '../donations-api';

const mockPost = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../client', () => ({
  apiClient: {
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
  },
}));

/** Exactly the fields of the backend `DonationDto` record. */
const donationDto = {
  id: 'donation-1',
  requestId: 'request-1',
  donorId: 'donor-1',
  requesterId: 'requester-1',
  bloodGroup: 'O_NEGATIVE',
  donatedAtEpochMs: 1_766_000_000_000,
  rating: null,
  review: null,
  canRate: false,
};

const envelope = (data: unknown) => ({ data: { success: { data } } });

describe('donationsApi', () => {
  beforeEach(() => {
    mockPost.mockReset();
    mockGet.mockReset();
  });

  it('parses the completion response and sends the fields the backend reads', async () => {
    mockPost.mockResolvedValue(envelope(donationDto));
    const body = { donatedAt: '2026-12-16T09:00:00.000Z', notes: 'Ward 4' };

    await expect(donationsApi.markComplete('request-1', body)).resolves.toEqual(donationDto);
    expect(mockPost).toHaveBeenCalledWith('/api/donations/request-1/complete', body);
  });

  it('parses the approval response and sends rating and review', async () => {
    const approved = { ...donationDto, rating: 5, review: 'Thank you' };
    mockPost.mockResolvedValue(envelope(approved));
    const body = { rating: 5, review: 'Thank you' };

    await expect(donationsApi.approveDonation('request-1', body)).resolves.toEqual(approved);
    expect(mockPost).toHaveBeenCalledWith('/api/donations/request-1/approve', body);
  });

  it('sends the dispute reason as a single text field', async () => {
    mockPost.mockResolvedValue(envelope(donationDto));

    await donationsApi.disputeDonation('request-1', { reason: 'Donor never arrived' });

    expect(mockPost).toHaveBeenCalledWith('/api/donations/request-1/dispute', {
      reason: 'Donor never arrived',
    });
  });

  it('rates a donation by its own id, not by the request id', async () => {
    mockPost.mockResolvedValue({ data: { success: { message: 'rated' } } });

    await donationsApi.rateDonation('donation-1', { rating: 4 });

    expect(mockPost).toHaveBeenCalledWith('/api/donations/donation-1/rating', { rating: 4 });
  });

  it('parses donation history', async () => {
    mockGet.mockResolvedValue(envelope([donationDto]));

    await expect(donationsApi.getMyDonationHistory()).resolves.toEqual([donationDto]);
  });
});
