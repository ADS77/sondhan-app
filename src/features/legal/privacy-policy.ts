import type { LegalDocument } from './legal-document';

/** Describes what the app and server really do. Change it together with the data handling. */
export const PRIVACY_POLICY: LegalDocument = {
  title: 'Privacy Policy',
  updatedOn: '18 December 2026',
  summary:
    'We use your details to connect donors with people who need blood. We do not sell them and show no advertising. Your phone number is shared only when you choose to share it.',
  sections: [
    {
      title: '1. What we collect',
      intro: 'You give us:',
      bullets: [
        'your name, email address, phone number and password',
        'your blood group and whether you are available to donate',
        'your district and city, and an address if you enter one',
        'a profile photo and blood report, if you upload them',
        "your requests: blood group, units, hospital, time needed and, if you add them, the patient's name and instructions",
        'your chat messages, questions, answers, ratings, reports and donations',
      ],
    },
    {
      title: '2. What is recorded while you use the app',
      bullets: [
        'Your location, only if you allow it and while you use the app. We keep the last position, not a history. You can pick your district and city instead.',
        'Your IP address and type of device or app when you sign in, change your password or do something else that matters for security.',
        'Your points, badges and notifications.',
      ],
    },
    {
      title: '3. Health details',
      paragraphs: [
        'Your blood group, blood report and donations say something about your health. We use them only to find matching donors, keep the waiting time between donations and check blood reports. By entering them you agree to this. You can delete a blood report at any time, or your whole account.',
      ],
    },
    {
      title: '4. What we use it for',
      bullets: [
        'to run your account and keep it safe',
        'to find donors nearby and tell them about requests',
        'to let donors and requesters chat and plan the donation',
        'to send codes, summaries of unread notifications and other messages about your account by email',
        'to give points and badges',
        'to look into reports and stop misuse',
      ],
    },
    {
      title: '5. What other users see',
      bullets: [
        'In the donor search: your name, photo, blood group, city, position to about 1 km, rating, badges and donation count. You can hide your name and photo, hide your donation count, or leave the search completely.',
        'In your requests: your name, the blood group, units, hospital, time needed and message.',
        "After a donor accepts: the exact place, the patient's name and your instructions, and the donor's name.",
        'In a chat: what you write there. Your phone number only if you tap Share number.',
      ],
      paragraphs: ['Your email address, home address, blood report and the date of your last donation are not shown to other users.'],
    },
    {
      title: '6. Who else receives data',
      bullets: [
        'Our team, as far as needed to check blood reports, look into reports and disputes, and give support.',
        'The companies that host our servers and deliver our emails.',
        'OpenStreetMap, to find a place on the map. It receives a town name or a position to about 100 metres, never your name or account.',
        'Authorities, if the law requires it.',
      ],
      paragraphs: ['Some of these companies may store data outside Bangladesh. We do not sell your data or share it for advertising.'],
    },
    {
      title: '7. How we protect it',
      paragraphs: [
        'Email addresses and phone numbers are stored encrypted, and passwords only in a form that cannot be read back. Files open through links that work for a few minutes. Still, no system is completely safe. If something happens that puts you at risk, we will tell you.',
      ],
    },
    {
      title: '8. How long we keep it',
      paragraphs: [
        'We keep your data while you have an account. When you delete it, your name, contact details, location, photo, documents, points, badges, notifications and sign-ins are deleted.',
        'Some things stay without your name, because others took part in them: donations, ratings, requests without patient details, and chat messages. Shared phone numbers and places are removed from chats, but anything you typed yourself stays.',
        'We also keep security records, such as sign-ins with the IP address, and reports, to look into misuse. Copies of sent emails are deleted after about 7 days.',
      ],
    },
    {
      title: '9. Your choices',
      bullets: [
        'See and correct your details under Profile.',
        'Change what others see, download your data or delete your account under Profile, Privacy & blocked people.',
        'Turn off location access in the settings of your phone.',
        'Ask us about your data, or object to how we use it, by email.',
      ],
    },
    {
      title: '10. Children and patients',
      paragraphs: [
        'Accounts are only for people aged 18 or older. If you enter details of a patient, make sure they or someone who may decide for them agrees. Write to us if a child has an account or if details about you were entered without your consent.',
      ],
    },
    {
      title: '11. Changes',
      paragraphs: [
        'The date at the top shows the latest version. We will tell you in the app or by email before an important change applies.',
      ],
    },
  ],
};
