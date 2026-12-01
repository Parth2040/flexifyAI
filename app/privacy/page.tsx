import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — flexify ai",
  description: "How flexify ai handles your photos and personal data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="Your photos are personal. This page explains, in plain language, what we collect, why, and who we share it with."
    >
      <h2>The short version</h2>
      <ul>
        <li>We do <strong>not</strong> save the photos you upload on our servers.</li>
        <li>We do <strong>not</strong> save the images you generate on our servers. Download the ones you want to keep.</li>
        <li>We never sell your data or your photos.</li>
        <li>Your card details are handled by our payment provider, Polar. We never see them.</li>
      </ul>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details:</strong> when you sign in with Google, we receive your name, email
          address and profile picture. We use them to run your account.
        </li>
        <li>
          <strong>Credits and history:</strong> your credit balance and a record of each purchase and
          generation (date, credits used, credits added). It does not include your photos. You can see
          this record on your Account page.
        </li>
        <li>
          <strong>Usage analytics:</strong> we use Google Analytics and PostHog to understand how
          visitors use the site, such as which pages are viewed. These tools use cookies or similar
          technologies.
        </li>
      </ul>

      <h2>Your photos</h2>
      <p>
        When you click Generate, your selfie, any scene image and your prompt are sent to our AI
        provider, OpenAI, to create your image. The result is sent straight back to your browser. We
        don&apos;t keep a copy of the inputs or the result on our servers. OpenAI handles API data
        under its own API data policy, which may include keeping it for a limited time for abuse
        monitoring.
      </p>

      <h2>Who we share data with</h2>
      <ul>
        <li><strong>OpenAI:</strong> to generate your images.</li>
        <li><strong>Polar:</strong> to process payments. Polar receives your name and email for checkout.</li>
        <li><strong>Google:</strong> for sign-in and analytics.</li>
        <li><strong>PostHog:</strong> for product analytics.</li>
        <li><strong>Our hosting and database providers:</strong> to run the service.</li>
      </ul>
      <p>We only share what each provider needs to do its job, and we never sell personal data.</p>

      <h2>Your choices</h2>
      <p>
        You can ask us to access, correct or delete your account data at any time by emailing us from
        the address on your account. Deleting your account removes your account details, credit
        balance and history.
      </p>

      <h2>Children</h2>
      <p>
        flexify ai is not meant for anyone under 18, and you must not upload photos of minors.
      </p>

      <h2>Changes</h2>
      <p>
        If we change this policy, we&apos;ll update the date at the top of this page.
      </p>
    </LegalPage>
  );
}
