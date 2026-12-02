"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CheckIcon from "./CheckIcon";

/**
 * Exit-intent offer: the Starter pack (100 credits) for $2 instead of $4.
 *
 * Shown once per visitor, only when they try to leave with Back (browser
 * button, phone back button / swipe-back gesture, Cmd+[ or Alt+Left):
 * after the first tap, click or key press we add one history entry for the
 * current URL. Pressing Back pops it and opens this popup instead of leaving.
 * "No thanks" then continues the Back navigation; we never trap the user twice.
 *
 * The entry is added on pointerup / touchend / keydown because Chrome ignores
 * history entries created without a real user gesture, and on phones a tap
 * only counts as a gesture when the finger lifts.
 *
 * Eligibility (first purchase only) comes from /api/payments/offer and is
 * enforced again by /api/payments/checkout, which charges the $2 product.
 */

const OFFER_PLAN_ID = "starter-offer";
const SEEN_KEY = "flexify_exit_offer_seen";
const PENDING_KEY = "flexify_exit_offer_pending"; // set when a signed-out visitor claims it
const PENDING_TTL_MS = 30 * 60 * 1000;

const store = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* private mode etc. */
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export default function ExitOfferModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fromBack, setFromBack] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const signedIn = useRef(false);
  const armed = useRef(false);
  const shown = useRef(false);

  const show = useCallback((viaBack: boolean) => {
    if (shown.current) return;
    shown.current = true;
    armed.current = false;
    store.set(SEEN_KEY, String(Date.now()));
    setFromBack(viaBack);
    setOpen(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let guardHref = "";
    let atGuard = false;

    const onPopState = () => {
      const wasAtGuard = atGuard;
      atGuard = !!(window.history.state as { flexifyExitGuard?: boolean } | null)?.flexifyExitGuard;
      // Back from our guard entry lands on the same URL; a hash link or a
      // forward navigation doesn't, so those never open the popup.
      if (armed.current && wasAtGuard && !atGuard && window.location.href === guardHref) {
        show(true);
      }
    };

    const pushGuard = () => {
      window.removeEventListener("pointerup", pushGuard);
      window.removeEventListener("touchend", pushGuard);
      window.removeEventListener("keydown", pushGuard);
      if (cancelled || !armed.current) return;
      guardHref = window.location.href;
      const state = window.history.state as { flexifyExitGuard?: boolean } | null;
      if (!state?.flexifyExitGuard) {
        window.history.pushState({ flexifyExitGuard: true }, "", guardHref);
      }
      atGuard = true;
    };

    (async () => {
      let eligible = false;
      try {
        const res = await fetch("/api/payments/offer", { cache: "no-store" });
        const data = (await res.json()) as { eligible?: boolean; signedIn?: boolean };
        eligible = !!data.eligible;
        signedIn.current = !!data.signedIn;
      } catch {
        /* treat as not eligible */
      }
      // Local development: let the popup show even without Polar configured.
      if (process.env.NODE_ENV !== "production") eligible = true;
      if (cancelled || !eligible) return;

      // A signed-out visitor claimed the offer, then signed in: resume it.
      const pending = Number(store.get(PENDING_KEY) || 0);
      if (pending && signedIn.current && Date.now() - pending < PENDING_TTL_MS) {
        store.remove(PENDING_KEY);
        show(false);
        return;
      }

      if (store.get(SEEN_KEY)) return; // once per visitor
      armed.current = true;
      window.addEventListener("pointerup", pushGuard, { once: true });
      window.addEventListener("touchend", pushGuard, { once: true, passive: true });
      window.addEventListener("keydown", pushGuard, { once: true });
      window.addEventListener("popstate", onPopState);
    })();

    return () => {
      cancelled = true;
      armed.current = false;
      window.removeEventListener("pointerup", pushGuard);
      window.removeEventListener("touchend", pushGuard);
      window.removeEventListener("keydown", pushGuard);
      window.removeEventListener("popstate", onPopState);
    };
  }, [show]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const decline = () => {
    setOpen(false);
    // They were on their way out via Back: let them continue.
    if (fromBack) window.history.back();
  };

  const claim = async () => {
    if (loading) return;
    setError("");
    if (!signedIn.current) {
      store.set(PENDING_KEY, String(Date.now()));
      router.push("/login");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: OFFER_PLAN_ID }),
      });
      const data = await res.json();
      if (res.ok && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      if (res.status === 401) {
        store.set(PENDING_KEY, String(Date.now()));
        router.push("/login");
        return;
      }
      setError(data.error || "Could not start checkout. Please try again.");
    } catch {
      setError("Connection error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-offer-title"
            className="relative w-full max-w-[420px] overflow-hidden rounded-[28px] bg-white text-fg shadow-[0_40px_80px_-30px_rgba(24,24,27,0.6)]"
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-fg shadow hover:bg-white"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>

            {/* Visual */}
            <div className="relative h-40 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/gallery/lamborghini-night.jpg" alt="" className="h-full w-full object-cover object-[50%_35%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent" />
              <motion.span
                className="absolute left-5 bottom-3 rounded-full bg-accent px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-lg"
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.2 }}
              >
                50% off
              </motion.span>
            </div>

            <div className="px-6 pb-6 pt-3 sm:px-7">
              <p className="eyebrow text-accent mb-2">Wait, before you go</p>
              <h2 id="exit-offer-title" className="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight">
                Get the Starter pack for $2
              </h2>
              <p className="mt-2 text-[15px] text-muted leading-relaxed">
                100 credits, enough for 10 photos of you anywhere. A one-time
                price for your first pack.
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold tracking-tight">$2</span>
                <span className="text-xl font-semibold text-subtle line-through">$4</span>
                <span className="text-sm text-muted">one-time</span>
              </div>

              <ul className="mt-4 space-y-2 text-[15px] text-fg/80">
                {["10 photo generations", "No watermark on downloads", "Credits never expire"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <CheckIcon className="h-[18px] w-[18px] shrink-0 text-accent" />
                    {t}
                  </li>
                ))}
              </ul>

              {error && (
                <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}{" "}
                  <Link href="/#pricing" onClick={() => setOpen(false)} className="font-semibold underline">
                    See regular pricing
                  </Link>
                </p>
              )}

              <button
                onClick={claim}
                disabled={loading}
                className="btn-primary mt-6 w-full !py-4 text-sm uppercase tracking-[0.12em] disabled:opacity-60"
              >
                {loading ? "Opening checkout…" : "Claim my $2 pack"}
              </button>
              <button
                onClick={decline}
                className="mt-2 w-full py-2 text-sm font-medium text-muted hover:text-fg"
              >
                No thanks{fromBack ? ", take me back" : ""}
              </button>
              <p className="mt-2 text-center text-xs text-subtle">
                First purchase only &middot; Secure checkout by Polar &middot; No subscription
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
