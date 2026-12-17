// components/motion/MotionProvider.tsx
"use client";

import { MotionConfig } from "framer-motion";

/**
 * Honors the visitor's reduced-motion preference for every framer-motion animation
 * mounted below it, without each component repeating the check.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
