import { formatBloodGroup, getDonationBlockReason } from '../blood-group';

describe('formatBloodGroup', () => {
  it('shortens backend enum names', () => {
    expect(formatBloodGroup('O_POSITIVE')).toBe('O+');
    expect(formatBloodGroup('AB_NEGATIVE')).toBe('AB−');
  });

  it('returns null for missing values', () => {
    expect(formatBloodGroup(null)).toBeNull();
    expect(formatBloodGroup(undefined)).toBeNull();
    expect(formatBloodGroup('')).toBeNull();
  });

  it('passes through unknown values unchanged', () => {
    expect(formatBloodGroup('BOMBAY')).toBe('BOMBAY');
  });
});

describe('getDonationBlockReason', () => {
  it('lets a donor give to the same group and to groups that can receive theirs', () => {
    expect(getDonationBlockReason('B_POSITIVE', 'B_POSITIVE')).toBeNull();
    expect(getDonationBlockReason('B_POSITIVE', 'AB_POSITIVE')).toBeNull();
    expect(getDonationBlockReason('O_NEGATIVE', 'A_NEGATIVE')).toBeNull();
  });

  it('explains why a donor cannot give to a patient of another group', () => {
    expect(getDonationBlockReason('B_POSITIVE', 'A_POSITIVE')).toBe(
      "Your blood group (B+) can't be given to a patient who needs A+.",
    );
    expect(getDonationBlockReason('O_POSITIVE', 'O_NEGATIVE')).not.toBeNull();
    expect(getDonationBlockReason('AB_POSITIVE', 'AB_NEGATIVE')).not.toBeNull();
  });

  it('asks for the blood group when the donor has none', () => {
    expect(getDonationBlockReason('UNKNOWN', 'A_POSITIVE')).toBe(
      'Add your blood group to your profile before accepting requests.',
    );
    expect(getDonationBlockReason(undefined, 'A_POSITIVE')).not.toBeNull();
  });

  it('leaves requests without a known group to the server', () => {
    expect(getDonationBlockReason('B_POSITIVE', undefined)).toBeNull();
    expect(getDonationBlockReason('B_POSITIVE', 'UNKNOWN')).toBeNull();
  });
});
