import type { Metadata } from "next";
import LegalPage, { SUPPORT_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy — flexify ai",
  description: "When and how you can get a refund on flexify ai credit packs.",
};

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro="We want you to be happy with your purchase. Here is exactly when you can get a refund."
    >
      <h2>Failed generations: automatic</h2>
      <p>
        If an image fails to generate because of an error on our side, the credits for that attempt
        go straight back to your balance. You don&apos;t need to contact us.
      </p>

      <h2>Unused credit packs: within 14 days</h2>
      <p>
        If you haven&apos;t used any credits from a pack, you can ask for a full refund within 14 days
        of buying it. Email us from the address on your account with your purchase date.
      </p>

      <h2>Problems with a result</h2>
      <p>
        AI results vary. If something clearly went wrong (for example, a broken or blank image), email
        us with a screenshot and we&apos;ll return the credits for that generation.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Approved refunds go back to your original payment method through our payment provider, Polar.
        Your bank may take 5 to 10 business days to show it.
      </p>

      <h2>How to ask</h2>
      <p>
        Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We aim to reply within 2 business days.
      </p>
    </LegalPage>
  );
}
