import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service — flexify ai",
  description: "The rules for using flexify ai.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms apply when you use flexify ai. By creating an account or buying credits, you agree to them."
    >
      <h2>1. The service</h2>
      <p>
        flexify ai lets you upload a photo and generate new AI images of yourself in different scenes.
        Results are produced by AI and can vary. We don&apos;t guarantee that every image will look
        exactly like you or match your prompt.
      </p>

      <h2>2. Who can use it</h2>
      <p>You must be at least 18 years old and able to agree to these terms.</p>

      <h2>3. Your photos and consent</h2>
      <ul>
        <li>Only upload photos of yourself, or of people who have clearly agreed to it.</li>
        <li>Never upload photos of anyone under 18.</li>
        <li>You must have the right to use any scene image you upload.</li>
      </ul>

      <h2>4. What you may not do</h2>
      <ul>
        <li>Create sexual or nude content, or content that harasses, threatens or bullies anyone.</li>
        <li>Impersonate someone, or use images to scam, defraud or mislead people in a harmful way.</li>
        <li>Create images that break the law or infringe someone else&apos;s rights.</li>
        <li>Try to break, overload, reverse-engineer or abuse the service.</li>
      </ul>
      <p>We may suspend accounts that break these rules.</p>

      <h2>5. Your images</h2>
      <p>
        You can use the images you generate for personal and social-media purposes, subject to these
        terms and the law. You are responsible for how you use and share them.
      </p>

      <h2>6. Credits and payments</h2>
      <ul>
        <li>Credits are bought in one-time packs. There is no subscription and no automatic renewal.</li>
        <li>Each image costs 10 credits. Credits don&apos;t expire.</li>
        <li>Credits have no cash value and can&apos;t be transferred to another account.</li>
        <li>If a generation fails on our side, its credits are returned automatically.</li>
        <li>Payments are processed by Polar. Refunds are covered by our <a href="/refund">Refund Policy</a>.</li>
      </ul>

      <h2>7. Availability</h2>
      <p>
        We work to keep flexify ai running, but we can&apos;t promise it will always be available or
        error-free. We may change or improve features over time.
      </p>

      <h2>8. Liability</h2>
      <p>
        The service is provided &quot;as is&quot;. To the extent the law allows, our total liability to
        you is limited to the amount you paid us in the 12 months before the claim.
      </p>

      <h2>9. Changes to these terms</h2>
      <p>
        We may update these terms. When we do, we&apos;ll change the date at the top of this page.
        Continuing to use the service means you accept the updated terms.
      </p>
    </LegalPage>
  );
}
