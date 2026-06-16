"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

// ─── Outer container: staggers lines, then trailing elements ─────────────────
const blockContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.22, delayChildren: 0.45 },
  },
};

// Each headline line staggers its own letters
const lineContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.032 },
  },
};

// Individual letter animation
const letterAnim = {
  hidden: { y: "115%", opacity: 0 },
  visible: {
    y: "0%",
    opacity: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

// Supporting elements fade + rise
const fadeUp = {
  hidden: { y: 14, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

// ─── Animated headline line ───────────────────────────────────────────────────
function AnimatedLine({
  text,
  color,
  delay = 0,
}: {
  text: string;
  color: string;
  delay?: number;
}) {
  return (
    <div style={{ overflow: "hidden" }}>
      <motion.h1
        variants={lineContainer}
        className="uppercase leading-[1.05] flex flex-wrap"
        style={{
          fontFamily: "var(--font-montserrat)",
          fontSize: "clamp(1.6rem, 3vw, 3rem)",
          fontWeight: 700,
          letterSpacing: "0.04em",
          color,
          transitionDelay: `${delay}s`,
        }}
      >
        {text.split("").map((char, i) => (
          <motion.span
            key={i}
            variants={letterAnim}
            style={{ display: "inline-block", whiteSpace: "pre" }}
          >
            {char}
          </motion.span>
        ))}
      </motion.h1>
    </div>
  );
}

// ─── Live clock ───────────────────────────────────────────────────────────────
function LiveClock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () =>
      setT(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return <>{t}</>;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  // Raw mouse position in px
  const rawX = useMotionValue(typeof window !== "undefined" ? window.innerWidth / 2 : 0);
  const rawY = useMotionValue(typeof window !== "undefined" ? window.innerHeight / 2 : 0);

  // Spring-damped so the spotlight lags behind the cursor slightly
  const x = useSpring(rawX, { stiffness: 55, damping: 22, mass: 1 });
  const y = useSpring(rawY, { stiffness: 55, damping: 22, mass: 1 });

  // Radial gradient string that updates every frame
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${x}px ${y}px, rgba(0,0,0,0.055) 0%, transparent 70%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    rawX.set(e.clientX);
    rawY.set(e.clientY);
  }

  return (
    <main
      className="relative w-full overflow-hidden"
      style={{ height: "100svh", backgroundColor: "#ffffff" }}
      onMouseMove={handleMouseMove}
    >
      {/* ── Spotlight overlay — follows cursor with spring lag ── */}
      <motion.div
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{ background: spotlight }}
      />

      {/*
        orbit2.gif already has a near-white/gray background.
        contrast(6) pushes the gray fully to white and the dark rings to black.
        multiply then makes white pixels disappear against the white page.
      */}
      <div className="absolute inset-0 z-0 flex items-center justify-end pointer-events-none">
        <img
          src="/orbit2.gif"
          alt=""
          className="w-[50vw] max-w-[620px] select-none"
          style={{
            marginRight: "-2vw",
            filter: "contrast(6) brightness(1.05)",
            mixBlendMode: "multiply",
            opacity: 0.88,
          }}
        />
      </div>

      {/* ── Nav ── */}
      <motion.nav
        className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-8 md:px-14 py-7"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
      >
        <div className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Smart Orbit"
            className="h-14 w-auto select-none md:h-16"
          />
        </div>

        <div className="hidden md:flex items-center gap-10">
          {["Services", "Approach", "Contact"].map((l) => (
            <a
              key={l}
              href="#"
              className="text-xs tracking-widest uppercase transition-colors duration-300"
              style={{ fontFamily: "var(--font-montserrat)", color: "rgba(0,0,0,0.35)" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(0,0,0,0.85)")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(0,0,0,0.35)")}
            >
              {l}
            </a>
          ))}
          <span className="w-px h-3" style={{ background: "rgba(0,0,0,0.12)" }} />
          <span
            className="text-[10px] tracking-[0.25em] tabular-nums"
            style={{ fontFamily: "var(--font-montserrat)", color: "rgba(0,0,0,0.22)" }}
          >
            ME &nbsp;<LiveClock />
          </span>
        </div>

        <button className="md:hidden flex flex-col gap-[5px]" aria-label="Menu">
          <span className="block w-6 h-px bg-black/40" />
          <span className="block w-4 h-px bg-black/25" />
        </button>
      </motion.nav>

      {/* ── Content — bottom-left ── */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end pointer-events-none">
        <div className="px-8 md:px-14 pb-16 md:pb-20 max-w-[52%]">

          {/*
            Single motion.div as stagger parent.
            All children (overline, headlines, sub-copy, CTA) cascade in order.
          */}
          <motion.div
            variants={blockContainer}
            initial="hidden"
            animate="visible"
          >
            {/* Overline */}
            <motion.div variants={fadeUp} className="mb-6">
              <p
                className="text-[10px] tracking-[0.3em] uppercase font-medium"
                style={{ fontFamily: "var(--font-montserrat)", color: "rgba(0,0,0,0.45)" }}
              >
                GMP · GDP · Pharmacovigilance · Regulatory Affairs
              </p>
            </motion.div>

            {/* Headline — letter-by-letter stagger per line */}
            <AnimatedLine text="Elevating"          color="rgba(0,0,0,0.88)" />
            <AnimatedLine text="Pharma Compliance." color="rgba(0,0,0,0.88)" />
            <AnimatedLine text="Shaping Quality."   color="rgba(0,0,0,0.38)" />

            {/* Sub-copy + CTA */}
            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-10 pointer-events-auto"
            >
              <p
                className="max-w-[260px] text-[13px] leading-relaxed"
                style={{ fontFamily: "var(--font-montserrat)", color: "rgba(0,0,0,0.48)" }}
              >
                Your strategic partner in the Middle East for GMP/GDP,
                pharmacovigilance, and regulatory affairs.
              </p>

              <a
                href="#"
                className="shrink-0 inline-flex items-center gap-2 text-[11px] tracking-[0.22em] uppercase pb-1 transition-colors duration-300"
                style={{
                  fontFamily: "var(--font-montserrat)",
                  color: "rgba(0,0,0,0.55)",
                  borderBottom: "1px solid rgba(0,0,0,0.25)",
                }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(0,0,0,0.9)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(0,0,0,0.55)")}
              >
                Explore Services <span style={{ fontSize: "1.15em" }}>→</span>
              </a>
            </motion.div>
          </motion.div>

        </div>
      </div>

      {/* ── Scroll line ── */}
      <motion.div
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 2.2 }}
      >
        <div
          className="relative overflow-hidden"
          style={{ width: 1, height: 30, background: "rgba(0,0,0,0.08)" }}
        >
          <motion.div
            style={{ position: "absolute", top: 0, left: 0, width: "100%", background: "rgba(0,0,0,0.28)" }}
            initial={{ height: 0, top: 0 }}
            animate={{ height: ["0%", "100%", "0%"], top: ["0%", "0%", "100%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: 2.4 }}
          />
        </div>
      </motion.div>
    </main>
  );
}
