/** Donors who hide their name are called "Donor #1234" by the server. */
const HIDDEN_NAME = /^Donor #\d+$/;

/** How to call a donor in a sentence. */
export function getDonorFirstName(name: string): string {
  return HIDDEN_NAME.test(name) ? name : name.trim().split(/\s+/)[0];
}

export function getDonorInitials(name: string): string {
  if (HIDDEN_NAME.test(name)) {
    return '#';
  }
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
}
