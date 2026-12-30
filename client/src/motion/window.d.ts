interface MotionAPI {
  init: (libs?: {
    gsap?: unknown;
    ScrollTrigger?: unknown;
    SplitText?: unknown;
    Lenis?: unknown;
  }) => void;
  destroy: () => void;
  go: (
    update: () => void | Promise<void>,
    opts?: {
      from?: HTMLElement | null;
      to?: () => HTMLElement | null;
      focus?: () => HTMLElement | null;
      back?: boolean;
      top?: boolean;
    }
  ) => Promise<void>;
  story: (selector: string, fn: (tl: unknown, stage: HTMLElement) => void) => void;
  stop: () => void;
  start: () => void;
  refresh: () => void;
}

interface Window {
  Motion?: MotionAPI;
}
