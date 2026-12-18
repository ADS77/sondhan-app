import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/**
 * 36 Help & Support Screen
 * Design reference: Help.dc.html
 *
 * Help center with FAQ accordion, search, and contact options.
 */

type FAQ = {
  question: string;
  answer: string;
};

const FAQS: FAQ[] = [
  {
    question: 'How is my phone number protected?',
    answer:
      'It is never shown in search or profiles. It is shared only if you choose to share it inside a chat after a request is accepted.',
  },
  {
    question: 'Is donating through Sondhan free?',
    answer:
      'Yes. Voluntary donation is unpaid. Never pay or accept money for blood — report anyone who asks.',
  },
  {
    question: 'What does "verified donation" mean?',
    answer:
      'Both the donor and the requester confirmed the donation on Sondhan. It is not a medical record or hospital certificate.',
  },
  {
    question: 'How do I hide myself from searches?',
    answer:
      'Turn off "Available to donate" or "Discoverable as a donor" in Privacy settings.',
  },
  {
    question: 'I forgot my password',
    answer:
      'Tap "Forgot password" on the login screen and we will send a one-time code to your email.',
  },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number>(1);

  const toggleFAQ = (index: number) => {
    setExpandedIndex(expandedIndex === index ? -1 : index);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.navy} strokeWidth={1.8}>
            <Path d="m15 18-6-6 6-6" />
          </Svg>
        </Pressable>
        <AppText style={styles.headerTitle}>Help & support</AppText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.body}>
          {/* Search input */}
          <View style={styles.searchBar}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
              <Circle cx="11" cy="11" r="7" />
              <Path d="m20 20-3.5-3.5" />
            </Svg>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search help articles"
              placeholderTextColor="#94A3B8"
              accessibilityLabel="Search help"
            />
          </View>

          {/* Emergency warning */}
          <View style={styles.warningNote}>
            <Svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#B01E2E"
              strokeWidth={1.8}
              style={{ marginTop: 2 }}
            >
              <Path d="M12 9v4M12 17h.01" />
              <Path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            </Svg>
            <AppText style={styles.warningText}>
              In a medical emergency, call <AppText style={styles.warningTextBold}>999</AppText> or go to the nearest
              hospital. Sondhan helps find donors — it is not an emergency service.
            </AppText>
          </View>

          {/* Common questions */}
          <AppText style={styles.sectionTitle}>Common questions</AppText>

          <View style={styles.list}>
            {FAQS.map((faq, index) => {
              const isExpanded = expandedIndex === index;
              return (
                <View key={index} style={styles.faqItem}>
                  <Pressable
                    style={styles.faqButton}
                    onPress={() => toggleFAQ(index)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isExpanded }}
                  >
                    <AppText style={styles.faqQuestion}>{faq.question}</AppText>
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                      <Path d={isExpanded ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />
                    </Svg>
                  </Pressable>
                  {isExpanded && (
                    <View style={styles.faqAnswer}>
                      <AppText style={styles.faqAnswerText}>{faq.answer}</AppText>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {/* Contact us */}
          <AppText style={styles.sectionTitle}>Contact us</AppText>

          <View style={styles.list}>
            {/* Chat with support */}
            <Pressable style={styles.contactItem} accessibilityRole="button">
              <View style={styles.contactIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12z" />
                </Svg>
              </View>
              <View style={styles.contactContent}>
                <AppText style={styles.contactTitle}>Chat with support</AppText>
                <AppText style={styles.contactSubtitle}>Usually replies within 2 hours</AppText>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m9 18 6-6-6-6" />
              </Svg>
            </Pressable>

            {/* Report a safety concern */}
            <Pressable style={styles.contactItem} accessibilityRole="button">
              <View style={styles.contactIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="M5 21V4h11l-1.5 4L16 12H5" />
                </Svg>
              </View>
              <View style={styles.contactContent}>
                <AppText style={styles.contactTitle}>Report a safety concern</AppText>
                <AppText style={styles.contactSubtitle}>Harassment, fake requests, payment demands</AppText>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m9 18 6-6-6-6" />
              </Svg>
            </Pressable>

            <Pressable
              style={styles.contactItem}
              onPress={() => router.push('/terms')}
              accessibilityRole="button"
            >
              <View style={styles.contactIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                  <Path d="M14 3v6h6" />
                </Svg>
              </View>
              <View style={styles.contactContent}>
                <AppText style={styles.contactTitle}>Terms of Use</AppText>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m9 18 6-6-6-6" />
              </Svg>
            </Pressable>

            <Pressable
              style={[styles.contactItem, styles.contactItemLast]}
              onPress={() => router.push('/privacy-policy')}
              accessibilityRole="button"
            >
              <View style={styles.contactIcon}>
                <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                  <Path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                  <Path d="M14 3v6h6" />
                </Svg>
              </View>
              <View style={styles.contactContent}>
                <AppText style={styles.contactTitle}>Privacy Policy</AppText>
              </View>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth={1.8}>
                <Path d="m9 18 6-6-6-6" />
              </Svg>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.navy,
  },
  scrollView: {
    flex: 1,
  },
  body: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 32,
    gap: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.navy,
    minWidth: 0,
  },
  warningNote: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFF7F8',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDECEE',
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#B01E2E',
  },
  warningTextBold: {
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  list: {
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  faqButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    minHeight: 56,
    gap: 12,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.navy,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  faqAnswerText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  contactItemLast: {
    borderBottomWidth: 0,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactContent: {
    flex: 1,
    gap: 2,
  },
  contactTitle: {
    fontSize: 15,
    color: colors.navy,
  },
  contactSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
