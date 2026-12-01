"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { useGetStarted } from "@/hooks/useGetStarted";
import { useSession } from "@/hooks/useSession";
import PrebookModal from "./PrebookModal";
import Logo from "./Logo";

const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { prebookOpen, setPrebookOpen } = useAuthStore();
  const handleGetStarted = useGetStarted();
  const { isLoggedIn, loading: sessionLoading } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeMenu = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      <motion.header
        className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-5"
        initial={prefersReducedMotion ? {} : { y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <nav
          className={`mx-auto max-w-5xl flex items-center justify-between gap-4 rounded-full border px-3 sm:px-4 py-2 transition-all duration-300 ${
            scrolled
              ? "bg-white/85 border-line shadow-[0_8px_30px_-12px_rgba(24,24,27,0.18)] backdrop-blur-xl"
              : "bg-white/60 border-white/70 backdrop-blur-md"
          }`}
          role="navigation"
          aria-label="Main navigation"
        >
          <Logo />

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-9">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg/70 hover:text-accent transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-5">
            {!sessionLoading && (
              <a
                href={isLoggedIn ? "/account" : "/login"}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fg/70 hover:text-accent transition-colors"
              >
                {isLoggedIn ? "Account" : "Log in"}
              </a>
            )}
            <button
              onClick={handleGetStarted}
              className="btn-primary !px-6 !py-2.5 !text-[11px] uppercase !tracking-[0.14em]"
            >
              Get started
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <span className={`absolute h-[2px] w-5 bg-fg transition-all duration-300 ${mobileOpen ? "rotate-45" : "-translate-y-1.5"}`} />
            <span className={`absolute h-[2px] w-5 bg-fg transition-all duration-300 ${mobileOpen ? "opacity-0" : "opacity-100"}`} />
            <span className={`absolute h-[2px] w-5 bg-fg transition-all duration-300 ${mobileOpen ? "-rotate-45" : "translate-y-1.5"}`} />
          </button>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-bg/95 backdrop-blur-xl flex flex-col items-center justify-center gap-7 md:hidden"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.href}
                href={link.href}
                className="text-3xl font-bold text-fg hover:text-accent transition-colors"
                onClick={closeMenu}
                initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
              >
                {link.label}
              </motion.a>
            ))}
            <div className="flex flex-col items-center gap-4 mt-4 w-full px-8">
              {!sessionLoading && (
                <a
                  href={isLoggedIn ? "/account" : "/login"}
                  onClick={closeMenu}
                  className="text-base font-semibold text-muted hover:text-accent"
                >
                  {isLoggedIn ? "Account" : "Log in"}
                </a>
              )}
              <button
                onClick={() => {
                  closeMenu();
                  handleGetStarted();
                }}
                className="btn-primary w-full uppercase tracking-[0.14em] text-sm"
              >
                Get started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {prebookOpen && (
        <PrebookModal isOpen={prebookOpen} onClose={() => setPrebookOpen(false)} />
      )}
    </>
  );
}
