import {
  changeSuspension,
  correctPoints,
  decideReport,
  findRewardPerson,
  getLedger,
  getPendingDocuments,
  getReports,
  updateRewardRule,
} from '../admin-api';

const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockPost = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockPut = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('@/api/client', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
  },
}));

const envelope = (data: unknown) => ({ data: { success: { data } } });
const person = { userId: 'u1', name: 'Test User', bloodGroup: null, documentVerified: false, points: 130 };

describe('admin api', () => {
  it('reads the files that wait for a decision', async () => {
    const document = { id: 'd1', docType: 'BLOOD_REPORT', ownerName: 'Test User', uploadedAtEpochMs: 1 };
    mockGet.mockResolvedValue(envelope([document]));

    await expect(getPendingDocuments()).resolves.toEqual([document]);
  });

  it('sends the edited version of a rule', async () => {
    const rule = { code: 'ACCEPTED_FAST', points: 25, limitMinutes: 60, enabled: true, version: 3 };
    mockPut.mockResolvedValue(envelope({ ...rule, version: 4 }));

    await expect(updateRewardRule(rule)).resolves.toMatchObject({ version: 4 });
    expect(mockPut).toHaveBeenCalledWith('/api/admin/rewards/rules/ACCEPTED_FAST', {
      points: 25,
      limitMinutes: 60,
      enabled: true,
      version: 3,
    });
  });

  it('keeps contact details out of the address', async () => {
    mockPost.mockResolvedValue(envelope(person));

    await expect(findRewardPerson('a@example.com')).resolves.toEqual(person);
    expect(mockPost).toHaveBeenCalledWith('/api/admin/rewards/people/search', { identifier: 'a@example.com' });
  });

  it('reads the history and sends a correction', async () => {
    const entry = {
      id: 'e1',
      code: 'ADMIN_CORRECTION',
      points: -20,
      createdAtEpochMs: 1,
      note: 'Entered twice',
      reversed: false,
      reversible: true,
    };
    mockGet.mockResolvedValue(envelope({ data: [entry], page: 0, size: 30, hasNext: false }));
    mockPost.mockResolvedValue(envelope(person));

    await expect(getLedger('u1', 0)).resolves.toEqual({ data: [entry], page: 0, hasNext: false });
    await correctPoints({ userId: 'u1', correctionId: 'c1', points: -20, reason: 'Entered twice' });
    expect(mockPost).toHaveBeenLastCalledWith('/api/admin/rewards/people/u1/corrections', {
      correctionId: 'c1',
      points: -20,
      reason: 'Entered twice',
    });
  });

  it('closes a report in the table it came from', async () => {
    const report = {
      source: 'CHAT' as const,
      id: 'r1',
      reportedUserId: 'u2',
      reportedName: 'Test User',
      reporterName: 'Other User',
      reason: 'SCAM',
      description: null,
      createdAtEpochMs: 1,
      otherReports: 2,
    };
    mockGet.mockResolvedValue(envelope([report]));
    mockPost.mockResolvedValue({ data: { success: {} } });

    await expect(getReports()).resolves.toEqual([report]);
    await decideReport({ report, justified: true });
    expect(mockPost).toHaveBeenLastCalledWith('/api/admin/reports/CHAT/r1/decision', {
      justified: true,
      note: undefined,
    });
  });

  it('suspends an account and lifts that again', async () => {
    const suspension = { id: 's1', reason: 'Spam', suspendedBy: 'The Admin', suspendedAtEpochMs: 1 };
    const status = { userId: 'u1', name: 'Test User', suspended: true, history: [suspension] };
    mockPost.mockResolvedValue(envelope(status));

    await expect(changeSuspension({ userId: 'u1', suspend: true, reason: 'Spam' })).resolves.toEqual(status);
    expect(mockPost).toHaveBeenLastCalledWith('/api/admin/accounts/u1/suspend', { reason: 'Spam' });

    await changeSuspension({ userId: 'u1', suspend: false, reason: 'A mistake' });
    expect(mockPost).toHaveBeenLastCalledWith('/api/admin/accounts/u1/lift', { reason: 'A mistake' });
  });
});
