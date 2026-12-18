export interface LegalSection {
  title: string;
  /** Leads into the bullets. */
  intro?: string;
  bullets?: readonly string[];
  /** Shown after the bullets. */
  paragraphs?: readonly string[];
}

export interface LegalDocument {
  title: string;
  updatedOn: string;
  summary: string;
  sections: readonly LegalSection[];
}

/** Also named in the server's requests to the map service. The mailbox must exist before release. */
export const LEGAL_CONTACT_EMAIL = 'team@sondhan.app';
