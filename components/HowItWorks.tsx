"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useInView } from "framer-motion";
import { useGetStarted } from "@/hooks/useGetStarted";

const STEP_MS = 3600;
const PROMPT = "Me in front of the Eiffel Tower at night";

const steps = [
  { title: "Upload your photo", body: "One clear selfie of your face. JPG or PNG." },
  { title: "Pick or describe a scene", body: "Choose from our scene library or type what you want." },
  { title: "See your result", body: "A realistic photo of you in the scene, ready to download." },
];

function TypedPrompt() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v >= PROMPT.length ? v : v + 1)), 45);
    return () => clearInterval(t);
  }, []);
  return (
    <span>
      {PROMPT.slice(0, n)}
      <span className="inline-block w-[2px] h-4 -mb-0.5 ml-0.5 bg-accent animate-pulse" />
    </span>
  );
}

function Preview({ step }: { step: number }) {
  const fade = {
    initial: { opacity: 0, y: 16, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -12, scale: 0.98 },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  };

  if (step === 0)
    return (
      <motion.div key="s0" {...fade} className="flex flex-col items-center justify-center h-full text-center">
        <motion.svg
          className="w-9 h-9 text-accent mb-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M12 15V4m0 0-4 4m4-4 4 4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
        <p className="text-sm font-bold text-fg">Upload your photo</p>
        <p className="text-xs text-muted mt-1">Click to upload</p>
      </motion.div>
    );

  if (step === 1)
    return (
      <motion.div key="s1" {...fade} className="flex flex-col h-full p-5 gap-4">
        <div className="relative flex-1 rounded-2xl overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/before-after/paris-before.jpg" alt="An uploaded selfie" className="w-full h-full object-cover" />
          <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-fg shadow-sm">
            Your photo
          </span>
        </div>
        <div className="rounded-2xl border border-line bg-bg px-4 py-3 text-sm text-fg min-h-[48px]">
          <TypedPrompt />
        </div>
      </motion.div>
    );

  return (
    <motion.div key="s2" {...fade} className="relative h-full p-5">
      <motion.div
        className="relative h-full rounded-2xl overflow-hidden"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/before-after/paris-after.jpg" alt="The generated photo in Paris" className="w-full h-full object-cover" />
      </motion.div>
      <motion.span
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-fg shadow-lg"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Ready to download
      </motion.span>
    </motion.div>
  );
}

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();
  const handleGetStarted = useGetStarted();
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });

  // Auto-advance while the section is on screen.
  useEffect(() => {
    if (!inView || prefersReducedMotion) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [active, inView, prefersReducedMotion]);

  return (
    <section id="how-it-works" className="py-16 sm:py-24 px-5 scroll-mt-20">
      <div ref={ref} className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div>
          <p className="eyebrow text-accent mb-3">How it works</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-10">
            Three steps. That&apos;s it.
          </h2>
          <ol className="space-y-7">
            {steps.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title}>
                  <button onClick={() => setActive(i)} className="flex gap-5 text-left w-full cursor-pointer group">
                    <span
                      className={`shrink-0 flex items-center justify-center w-12 h-12 rounded-full border text-sm font-semibold transition-all duration-500 ${
                        on ? "border-accent-2 text-accent bg-accent-soft shadow-[0_0_0_6px_rgba(99,102,241,0.08)]" : "border-line text-subtle"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="pt-1.5">
                      <span className={`block text-xl sm:text-2xl font-bold tracking-tight transition-colors duration-500 ${on ? "text-fg" : "text-subtle group-hover:text-muted"}`}>
                        {s.title}
                      </span>
                      <span className={`block mt-2 text-[15px] transition-colors duration-500 ${on ? "text-muted" : "text-subtle"}`}>
                        {s.body}
                      </span>
                      {/* progress line */}
                      <span className="block mt-3 h-[2px] w-40 bg-line rounded-full overflow-hidden">
                        {on && !prefersReducedMotion && inView && (
                          <motion.span
                            key={`bar-${active}`}
                            className="block h-full bg-gradient-to-r from-accent-2 to-accent"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                          />
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <motion.a
          href="/generate"
          onClick={handleGetStarted}
          aria-label="Upload your photo to get started"
          className="block rounded-[28px] border border-line bg-white p-4 shadow-[0_30px_60px_-35px_rgba(24,24,27,0.35)]"
          initial={prefersReducedMotion ? {} : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="h-[min(440px,60svh)] sm:h-[min(520px,62svh)] rounded-[20px] border border-dashed border-line overflow-hidden">
            <AnimatePresence mode="wait">
              <Preview key={active} step={active} />
            </AnimatePresence>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
