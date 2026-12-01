"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const linkCls = "text-accent underline underline-offset-2 hover:text-accent-deep";

const faqItems: { question: string; answer: React.ReactNode }[] = [
  {
    question: "What is flexify ai?",
    answer:
      "A tool that takes one photo of you and places you, convincingly, into scenes you\u2019d otherwise need a private jet or a passport to reach: landmarks, supercars, yachts, and more.",
  },
  {
    question: "How does the generation actually work?",
    answer:
      "You upload a clear photo, pick a scene from our library (or upload your own), and add a short description. The AI rebuilds the location, lighting and outfit around you while keeping your facial features.",
  },
  {
    question: "Will it still look like me?",
    answer:
      "That\u2019s the whole point. The model is instructed to keep your face structure and identity and change only the scene. Results are best with a sharp, well-lit, front-facing selfie. Like every AI tool it isn\u2019t perfect every time, so you can generate again with a different photo or prompt.",
  },
  {
    question: "How much does it cost?",
    answer:
      "Credit packs start at $4 for 10 photos. Each photo costs 10 credits. It\u2019s a one-time payment: no subscription and no auto-renewal.",
  },
  {
    question: "Do my credits expire?",
    answer: "No. Credits stay on your account until you use them.",
  },
  {
    question: "What happens if a generation fails?",
    answer:
      "If an image fails to generate on our side, the credits for that attempt are returned to your balance automatically. You can see every purchase and generation on your Account page.",
  },
  {
    question: "Can I get a refund?",
    answer: (
      <>
        Yes. See our{" "}
        <a href="/refund" className={linkCls}>Refund Policy</a> for the details,
        or email us at{" "}
        <a href="mailto:flexifyai321@gmail.com" className={linkCls}>flexifyai321@gmail.com</a>.
      </>
    ),
  },
  {
    question: "Do you keep or share my photos?",
    answer: (
      <>
        No. Your photo is sent to our AI provider only to create your image. We
        don\u2019t save it on our servers and we never sell or share it. Read the
        full <a href="/privacy" className={linkCls}>Privacy Policy</a>.
      </>
    ),
  },
  {
    question: "Can I post these on Instagram, TikTok, or Snapchat?",
    answer:
      "Yes. Downloads have no watermark and are ready to post. Please only upload photos of yourself, or of people who have given you permission.",
  },
  {
    question: "Can AI-detection tools flag these as fake?",
    answer:
      "Output is tuned to look like a natural phone photo, but no one can guarantee an image will never be flagged as detection tools evolve. Treat results as social-media-ready, not as evidence.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "Yes. flexify ai runs in your browser on iPhone, Android and desktop. There\u2019s nothing to install.",
  },
];

function AccordionItem({
  item,
  isOpen,
  onToggle,
  index,
}: {
  item: (typeof faqItems)[0];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className="border-b border-line/70"
      initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
    >
      <button
        className="w-full flex items-center justify-between py-5 text-left group cursor-pointer"
        onClick={onToggle}
        aria-expanded={isOpen}
        id={`faq-trigger-${index}`}
        aria-controls={`faq-content-${index}`}
      >
        <span className="text-[15px] font-bold text-fg group-hover:text-accent transition-colors pr-4">
          {item.question}
        </span>
        <motion.span
          className="flex-shrink-0 text-accent"
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="text-accent"
          >
            <path
              d="M10 4V16M4 10H16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`faq-content-${index}`}
            role="region"
            aria-labelledby={`faq-trigger-${index}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as const }}
            className="overflow-hidden"
          >
            <p className="text-muted text-[15px] leading-relaxed pb-5 pr-8">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleToggle = useCallback((index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  }, []);

  return (
    <section id="faq" className="py-20 sm:py-28 px-5 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <p className="eyebrow text-accent text-center mb-3">FAQ</p>
        <motion.h2
          className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-3 text-center"
          initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
        >
          Frequently asked questions
        </motion.h2>

        <motion.p
          className="text-muted text-center mb-12"
          initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Everything you need to know before you start.
        </motion.p>

        <div>
          {faqItems.map((item, index) => (
            <AccordionItem
              key={index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
