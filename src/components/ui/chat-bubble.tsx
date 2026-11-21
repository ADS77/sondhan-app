import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { colors, radii, spacing } from '@/theme';

type ChatBubbleProps = {
  text: string;
  isSent: boolean;
  timestamp: string;
  isRead?: boolean;
};

/**
 * ChatBubble Component
 *
 * Displays a single chat message bubble with:
 * - Different styling for sent vs received messages
 * - Timestamp
 * - Read status (for sent messages)
 */
export function ChatBubble({ text, isSent, timestamp, isRead }: ChatBubbleProps) {
  const timeString = formatMessageTime(timestamp);

  return (
    <View style={[styles.container, isSent ? styles.sentContainer : styles.receivedContainer]}>
      <View style={[styles.bubble, isSent ? styles.sentBubble : styles.receivedBubble]}>
        <AppText
          variant="body"
          style={[styles.text, isSent ? styles.sentText : styles.receivedText]}
        >
          {text}
        </AppText>
        <View style={styles.footer}>
          <AppText
            variant="caption"
            style={[styles.time, isSent ? styles.sentTime : styles.receivedTime]}
          >
            {timeString}
          </AppText>
          {isSent && (
            <AppText variant="caption" style={styles.sentTime}>
              {isRead ? '✓✓' : '✓'}
            </AppText>
          )}
        </View>
      </View>
    </View>
  );
}

/** Format timestamp to time string */
function formatMessageTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();

  // If today, show time only
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // If yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday ${date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  // Otherwise show date and time
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.xs / 2,
    paddingHorizontal: spacing.base,
  },
  sentContainer: {
    alignItems: 'flex-end',
  },
  receivedContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: radii.lg,
    padding: spacing.sm,
    gap: spacing.xs / 2,
  },
  sentBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radii.sm,
  },
  receivedBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radii.sm,
  },
  text: {
    lineHeight: 20,
  },
  sentText: {
    color: colors.textInverse,
  },
  receivedText: {
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    marginTop: spacing.xs / 2,
  },
  time: {
    fontSize: 11,
  },
  sentTime: {
    color: colors.textInverse,
    opacity: 0.8,
  },
  receivedTime: {
    color: colors.textSecondary,
  },
});
