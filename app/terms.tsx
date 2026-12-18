import { LegalDocumentView } from '@/features/legal/legal-document-view';
import { TERMS_OF_USE } from '@/features/legal/terms';

/** Outside (auth) and (app), so it opens before and after signing in. */
export default function TermsScreen() {
  return <LegalDocumentView document={TERMS_OF_USE} />;
}
