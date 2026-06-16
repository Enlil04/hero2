"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

// ─── Variants ─────────────────────────────────────────────────────────────────
const letterContainer = {
  hidden: {},
  visible: (delay: number) => ({
    transition: { staggerChildren: 0.035, delayChildren: delay },
  }),
};

const letterReveal = {
  hidden: { y: "115%" },
  visible: {
    y: "0%",
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

// Renders one headline line with a per-letter masked stagger reveal.
function AnimatedLine({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className="block"
        variants={letterContainer}
        custom={delay}
        initial="hidden"
        animate="visible"
      >
        {text.split("").map((ch, i) => (
          <motion.span key={i} variants={letterReveal} className="inline-block">
            {ch === " " ? "\u00A0" : ch}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}

const fade = {
  hidden: { opacity: 0, y: 12 },
  visible: (d: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: d },
  }),
};

const SECTIONS = [
  "Compliance",
  "GMP / GDP",
  "Pharmacovigilance",
  "Regulatory",
  "Quality",
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomeV2() {
  return (
    <main
      className="relative w-full overflow-hidden"
      style={{ height: "100svh", backgroundColor: "#FFFFFF" }}
    >
      {/* ── Orbit GIF centerpiece ──────────────────────────────────────────── */}
      <motion.div
        className="pointer-events-none absolute left-[38%] top-[8vh] z-[1] -translate-x-1/2"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/orbit2.webp"
          alt="Smart Orbit"
          className="h-[60vh] w-auto select-none"
        />
      </motion.div>

      {/* ── HUD corner brackets ────────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {[
          "top-6 left-6 border-t border-l",
          "top-6 right-6 border-t border-r",
          "bottom-6 left-6 border-b border-l",
          "bottom-6 right-6 border-b border-r",
        ].map((cls) => (
          <span
            key={cls}
            className={`absolute h-5 w-5 ${cls}`}
            style={{ borderColor: "rgba(20,48,92,0.45)" }}
          />
        ))}
      </div>

      {/* ── Top nav ─────────────────────────────────────────────────────────── */}
      <motion.nav
        className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-8 py-7 md:px-14"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
      >
        {/* Logo */}
        <div className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Smart Orbit"
            className="h-14 w-auto select-none md:h-16"
          />
        </div>

        {/* Right: login + menu (HUBTOWN style) */}
        <div className="flex items-center gap-3">
          <button
            className="hidden items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.22em] transition-colors duration-300 md:inline-flex"
            style={{
              fontFamily: "var(--font-inter)",
              color: "rgba(10,20,38,0.6)",
            }}
          >
            <span>Login</span>
            <span style={{ fontSize: "1.1em" }}>→</span>
          </button>
          <button
            className="inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] transition-all duration-300"
            style={{
              fontFamily: "var(--font-inter)",
              color: "rgba(10,20,38,0.9)",
              background: "rgba(10,20,38,0.04)",
              border: "1px solid rgba(10,20,38,0.15)",
            }}
          >
            <span className="flex flex-col gap-[3px]">
              <span className="block h-px w-3.5" style={{ background: "rgba(10,20,38,0.75)" }} />
              <span className="block h-px w-3.5" style={{ background: "rgba(10,20,38,0.75)" }} />
            </span>
            Menu
          </button>
        </div>
      </motion.nav>

      {/* ── Vertical section nav (left) ─────────────────────────────────────── */}
      <motion.nav
        className="absolute left-8 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 md:flex md:left-14"
        initial="hidden"
        animate="visible"
      >
        {SECTIONS.map((s, i) => (
          <motion.a
            key={s}
            href="#"
            custom={1.2 + i * 0.08}
            variants={fade}
            className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] transition-colors duration-300"
            style={{
              fontFamily: "var(--font-inter)",
              color:
                i === 0 ? "rgba(10,20,38,0.9)" : "rgba(10,20,38,0.4)",
            }}
          >
            <span
              className="h-px transition-all duration-300"
              style={{
                width: i === 0 ? 22 : 10,
                background:
                  i === 0
                    ? "#14305C"
                    : "rgba(10,20,38,0.3)",
              }}
            />
            {s}
          </motion.a>
        ))}
      </motion.nav>

      {/* ── Center content ──────────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-10 flex flex-col items-center px-6 text-center">
        {/* Spacer reserves the upper area for the orbit GIF */}
        <div className="h-[70vh] shrink-0" />

        {/* Headline — masked word reveal */}
        <h1
          className="max-w-[44rem] font-extrabold uppercase leading-[1.05] tracking-tight"
          style={{
            fontFamily: "var(--font-montserrat)",
            fontSize: "clamp(0.85rem, 1.7vw, 1.5rem)",
            color: "rgba(10,20,38,0.88)",
          }}
        >
          <AnimatedLine text="Elevating Pharma Compliance." delay={0.4} />
          <AnimatedLine text="Shaping Quality Excellence." delay={1.1} />
        </h1>

        {/* CTAs */}
        <motion.div
          custom={1.55}
          variants={fade}
          initial="hidden"
          animate="visible"
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#14305C] bg-white px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#14305C] transition-all duration-300 hover:scale-[1.03] hover:bg-[#14305C] hover:text-white hover:shadow-[0_8px_30px_rgba(20,48,92,0.3)]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Explore Services
            <span style={{ fontSize: "1.15em" }}>→</span>
          </a>
        </motion.div>
      </div>

      {/* ── Bottom-left micro-copy ──────────────────────────────────────────── */}
      <motion.div
        custom={1.9}
        variants={fade}
        initial="hidden"
        animate="visible"
        className="absolute bottom-7 left-8 z-20 hidden md:block md:left-14"
        style={{
          fontFamily: "var(--font-inter)",
          color: "rgba(10,20,38,0.4)",
        }}
      >
        <p className="text-[10px] uppercase tracking-[0.3em]">Est. 2024</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.3em]">
          Middle East · Regulatory Consulting
        </p>
      </motion.div>

    </main>
  );
}
