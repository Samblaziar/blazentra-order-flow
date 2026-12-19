import { Link } from "react-router-dom";

const CONTACT_PHONE = "+254 758 473229";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-10">
    <h2 className="text-xl font-bold text-foreground">{title}</h2>
    <div className="mt-3 space-y-3 text-base leading-7 text-muted-foreground">{children}</div>
  </section>
);

const List = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc space-y-2 pl-5">
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
);

const PrivacyPolicy = () => (
  <main className="min-h-screen bg-background">
    <article className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: 19 December 2026</p>
      <p className="mt-6 text-base leading-7 text-muted-foreground">
        BLAZENTRA GROUP LTD, Nairobi, Kenya, runs the BLAZENTRA marketplace and delivery service. This policy
        explains what information we collect when you use the BLAZENTRA website and the BLAZENTRA phone app, why
        we collect it and the choices you have.
      </p>

      <Section title="Information you give us">
        <List
          items={[
            "Account details: your name, email address and password. Your password is stored in protected form and we cannot read it.",
            "Contact and delivery details: your phone number and the delivery addresses and instructions you enter.",
            "Orders and bookings: the items or services you request, the outlet you choose, order notes and order history.",
            "Payments and wallet deposits: the phone number you pay with, the amount, the payment reference and whether the payment succeeded. We never see or store your M-Pesa PIN or card details.",
            "Reviews and messages you send to us, vendors or riders.",
            "Vendor, rider and service-provider applications: business or personal details needed to verify you, such as business name, location, ID number and vehicle details.",
          ]}
        />
      </Section>

      <Section title="How we use your information">
        <List
          items={[
            "To create and secure your account.",
            "To take, prepare, deliver and track your orders and bookings.",
            "To confirm payments and keep transaction records.",
            "To send you updates about your orders and your account.",
            "To answer support requests, handle complaints and refunds, and prevent fraud or misuse.",
          ]}
        />
        <p>We do not sell your personal information.</p>
      </Section>

      <Section title="Who we share it with">
        <List
          items={[
            "Vendors and service providers receive the order details they need to prepare your order.",
            "Riders receive your name, phone number, delivery address and instructions so they can deliver to you.",
            "Payment providers: Safaricom (M-Pesa) and Pesapal process your payments and receive your phone number, the amount and the payment reference.",
            "Messaging providers: Africa's Talking delivers SMS updates and receives your phone number and the message text. Where WhatsApp alerts are used, Meta (WhatsApp) receives the recipient's number and the message.",
            "Lovable hosts our accounts and data on our behalf.",
            "Authorities, when the law requires it.",
          ]}
        />
      </Section>

      <Section title="The BLAZENTRA phone app">
        <p>
          The app keeps you signed in by saving a sign-in token in your phone's secure storage. It is removed when
          you sign out.
        </p>
        <p>
          The app does not ask for your location, contacts, photos, camera or microphone, and it contains no
          advertising or third-party tracking tools.
        </p>
      </Section>

      <Section title="This website: what is stored in your browser">
        <List
          items={[
            "When you sign in, your browser stores a sign-in token so you stay signed in. It is removed when you sign out.",
            "Your cart and wishlist are saved in your browser so they are still there when you come back.",
            "If you turn on notifications, your browser gives us a notification address for that device so we can send you order updates. You can turn this off in your browser at any time.",
            "Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.",
          ]}
        />
        <p>
          The website's fonts are loaded from Google Fonts, so your browser contacts Google and shares your IP
          address with it when a page loads.
        </p>
      </Section>

      <Section title="This website: visit statistics">
        <p>
          We use Lovable's analytics to understand how the website is used. It uses no cookies, stores nothing on
          your device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us.{" "}
          <a
            href="https://lovable.dev/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline"
          >
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>
          It records the pages visited, where visitors came from, their country, browser, operating system and
          device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked.
          Detailed data is kept for 90 days and daily summaries for a year.
        </p>
        <p>
          We record clicks for every visitor, unless your browser sends a Global Privacy Control signal. We count
          basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses
          no cookies and doesn't identify you.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your account information while your account is open. Order and payment records may be kept
          longer where the law requires us to keep financial records.
        </p>
      </Section>

      <Section title="Your choices">
        <List
          items={[
            "You can ask us for a copy of the information we hold about you.",
            "You can ask us to correct information that is wrong.",
            "You can ask us to delete your account and the personal information linked to it.",
          ]}
        />
        <p>To make any of these requests, contact us on {CONTACT_PHONE} by call or WhatsApp.</p>
      </Section>

      <Section title="Children">
        <p>BLAZENTRA is not intended for children under 18, and we do not knowingly collect their information.</p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          When we change this policy we will update the date at the top. Significant changes will be announced in
          the app or on this website.
        </p>
      </Section>

      <Section title="Contact us">
        <p>BLAZENTRA GROUP LTD, Nairobi, Kenya. Phone and WhatsApp: {CONTACT_PHONE}.</p>
      </Section>

      <p className="mt-12">
        <Link to="/" className="font-medium text-primary underline">
          Back to BLAZENTRA
        </Link>
      </p>
    </article>
  </main>
);

export default PrivacyPolicy;
