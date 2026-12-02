import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { createCheckout, getPlanById, STARTER_OFFER_PLAN_ID } from "@/lib/polar";
import { hasPurchasedPlan } from "@/lib/models/user";
import { getOrigin } from "@/lib/url";

/**
 * POST /api/payments/checkout
 * Body: { planId }
 * Creates a Polar checkout for the signed-in user and returns the hosted
 * checkout URL to redirect to.
 */
export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!process.env.POLAR_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: "Payments are not configured yet. Add POLAR_ACCESS_TOKEN." },
      { status: 503 }
    );
  }

  try {
    const { planId } = (await request.json()) as { planId?: string };
    const plan = planId ? getPlanById(planId) : undefined;
    if (!plan) {
      return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
    }

    // The $2 Starter offer is only for accounts that have never bought a pack.
    if (plan.id === STARTER_OFFER_PLAN_ID) {
      if (!plan.productId) {
        return NextResponse.json(
          { error: "This offer isn't available right now.", offerUnavailable: true },
          { status: 503 }
        );
      }
      if (await hasPurchasedPlan(user.id)) {
        return NextResponse.json(
          { error: "This offer is only for your first purchase.", offerUnavailable: true },
          { status: 403 }
        );
      }
    }

    const origin = getOrigin(request);

    const { checkoutUrl } = await createCheckout({
      plan,
      customer: { email: user.email, name: user.name },
      returnUrl: `${origin}/payment/success`,
      // Echoed back on the webhook so we credit the right user/plan.
      metadata: { userId: user.id, planId: plan.id },
    });

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 502 }
    );
  }
}
