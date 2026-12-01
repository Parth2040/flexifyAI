"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "@/hooks/useSession";
import CheckIcon from "./CheckIcon";

// Plan ids must match lib/polar.ts PLANS. 10 credits = 1 photo.
const plans = [
  {
    id: "starter",
    name: "Starter",
    price: 4,
    photos: 10,
    credits: 100,
    features: ["10 photo generations", "Full scene library", "Upload your own scenes", "No watermark on downloads", "Credits never expire"],
    highlighted: false,
    badge: null as string | null,
    cta: "Start exploring",
  },
  {
    id: "pro",
    name: "Pro",
    price: 10,
    photos: 50,
    credits: 500,
    features: ["50 photo generations", "Full scene library", "Upload your own scenes", "No watermark on downloads", "Credits never expire"],
    highlighted: true,
    badge: "Most popular",
    cta: "Go Pro",
  },
  {
    id: "elite",
    name: "Elite",
    price: 80,
    photos: 600,
    credits: 6000,
    features: ["600 photo generations", "Best price per photo", "Full scene library", "Upload your own scenes", "No watermark on downloads", "Credits never expire"],
    highlighted: false,
    badge: null as string | null,
    cta: "Choose Elite",
  },
];

const BASE_PER_PHOTO = plans[0].price / plans[0].photos;

export default function Pricing() {
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
  const { isLoggedIn } = useSession();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const handleChoosePlan = async (planId: string) => {
    if (loadingPlan) return;
    // Must be signed in so we can attribute the purchase + credit tokens.
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    setErr("");
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (res.ok && data.checkoutUrl) {
        // Hand off to Polar's hosted checkout.
        window.location.assign(data.checkoutUrl);
      } else {
        setErr(data.error || "Could not start checkout. Please try again.");
        setLoadingPlan(null);
      }
    } catch {
      setErr("Connection error. Please try again.");
      setLoadingPlan(null);
    }
  };

  return (
    <section id="pricing" className="min-h-[100svh] flex flex-col justify-center py-20 sm:py-24 px-5 scroll-mt-20">
      <div className="max-w-6xl w-full mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-fg mb-4">Choose your plan</h2>
          <p className="text-base sm:text-lg text-muted">One-time payment. No subscription. Secured by Polar.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan, i) => {
            const perPhoto = plan.price / plan.photos;
            const savings = Math.round((1 - perPhoto / BASE_PER_PHOTO) * 100);
            return (
              <motion.div
                key={plan.id}
                className={`relative rounded-[26px] bg-white p-7 sm:p-9 flex flex-col ${
                  plan.highlighted
                    ? "border border-accent-2 shadow-[0_24px_60px_-28px_rgba(79,70,229,0.55)]"
                    : "border border-line"
                }`}
                initial={prefersReducedMotion ? {} : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                whileHover={prefersReducedMotion ? {} : { y: -6 }}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-accent px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white whitespace-nowrap">
                    {plan.badge}
                  </span>
                )}

                <h3 className="text-2xl font-bold text-fg mb-3">{plan.name}</h3>
                <p className="flex items-baseline gap-1.5">
                  <span className="text-5xl font-extrabold tracking-tight text-fg">${plan.price}</span>
                  <span className="text-base text-muted">one-time</span>
                </p>
                <p className="text-[15px] text-muted mt-2 mb-7">
                  {plan.credits.toLocaleString()}{" "}credits &middot; {plan.photos}{" "}images
                  {savings > 0 && (
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                      Save {savings}%
                    </span>
                  )}
                </p>

                <ul className="space-y-3.5 mb-9">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-base text-fg/80">
                      <CheckIcon className="w-5 h-5 shrink-0 text-accent" />
                      {f}
                    </li>
                  ))}
                  <li className="text-sm text-muted pt-1">${perPhoto.toFixed(2)} per photo</li>
                </ul>

                <button
                  onClick={() => handleChoosePlan(plan.id)}
                  disabled={loadingPlan === plan.id}
                  className={`mt-auto w-full disabled:opacity-60 disabled:cursor-not-allowed ${
                    plan.highlighted ? "btn-primary !py-4 uppercase tracking-[0.14em] text-sm" : "btn-outline !py-4"
                  }`}
                >
                  {loadingPlan === plan.id ? "Redirecting…" : plan.cta}
                </button>
              </motion.div>
            );
          })}
        </div>

        {err && <p className="text-center text-sm text-rose-600 mt-8">{err}</p>}

        <div className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] text-muted">
          {["One-time payment", "Credits never expire", "Failed generations refunded", "Secure checkout by Polar"].map((t) => (
            <span key={t} className="flex items-center gap-2">
              <CheckIcon className="w-4 h-4 text-accent" /> {t}
            </span>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-subtle">
          By purchasing you agree to our{" "}
          <a href="/terms" className="underline underline-offset-2 hover:text-accent">Terms</a> and{" "}
          <a href="/refund" className="underline underline-offset-2 hover:text-accent">Refund Policy</a>.
        </p>
      </div>
    </section>
  );
}
