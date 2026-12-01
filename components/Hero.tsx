"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGetStarted } from "@/hooks/useGetStarted";

const PROOF_THUMBS = [
  "/before-after/paris-after.jpg",
  "/before-after/jet-after.jpg",
  "/before-after/lambo-after.jpg",
];

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const handleHeroGetStarted = useGetStarted();
  const ease = [0.22, 1, 0.36, 1] as const;

  // Rise + un-blur, staggered.
  const reveal = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 28, filter: "blur(10px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.9, delay, ease },
        };

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-28 pb-20">
      {/* Background: lavender glows, particles, pop-up photo cards */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(60% 50% at 100% 100%, rgba(199,210,254,0.55) 0%, transparent 70%), radial-gradient(50% 40% at 0% 0%, rgba(224,231,255,0.6) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      {/* Soft white halo keeps the headline readable over the cards */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(42% 46% at 50% 47%, rgba(250,250,250,0.97) 0%, rgba(250,250,250,0.85) 55%, rgba(250,250,250,0) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 text-center flex flex-col items-center">
        <motion.p className="eyebrow text-fg/70 mb-6" {...reveal(0)}>
          Image generation &middot; Ultra-realistic
        </motion.p>

        <motion.h1
          className="text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[min(4.6rem,8.5svh)] font-extrabold tracking-[-0.035em] text-fg"
          {...reveal(0.1)}
        >
          Picture yourself anywhere.
        </motion.h1>
        <motion.p
          className="text-[2.75rem] leading-[1.1] sm:text-6xl lg:text-[min(4.6rem,8.5svh)] font-extrabold tracking-[-0.035em] text-gradient pb-2"
          {...reveal(0.22)}
        >
          Generated in seconds.
        </motion.p>

        <motion.p
          className="mt-6 text-base sm:text-lg text-muted leading-relaxed max-w-xl"
          {...reveal(0.36)}
        >
          Upload one selfie, pick a scene, and get a realistic photo of you in
          it. Your face stays yours. No travel, no photoshoot.
        </motion.p>

        <motion.div className="mt-10 flex flex-col items-center gap-3" {...reveal(0.5)}>
          <a
            href="/generate"
            onClick={handleHeroGetStarted}
            className="btn-primary animate-pulse-gold !px-11 !py-4 text-sm sm:text-base uppercase tracking-[0.12em]"
          >
            Get started now
          </a>
          <p className="text-xs text-muted">No watermark &middot; Secure checkout</p>
        </motion.div>

        {/* Proof pill */}
        <motion.div
          className="mt-6 flex items-center gap-4 rounded-full border border-line bg-white/90 backdrop-blur pl-2 pr-6 py-2 shadow-[0_8px_24px_-14px_rgba(24,24,27,0.25)]"
          {...reveal(0.62)}
        >
          <div className="flex -space-x-2.5">
            {PROOF_THUMBS.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
              />
            ))}
          </div>
          <p className="flex items-center gap-2 text-xs sm:text-[13px] text-muted">
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent-2 opacity-60 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-accent" />
            </span>
            <span>
              <strong className="text-fg font-semibold">Real results</strong> from one selfie
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
