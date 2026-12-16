import { getMyDocuments, uploadDocument } from '../documents-api';

const mockPost = jest.fn<Promise<{ data: unknown }>, unknown[]>();
const mockGet = jest.fn<Promise<{ data: unknown }>, unknown[]>();

jest.mock('../client', () => ({
  apiClient: {
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
  },
}));

/** Exactly the fields of the backend `DocumentDto` record. */
const documentDto = {
  id: 'document-1',
  docType: 'BLOOD_REPORT',
  originalFilename: 'report.pdf',
  contentType: 'application/pdf',
  sizeBytes: 1000,
  createdAtEpochMs: 1_766_000_000_000,
  verificationStatus: 'REJECTED',
  rejectionReason: 'Not readable',
};

const envelope = (data: unknown) => ({ data: { success: { data } } });

describe('documents api', () => {
  it('reads the result of the check', async () => {
    mockGet.mockResolvedValue(envelope([documentDto]));

    const [document] = await getMyDocuments();

    expect(document).toMatchObject({ verificationStatus: 'REJECTED', rejectionReason: 'Not readable' });
  });

  it('sends the file as a form, not as JSON', async () => {
    mockPost.mockResolvedValue(envelope({ ...documentDto, verificationStatus: 'UNVERIFIED', rejectionReason: null }));

    await uploadDocument('BLOOD_REPORT', { uri: 'file:///report.pdf', name: 'report.pdf', type: 'application/pdf' });

    const [url, form, config] = mockPost.mock.calls[0];
    expect(url).toBe('/api/documents');
    expect(form).toBeInstanceOf(FormData);
    expect(config).toMatchObject({ headers: { 'Content-Type': 'multipart/form-data' } });
  });
});
