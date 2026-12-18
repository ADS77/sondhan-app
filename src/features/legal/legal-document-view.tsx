import * as Linking from 'expo-linking';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader, AppText } from '@/components/ui';
import { colors, components, radii, spacing } from '@/theme';

import { LEGAL_CONTACT_EMAIL, type LegalDocument, type LegalSection } from './legal-document';

/** One legal text as a full page. */
export function LegalDocumentView({ document }: { document: LegalDocument }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <AppHeader title={document.title} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}>
        <AppText variant="bodySmall" color="textSecondary">
          Last updated: {document.updatedOn}
        </AppText>
        <View style={styles.summary}>
          <AppText variant="h3">In short</AppText>
          <AppText>{document.summary}</AppText>
        </View>
        {document.sections.map((section) => (
          <Section key={section.title} section={section} />
        ))}
        <View style={styles.section}>
          <AppText variant="h3" accessibilityRole="header">
            Contact
          </AppText>
          <AppText color="textSecondary">
            Questions? Write to{' '}
            <AppText
              color="primary"
              accessibilityRole="link"
              // Without a mail app nothing opens; the address stays readable and can be copied
              onPress={() => void Linking.openURL(`mailto:${LEGAL_CONTACT_EMAIL}`).catch(() => undefined)}
            >
              {LEGAL_CONTACT_EMAIL}
            </AppText>
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ section: { title, intro, bullets = [], paragraphs = [] } }: { section: LegalSection }) {
  return (
    <View style={styles.section}>
      <AppText variant="h3" accessibilityRole="header">
        {title}
      </AppText>
      {intro && <AppText color="textSecondary">{intro}</AppText>}
      {bullets.map((text) => (
        <View key={text} style={styles.bullet}>
          <AppText color="textSecondary">•</AppText>
          <AppText color="textSecondary" style={styles.bulletText}>
            {text}
          </AppText>
        </View>
      ))}
      {paragraphs.map((text) => (
        <AppText key={text} color="textSecondary">
          {text}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  summary: {
    padding: spacing.base,
    gap: spacing.xs,
    borderRadius: radii.md,
    borderWidth: components.border.default,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  section: {
    gap: spacing.sm,
  },
  bullet: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bulletText: {
    flex: 1,
  },
});
