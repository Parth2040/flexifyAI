"use client";

import Image from "next/image";
import { useReducedMotion } from "framer-motion";

const pairs = [
  { label: "Eiffel Tower", before: "/before-after/paris-before.jpg", after: "/before-after/paris-after.jpg" },
  { label: "Private jet", before: "/before-after/jet-before.jpg", after: "/before-after/jet-after.jpg" },
  { label: "Supercar", before: "/before-after/supercar-before.jpg", after: "/before-after/supercar-after.jpg" },
  { label: "Lamborghini", before: "/before-after/lambo-before.jpg", after: "/before-after/lambo-after.jpg" },
];

function Tag({ children, after = false }: { children: React.ReactNode; after?: boolean }) {
  return (
    <span
      className={`absolute top-3 left-3 z-10 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] shadow-sm ${
        after ? "text-accent" : "text-fg"
      }`}
    >
      {children}
    </span>
  );
}

function PairCard({ pair }: { pair: (typeof pairs)[number] }) {
  return (
    <div className="shrink-0 w-[280px] sm:w-[420px] lg:w-[min(540px,58svh)] rounded-3xl overflow-hidden bg-white ring-1 ring-black/5 shadow-[0_24px_50px_-28px_rgba(24,24,27,0.45)]">
      <div className="relative h-[min(190px,26svh)] sm:h-[min(270px,32svh)] lg:h-[min(315px,34svh)]">
        <Tag>Before</Tag>
        <Image src={pair.before} alt={`Original selfie for the ${pair.label} example`} fill sizes="(max-width: 640px) 280px, 540px" className="object-cover" />
      </div>
      <div className="relative h-[min(190px,26svh)] sm:h-[min(270px,32svh)] lg:h-[min(315px,34svh)]">
        <Tag after>After</Tag>
        <Image src={pair.after} alt={`Generated photo: ${pair.label}`} fill sizes="(max-width: 640px) 280px, 540px" className="object-cover" />
      </div>
    </div>
  );
}

export default function BeforeAfterShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const loop = [...pairs, ...pairs];

  return (
    <section id="features" className="relative py-16 sm:py-24 scroll-mt-20 overflow-hidden">
      {/* Infinite carousel */}
      <div className="relative group">
        <div
          className={`flex w-max gap-6 sm:gap-8 ${prefersReducedMotion ? "" : "animate-marquee group-hover:[animation-play-state:paused]"}`}
          style={{ ["--marquee-duration" as string]: "70s" }}
        >
          {loop.map((pair, i) => (
            <PairCard key={i} pair={pair} />
          ))}
        </div>
        {/* Edge fades */}
        <div className="absolute inset-y-0 left-0 w-10 sm:w-32 bg-gradient-to-r from-bg to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 sm:w-72 bg-gradient-to-l from-bg via-bg/70 to-transparent pointer-events-none" />

      </div>
    </section>
  );
}
