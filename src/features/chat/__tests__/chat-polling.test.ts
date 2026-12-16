import { CHAT_POLL_INTERVAL_MS, getChatPollInterval } from '../chat-polling';

describe('getChatPollInterval', () => {
  it('polls once the chat has loaded, also through a failed refresh', () => {
    expect(getChatPollInterval({ status: 'success', data: [] }, true)).toBe(CHAT_POLL_INTERVAL_MS);
    expect(getChatPollInterval({ status: 'error', data: [] }, true)).toBe(CHAT_POLL_INTERVAL_MS);
  });

  it('stops when the first load failed, so the user retries instead of the timer', () => {
    expect(getChatPollInterval({ status: 'error', data: undefined }, true)).toBe(false);
  });

  it('stops while the screen is not visible', () => {
    expect(getChatPollInterval({ status: 'success', data: [] }, false)).toBe(false);
  });
});
