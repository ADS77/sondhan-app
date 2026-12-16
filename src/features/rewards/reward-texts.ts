/** What people read for each `RewardCode` of the server. */
const REWARD_TITLES: Record<string, string> = {
  DONATION_CONFIRMED: 'Confirmed donation',
  ACCEPTED_VERY_FAST: 'Accepted a request very quickly',
  ACCEPTED_FAST: 'Accepted a request quickly',
  ACCEPTED_SOON: 'Accepted a request within hours',
  URGENT_REQUEST: 'Helped with an urgent request',
  CRITICAL_REQUEST: 'Helped with a critical request',
  RARE_BLOOD_GROUP: 'Donated for a rare blood group',
  CHECKED_BLOOD_REPORT: 'Donated with a checked blood report',
  FIVE_STARS: 'Five stars from the requester',
  FOUR_STARS: 'Four stars from the requester',
  REQUEST_COMPLETED: 'Completed a blood request',
  CLAIM_ANSWERED: 'Answered a donor in time',
  DONOR_RATED: 'Rated your donor',
  GOOD_REQUESTER: 'Good rating from your donor',
  FIRST_DONATION: 'Your first donation',
  BLOOD_REPORT_APPROVED: 'Blood report approved',
  PROFILE_COMPLETED: 'Completed your profile',
  ADMIN_CORRECTION: 'Corrected by the Sondhan team',
  REVERSED: 'Earlier points reversed',
};

/** The server can learn new rules before this app does. */
export function getRewardTitle(code: string): string {
  return REWARD_TITLES[code] ?? 'Points earned';
}

/** Without numbers: admins can change those at any time. */
export const WAYS_TO_EARN = [
  'Donate blood. You earn more when you answer quickly, or when the request is urgent or for a rare group.',
  'Upload a blood report and have it checked.',
  'Confirm a donation within a day, and rate your donor.',
  'Add a profile photo.',
] as const;
