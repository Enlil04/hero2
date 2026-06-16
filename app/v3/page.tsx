"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

// ─── Variants ─────────────────────────────────────────────────────────────────
const maskReveal = {
  hidden: { y: "108%" },
  visible: (i: number) => ({
    y: "0%",
    transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1], delay: 0.45 + i * 0.11 },
  }),
};

const fade = {
  hidden: { opacity: 0, y: 12 },
  visible: (d: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: d },
  }),
};

const NAV_LINKS = ["Advisory", "Services", "Approach", "About"];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomeV3() {
  // Pointer position, normalized to roughly [-1, 1] from screen center.
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const spring = { stiffness: 60, damping: 18, mass: 0.6 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);

  // Orbit drifts with the cursor; headline counter-moves slightly for depth.
  const orbitX = useTransform(sx, [-1, 1], [-34, 34]);
  const orbitY = useTransform(sy, [-1, 1], [-26, 26]);
  const orbitRotate = useTransform(sx, [-1, 1], [-5, 5]);
  const headlineX = useTransform(sx, [-1, 1], [12, -12]);
  const headlineY = useTransform(sy, [-1, 1], [8, -8]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [px, py]);

  return (
    <main
      className="relative w-full overflow-hidden"
      style={{ height: "100svh", backgroundColor: "#F2F0E9" }}
    >
      {/* ── Top nav ─────────────────────────────────────────────────────────── */}
      <motion.nav
        className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-8 py-6 md:px-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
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

        {/* Center links */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l}
              href="#"
              className="text-[13px] transition-colors duration-300"
              style={{ fontFamily: "var(--font-inter)", color: "rgba(26,26,26,0.62)" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#1a1a1a")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(26,26,26,0.62)")}
            >
              {l}
            </a>
          ))}
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-6">
          <a
            href="#"
            className="rounded-full px-4 py-2 text-[13px] transition-colors duration-300"
            style={{
              fontFamily: "var(--font-inter)",
              color: "#1a1a1a",
              border: "1px solid rgba(26,26,26,0.85)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#1a1a1a";
              (e.currentTarget as HTMLElement).style.color = "#F2F0E9";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.color = "#1a1a1a";
            }}
          >
            Get in touch
          </a>
          <a
            href="#"
            className="hidden text-[13px] transition-colors duration-300 sm:inline"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(26,26,26,0.62)" }}
          >
            Contact
          </a>
          <span
            className="hidden text-[13px] sm:inline"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(26,26,26,0.45)" }}
          >
            EN
          </span>
        </div>
      </motion.nav>

      {/* ── Content grid ────────────────────────────────────────────────────── */}
      <div className="relative z-10 grid h-full grid-cols-1 items-center gap-8 px-8 pt-24 md:grid-cols-[1.45fr_1fr] md:px-12 md:pt-0">
        {/* Left — headline */}
        <motion.div className="self-center" style={{ x: headlineX, y: headlineY }}>
          {[
            "Elevating",
            "Pharma Compliance.",
            "Backed by Insight.",
          ].map((line, i) => (
            <div key={line} style={{ overflow: "hidden" }}>
              <motion.h1
                custom={i}
                variants={maskReveal}
                initial="hidden"
                animate="visible"
                className="leading-[1.02] whitespace-nowrap"
                style={{
                  fontFamily: "var(--font-inter)",
                  fontSize: "clamp(2.6rem, 5.6vw, 5.2rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "#1a1a1a",
                }}
              >
                {line}
              </motion.h1>
            </div>
          ))}
        </motion.div>

        {/* Right — orbit GIF + body copy beneath */}
        <div className="flex flex-col items-center md:items-end md:justify-self-end">
          <motion.div
            className="pointer-events-none"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            style={{ x: orbitX, y: orbitY, rotate: orbitRotate }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/orbit2.webp"
              alt="Smart Orbit"
              className="h-[48vh] w-auto max-w-[760px] select-none md:h-[64vh]"
            />
          </motion.div>

          <motion.p
            custom={1.3}
            variants={fade}
            initial="hidden"
            animate="visible"
            className="mt-8 max-w-[420px] text-[15px] leading-relaxed md:text-right"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(26,26,26,0.72)" }}
          >
            Smart Orbit helps pharma companies, executive teams and boards unlock
            compliance: building GMP/GDP clarity, shaping modern pharmacovigilance
            systems, and guiding organizations through regulatory transition.
          </motion.p>
        </div>
      </div>
    </main>
  );
}
