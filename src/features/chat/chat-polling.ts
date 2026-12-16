export const CHAT_POLL_INTERVAL_MS = 5000;

/**
 * How often to look for new messages, for TanStack's refetchInterval. A first
 * load that failed waits for the user's retry instead of hitting the server
 * again on every tick; a failed refresh keeps polling so the chat recovers.
 */
export function getChatPollInterval(
  state: { status: string; data: unknown },
  isVisible: boolean
): number | false {
  const firstLoadFailed = state.status === 'error' && state.data === undefined;
  return isVisible && !firstLoadFailed ? CHAT_POLL_INTERVAL_MS : false;
}
