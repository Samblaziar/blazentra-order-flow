/** The BLAZENTRA privacy policy shown inside the phone app. Keep it in step with the website's /privacy page. */
export const PRIVACY_POLICY_UPDATED = '19 December 2026';

export const PRIVACY_CONTACT_PHONE = '+254 758 473229';

export type PolicySection = { title: string; paragraphs?: string[]; bullets?: string[] };

export const PRIVACY_POLICY_INTRO =
  'BLAZENTRA GROUP LTD, Nairobi, Kenya, runs the BLAZENTRA marketplace and delivery service. This policy explains what information we collect when you use the BLAZENTRA app and website, why we collect it and the choices you have.';

export const PRIVACY_POLICY_SECTIONS: PolicySection[] = [
  {
    title: 'Information you give us',
    bullets: [
      'Account details: your name, email address and password. Your password is stored in protected form and we cannot read it.',
      'Contact and delivery details: your phone number and the delivery addresses and instructions you enter.',
      'Orders and bookings: the items or services you request, the outlet you choose, order notes and order history.',
      'Payments: the phone number you pay with, the amount, the payment reference and whether the payment succeeded. We never see or store your M-Pesa PIN or card details.',
      'Reviews and messages you send to us, vendors or riders.',
      'Vendor, rider and service-provider applications: business or personal details needed to verify you, such as business name, location, ID number and vehicle details.',
    ],
  },
  {
    title: 'In this app',
    paragraphs: [
      'The app keeps you signed in by saving a sign-in token in your phone\'s secure storage. It is removed when you sign out.',
      'The app does not ask for your location, contacts, photos, camera or microphone, and it contains no advertising or third-party tracking tools.',
    ],
  },
  {
    title: 'How we use your information',
    bullets: [
      'To create and secure your account.',
      'To take, prepare, deliver and track your orders and bookings.',
      'To confirm payments and keep transaction records.',
      'To send you updates about your orders and your account.',
      'To answer support requests, handle complaints and refunds, and prevent fraud or misuse.',
    ],
    paragraphs: ['We do not sell your personal information.'],
  },
  {
    title: 'Who we share it with',
    bullets: [
      'Vendors and service providers receive the order details they need to prepare your order.',
      'Riders receive your name, phone number, delivery address and instructions so they can deliver to you.',
      'Payment providers: Safaricom (M-Pesa) and Pesapal process your payments and receive your phone number, the amount and the payment reference.',
      'Messaging providers: Africa\'s Talking delivers SMS updates and receives your phone number and the message text. Where WhatsApp alerts are used, Meta (WhatsApp) receives the recipient\'s number and the message.',
      'Lovable hosts our app\'s accounts and data on our behalf.',
      'Authorities, when the law requires it.',
    ],
  },
  {
    title: 'How long we keep it',
    paragraphs: [
      'We keep your account information while your account is open. Order and payment records may be kept longer where the law requires us to keep financial records.',
    ],
  },
  {
    title: 'Your choices',
    bullets: [
      'You can ask us for a copy of the information we hold about you.',
      'You can ask us to correct information that is wrong.',
      'You can ask us to delete your account and the personal information linked to it.',
    ],
    paragraphs: [`To make any of these requests, contact us on ${PRIVACY_CONTACT_PHONE} by call or WhatsApp.`],
  },
  {
    title: 'Children',
    paragraphs: ['BLAZENTRA is not intended for children under 18, and we do not knowingly collect their information.'],
  },
  {
    title: 'Changes to this policy',
    paragraphs: ['When we change this policy we will update the date at the top. Significant changes will be announced in the app or on our website.'],
  },
  {
    title: 'Contact us',
    paragraphs: [`BLAZENTRA GROUP LTD, Nairobi, Kenya. Phone and WhatsApp: ${PRIVACY_CONTACT_PHONE}.`],
  },
];
