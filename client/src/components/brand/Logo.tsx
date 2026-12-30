import React from "react";

interface LogoProps {
  variant?: "default" | "inverted";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Official Flygage brand logo (transparent PNG exports generated from the master artwork):
 * - Light surfaces: /logo-light.png (Midnight Navy + Champagne Gold)
 * - Dark / inverted surfaces: /logo-dark.png (Warm Ivory + Champagne Gold)
 */
export function Logo({
  variant = "default",
  showWordmark = true,
  size = "md",
}: LogoProps) {
  const heightClass =
    size === "sm"
      ? "h-7"
      : size === "lg"
      ? "h-11 sm:h-12"
      : "h-8 sm:h-9";

  if (!showWordmark) {
    return (
      <img
        src="/favicon.png"
        alt="Flygage"
        className={`${heightClass} w-auto rounded-[20%] shrink-0 select-none`}
        decoding="async"
      />
    );
  }

  if (variant === "inverted") {
    return (
      <img
        src="/logo-dark.png"
        alt="Flygage"
        className={`${heightClass} w-auto shrink-0 select-none`}
        decoding="async"
      />
    );
  }

  return (
    <span className="inline-flex items-center shrink-0 select-none">
      <img
        src="/logo-light.png"
        alt="Flygage"
        className={`${heightClass} w-auto block dark:hidden`}
        decoding="async"
      />
      <img
        src="/logo-dark.png"
        alt="Flygage"
        className={`${heightClass} w-auto hidden dark:block`}
        decoding="async"
      />
    </span>
  );
}
