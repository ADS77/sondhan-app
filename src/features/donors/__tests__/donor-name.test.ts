import { getDonorFirstName, getDonorInitials } from '../donor-name';

describe('donor names', () => {
  it('shortens a real name', () => {
    expect(getDonorFirstName('Rahim Uddin')).toBe('Rahim');
    expect(getDonorInitials('Rahim Uddin Ahmed')).toBe('RA');
    expect(getDonorInitials('Rahim')).toBe('RA');
  });

  it('keeps a hidden name whole', () => {
    expect(getDonorFirstName('Donor #0421')).toBe('Donor #0421');
    expect(getDonorInitials('Donor #0421')).toBe('#');
  });
});
