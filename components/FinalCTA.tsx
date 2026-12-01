"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGetStarted } from "@/hooks/useGetStarted";

export default function FinalCTA() {
  const prefersReducedMotion = useReducedMotion();
  const handleGetStarted = useGetStarted();

  return (
    <section className="relative border-t border-line py-28 sm:py-36 px-5 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(50% 60% at 50% 50%, rgba(224,231,255,0.7) 0%, transparent 70%)" }}
        aria-hidden="true"
      />
      <motion.div
        className="relative max-w-2xl mx-auto text-center"
        initial={prefersReducedMotion ? {} : { opacity: 0, y: 30, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-4">Your turn to create.</h2>
        <p className="text-muted mb-10">Your next favorite photo is one selfie away. Packs start at $4, no subscription.</p>
        <a
          href="/generate"
          onClick={handleGetStarted}
          className="btn-primary animate-pulse-gold !px-11 !py-4 text-sm uppercase tracking-[0.12em]"
        >
          Get started now
        </a>
      </motion.div>
    </section>
  );
}
