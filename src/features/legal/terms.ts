import type { LegalDocument } from './legal-document';

export const TERMS_OF_USE: LegalDocument = {
  title: 'Terms of Use',
  updatedOn: '18 December 2026',
  summary:
    'Sondhan connects people who need blood with voluntary donors. It is not a medical or emergency service, and blood is never bought or sold here.',
  sections: [
    {
      title: '1. About these terms',
      paragraphs: [
        'These terms apply between you and the team that runs Sondhan ("we"). By creating an account you agree to them. If you do not agree, please do not use the app.',
      ],
    },
    {
      title: '2. What Sondhan does',
      paragraphs: [
        'You can search for donors, create blood requests, accept requests, chat and plan a donation. We do not collect, test, store or transport blood, and we do not employ the donors.',
        'We cannot promise that a donor will be found, will reply or will arrive. Keep looking for blood in other ways too, such as hospitals and blood banks.',
      ],
    },
    {
      title: '3. In an emergency',
      paragraphs: ['Call 999 or go to the nearest hospital. Do not rely on Sondhan alone.'],
    },
    {
      title: '4. Your account',
      bullets: [
        'You must be at least 18 years old.',
        'Give your real name, your own email address and phone number, and your correct blood group.',
        'Use one account, and only for yourself. You may request blood for someone else.',
        'Keep your password secret. Change it under Security if someone else may know it.',
      ],
    },
    {
      title: '5. Blood is never for sale',
      paragraphs: [
        'Donating through Sondhan is voluntary and unpaid. Do not offer, ask for or accept money or gifts for blood. Please report anyone who does.',
        'Points, levels and badges are a thank-you. They have no money value, cannot be exchanged or transferred, and may be corrected or removed if they were given by mistake or through misuse.',
      ],
    },
    {
      title: '6. If you donate',
      bullets: [
        'Donate only if you feel healthy. The doctor or blood bank decides whether you can donate.',
        'Sondhan asks for at least 90 days between two donations. Medical staff may ask you to wait longer.',
        'Answer health questions from medical staff honestly.',
        'Accepting a request does not force you to donate. If you cannot come, withdraw as early as you can so another donor can be found.',
      ],
    },
    {
      title: '7. If you request blood',
      bullets: [
        'Create only real requests, with the correct blood group, hospital and time.',
        'Make sure the patient, or someone who may decide for them, agrees that you share their details.',
        'The hospital must check the blood group, test the blood and do the cross-match before it is used.',
        'Confirm a donation only if it took place. If you do not answer within 3 days after a donor reports it, it counts as confirmed.',
        'Close or cancel the request when blood is no longer needed.',
      ],
    },
    {
      title: '8. What "verified" means',
      paragraphs: [
        'A verified donor has uploaded a blood report that our team looked at. A verified donation was confirmed in the app. Neither is a medical certificate, and neither replaces the tests of a hospital or blood bank.',
      ],
    },
    {
      title: '9. How to treat others',
      intro: 'You may not:',
      bullets: [
        'harass, threaten or deceive anyone',
        'create false requests, donations, documents or ratings',
        'pretend to be someone else',
        "collect or pass on other people's details, or use them for anything other than the donation",
        'send advertising',
        'disturb or break into the app, or read it out automatically',
      ],
    },
    {
      title: '10. Meeting people',
      paragraphs: [
        'We do not check the identity or background of users. Meet at the hospital or blood bank, not at a private place. You decide whether to share your phone number.',
        'You can report or block a person from their profile or from the chat.',
      ],
    },
    {
      title: '11. Suspending accounts',
      paragraphs: [
        'We may suspend an account that breaks these terms or puts others at risk. If you think this was a mistake, write to us and we will look at it again.',
        'You can delete your account at any time under Profile, Privacy & blocked people. If a reported donation still waits to be confirmed, this has to be settled first.',
      ],
    },
    {
      title: '12. What you share',
      paragraphs: [
        'What you write and upload stays yours. You allow us to store it and show it to others as far as the app needs this to work. The Privacy Policy explains who sees what.',
      ],
    },
    {
      title: '13. Our responsibility',
      paragraphs: [
        'Sondhan is free and offered as it is. It can be unavailable or contain mistakes. As far as the law allows, we are not responsible for what users do, for medical results, or for loss because no donor was found or the app did not work.',
        'Nothing in these terms limits responsibility that the law does not allow us to limit.',
      ],
    },
    {
      title: '14. Changes and law',
      paragraphs: [
        'We may change these terms. The date at the top shows the latest version, and we will tell you in the app or by email before an important change applies.',
        'The laws of Bangladesh apply to these terms.',
      ],
    },
  ],
};
