import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "./motion.js";

/**
 * Initializes the Flygage motion system on the current route and cleans up on unmount.
 * Safe to invoke on every route change — motion.js handles idempotent re-initialization.
 */
export function useMotion(key: string) {
  useEffect(() => {
    const motion = window.Motion;
    if (!motion) return;

    const rafId = requestAnimationFrame(() => {
      motion.init({ gsap, ScrollTrigger, SplitText, Lenis });
    });

    return () => {
      cancelAnimationFrame(rafId);
      motion.destroy();
    };
  }, [key]);
}

/**
 * Pause/resume Lenis smooth scroll when a modal dialog opens.
 */
export function useMotionScrollLock(locked: boolean) {
  useEffect(() => {
    const motion = window.Motion;
    if (!motion) return;
    if (locked) {
      motion.stop();
    } else {
      motion.start();
    }
    return () => {
      motion.start();
    };
  }, [locked]);
}
