"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** 2px top-fixed reading progress indicator. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.2 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-fg"
      style={{ scaleX }}
    />
  );
}
