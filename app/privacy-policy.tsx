import { LegalDocumentView } from '@/features/legal/legal-document-view';
import { PRIVACY_POLICY } from '@/features/legal/privacy-policy';

/** Outside (auth) and (app), so it opens before and after signing in. */
export default function PrivacyPolicyScreen() {
  return <LegalDocumentView document={PRIVACY_POLICY} />;
}
