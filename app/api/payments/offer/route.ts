import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getPlanById, STARTER_OFFER_PLAN_ID } from "@/lib/polar";
import { hasPurchasedPlan } from "@/lib/models/user";

/**
 * GET /api/payments/offer
 * Tells the exit-intent popup whether to show the $2 Starter offer.
 *   - offer not configured (no Polar product)  → eligible: false
 *   - signed out                               → eligible: true (checked again at checkout)
 *   - signed in and has bought a pack before   → eligible: false
 */
export async function GET() {
  const plan = getPlanById(STARTER_OFFER_PLAN_ID);
  if (!plan?.productId || !process.env.POLAR_ACCESS_TOKEN) {
    return NextResponse.json({ eligible: false, signedIn: false });
  }

  const user = await getSession();
  if (!user) return NextResponse.json({ eligible: true, signedIn: false });

  try {
    const purchased = await hasPurchasedPlan(user.id);
    return NextResponse.json({ eligible: !purchased, signedIn: true });
  } catch (error) {
    console.error("Offer eligibility error:", error);
    return NextResponse.json({ eligible: false, signedIn: true });
  }
}
