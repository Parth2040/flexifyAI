"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";

/**
 * Page-wide layer of photo cards that keep popping up behind the content for
 * as long as you're on the page, including while you scroll.
 *
 * Each card has a random depth: nearer cards are bigger, sharper and move
 * faster when you scroll (parallax); farther cards are smaller, softer and
 * slower. A card scales/fades in tilted, floats gently, then drifts away.
 */

const IMAGES = [
  "/inspirations/new-3.jpg",
  "/inspirations/left-2.jpg",
  "/inspirations/new-4.jpg",
  "/inspirations/new-2.jpg",
  "/inspirations/center.jpg",
  "/inspirations/right-1.jpg",
  "/inspirations/new-5.jpg",
  "/inspirations/new-6.jpg",
  "/inspirations/left-1.jpg",
  "/inspirations/right-2.jpg",
  "/before-after/jet-after.jpg",
  "/before-after/lambo-after.jpg",
];

// Viewport slots (percent), mostly along the edges so content stays readable.
const SLOTS = [
  { x: 2, y: 6 }, { x: 5, y: 34 }, { x: 3, y: 62 }, { x: 15, y: 78 },
  { x: 22, y: 4 }, { x: 68, y: 4 }, { x: 84, y: 12 }, { x: 78, y: 40 },
  { x: 88, y: 62 }, { x: 72, y: 76 }, { x: 40, y: 84 }, { x: 56, y: 88 },
  { x: 14, y: 50 }, { x: 90, y: 30 },
];

const LIFETIME = 7; // seconds on screen
const SPAWN_MS = 1000;

type Card = {
  id: number;
  src: string;
  slot: number;
  rot: number;
  w: number;
  depth: number; // 0 = far, 1 = near
  bornAt: number; // scrollY when spawned, for parallax
};

function FloatingCard({
  card,
  scrollY,
  onDone,
}: {
  card: Card;
  scrollY: MotionValue<number>;
  onDone: () => void;
}) {
  const slot = SLOTS[card.slot];
  // Parallax: as the page scrolls, nearer cards slide further.
  const factor = 0.15 + card.depth * 0.45;
  const parallaxY = useTransform(scrollY, (v) => (card.bornAt - v) * factor);

  // Once scrolling carries a card fully off screen, free its slot right away
  // so a fresh card can pop up where the user is now looking.
  const gone = useRef(false);
  useMotionValueEvent(parallaxY, "change", (dy) => {
    if (gone.current) return;
    const top = (slot.y / 100) * window.innerHeight + dy;
    if (top < -card.w * 1.6 || top > window.innerHeight + 40) {
      gone.current = true;
      onDone();
    }
  });
  const peak = 0.55 + card.depth * 0.4;
  const blur = (1 - card.depth) * 2.2;

  return (
    <motion.div
      className="absolute"
      style={{ left: `${slot.x}%`, top: `${slot.y}%`, y: parallaxY, zIndex: Math.round(card.depth * 10) }}
    >
      <motion.div
        className="rounded-2xl overflow-hidden bg-white p-1 ring-1 ring-black/5"
        style={{
          width: card.w,
          aspectRatio: "3 / 4",
          filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
          boxShadow: `0 ${10 + card.depth * 20}px ${24 + card.depth * 30}px -14px rgba(24,24,27,${0.18 + card.depth * 0.22})`,
        }}
        initial={{ opacity: 0, scale: 0.55, y: 50, rotate: card.rot - 10 }}
        animate={{
          opacity: [0, peak, peak, peak, 0],
          scale: [0.55, 1.03, 1, 1, 0.92],
          y: [50, -4, -22, -40, -70],
          rotate: [card.rot - 10, card.rot + 1, card.rot - 1, card.rot + 1.5, card.rot + 4],
        }}
        transition={{
          duration: LIFETIME,
          times: [0, 0.12, 0.45, 0.82, 1],
          ease: ["backOut", "easeInOut", "easeInOut", "easeIn"],
        }}
        onAnimationComplete={onDone}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={card.src} alt="" className="w-full h-full object-cover rounded-xl" draggable={false} />
      </motion.div>
    </motion.div>
  );
}

export default function FloatingCards() {
  const prefersReducedMotion = useReducedMotion();
  const [cards, setCards] = useState<Card[]>([]);
  const nextId = useRef(0);
  const nextImg = useRef(0);
  const { scrollY } = useScroll();
  // Smooth the scroll value so parallax glides instead of jumping.
  const smoothY = useSpring(scrollY, { stiffness: 120, damping: 24, mass: 0.4 });
  // Fade the layer back once you leave the hero, so section text stays readable.
  const layerOpacity = useTransform(scrollY, [0, 700], [1, 0.45]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const small = window.matchMedia("(max-width: 640px)").matches;
    const maxCards = small ? 4 : 8;

    const spawn = () => {
      if (document.hidden) return; // don't pile up cards in a background tab
      setCards((prev) => {
        if (prev.length >= maxCards) return prev;
        const used = new Set(prev.map((c) => c.slot));
        const free = SLOTS.map((_, i) => i).filter((i) => !used.has(i));
        if (!free.length) return prev;
        const slot = free[Math.floor(Math.random() * free.length)];
        const depth = Math.round(Math.random() * 100) / 100;
        const base = small ? 70 : 105;
        return [
          ...prev,
          {
            id: nextId.current++,
            src: IMAGES[nextImg.current++ % IMAGES.length],
            slot,
            rot: Math.round((Math.random() * 16 - 8) * 10) / 10,
            w: Math.round(base + depth * (small ? 40 : 80)),
            depth,
            bornAt: smoothY.get(),
          },
        ];
      });
    };

    const burst = [0, 200, 450, 750, 1050].map((d) => setTimeout(spawn, d));
    const timer = setInterval(spawn, small ? SPAWN_MS * 1.5 : SPAWN_MS);
    return () => {
      burst.forEach(clearTimeout);
      clearInterval(timer);
    };
  }, [prefersReducedMotion, smoothY]);

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ opacity: layerOpacity }}
      aria-hidden="true"
    >
      {cards.map((c) => (
        <FloatingCard
          key={c.id}
          card={c}
          scrollY={smoothY}
          onDone={() => setCards((prev) => prev.filter((x) => x.id !== c.id))}
        />
      ))}
    </motion.div>
  );
}

/** Faint drifting dots, deterministic so server and client render the same. */
export function Particles({ count = 36 }: { count?: number }) {
  const dots = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => (Math.sin(i * 9301 + n * 49297) + 1) / 2;
    return {
      left: `${(r(1) * 100).toFixed(2)}%`,
      top: `${(r(2) * 100).toFixed(2)}%`,
      size: 2 + Math.round(r(3) * 2),
      delay: `${(r(4) * -9).toFixed(2)}s`,
      indigo: r(5) > 0.55,
    };
  });
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          className={`absolute rounded-full animate-drift ${d.indigo ? "bg-accent-2/40" : "bg-zinc-400/40"}`}
          style={{ left: d.left, top: d.top, width: d.size, height: d.size, animationDelay: d.delay }}
        />
      ))}
    </div>
  );
}
