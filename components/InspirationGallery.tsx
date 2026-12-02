"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useGetStarted } from "@/hooks/useGetStarted";

// Example scenes live in public/gallery with fixed names. Don't point these at
// public/references: the prebuild script (scripts/gen-references.mjs) deletes and
// renumbers that folder from ref_img/ on every deploy, so names there change.
const FIRST = [
  "/gallery/jet-stairs.jpg",
  "/gallery/city-coffee.jpg",
  "/gallery/helicopter-pad.jpg",
  "/gallery/maserati.jpg",
  "/gallery/lamborghini-night.jpg",
  "/gallery/jet-door.jpg",
];

const MORE = [
  "/gallery/bmw-sunset.jpg",
  "/gallery/supercar-linen.jpg",
  "/gallery/yacht-deck.jpg",
  "/gallery/helicopter-canyon.jpg",
  "/gallery/yacht-marina.jpg",
  "/gallery/bentley.jpg",
];

export default function InspirationGallery() {
  const [showAll, setShowAll] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const handleGetStarted = useGetStarted();
  const images = showAll ? [...FIRST, ...MORE] : FIRST;

  return (
    <section className="min-h-[100svh] flex flex-col justify-center py-16 sm:py-20">
      <div className="max-w-6xl w-full mx-auto px-5 border-t border-line" />

      <div className="text-center px-5 pt-14 sm:pt-16">
        <p className="eyebrow text-accent mb-3">Inspiration gallery</p>
        <motion.h2
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-fg leading-[1.05]"
          initial={prefersReducedMotion ? {} : { opacity: 0, y: 24, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          Out of ideas? <span className="text-gradient">Start here.</span>
        </motion.h2>
        <p className="mt-4 text-base text-muted">Ready-made scenes, or bring your own</p>
      </div>

      {/* Full-width grid: 6 across on desktop, 3 on tablet, 2 on phones */}
      <div className="mt-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
        <AnimatePresence initial={false}>
          {images.map((src, i) => (
            <motion.a
              key={src}
              href="/generate"
              onClick={handleGetStarted}
              aria-label="Use this scene"
              className="group relative block aspect-[3/4] sm:aspect-[9/14] lg:aspect-[3/5] rounded-2xl overflow-hidden bg-line shadow-[0_18px_40px_-24px_rgba(24,24,27,0.45)]"
              initial={prefersReducedMotion ? {} : { opacity: 0, scale: 0.85, y: 40 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.7, delay: (i % 6) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={prefersReducedMotion ? {} : { y: -8 }}
            >
              <Image
                src={src}
                alt="Example scene"
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/90 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-accent opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                Use this scene
              </span>
            </motion.a>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3 px-5">
        <button onClick={() => setShowAll((v) => !v)} className="btn-primary !px-12 !py-4">
          {showAll ? "Show less" : "Browse inspirations"}
        </button>
        <p className="text-sm text-muted">New scenes added regularly &middot; or upload your own</p>
      </div>
    </section>
  );
}
