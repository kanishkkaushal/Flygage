import React from "react";

interface LogoProps {
  variant?: "default" | "inverted";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Flygage brand mark faithfully recreated from the official brand identity sheet:
 * tilted suitcase containing a winged F, wrapped by a champagne gold orbital swoosh
 * and climbing flight trail above the bold italic Montserrat FLYGAGE wordmark.
 */
export function Logo({
  variant = "default",
  showWordmark = true,
  size = "md",
}: LogoProps) {
  const heightClass =
    size === "sm" ? "h-7" : size === "lg" ? "h-11" : "h-9";

  const inkClass =
    variant === "inverted"
      ? "text-[#F8F5ED]"
      : "text-[#101D35] dark:text-[#F8F5ED]";

  const cutoutFill =
    variant === "inverted"
      ? "#101D35"
      : "var(--logo-cutout, #F8F5ED)";

  if (!showWordmark) {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Flygage"
        className={`${heightClass} w-auto shrink-0 select-none`}
      >
        <g transform="translate(32 32) skewX(-10) translate(-32 -32)">
          <path
            d="M24.5 17v-3.5a3.5 3.5 0 0 1 3.5-3.5h8a3.5 3.5 0 0 1 3.5 3.5V17"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            className={inkClass}
          />
          <rect
            x="16.5"
            y="16.5"
            width="31"
            height="31"
            rx="6.2"
            fill="currentColor"
            className={inkClass}
          />
          <circle cx="24" cy="49.5" r="2.8" fill="currentColor" className={inkClass} />
          <circle cx="40" cy="49.5" r="2.8" fill="currentColor" className={inkClass} />
          <path
            d="M24.5 22.5h17c-1.8 3.4-4.4 5.2-7.8 5.2h-4.7l-.9 3.8h8.4c-1.3 2.5-3.2 4.1-6.1 4.1h-3.4l-1.5 6.4h-5.8L24.5 22.5z"
            fill={cutoutFill}
          />
        </g>
        <path
          d="M9.5 39.5c-2.8 8 11.8 10.6 32.5 2.4 4.4-1.7 8.2-3.8 11-6-3.6 1.7-7.9 3.3-12.5 4.5-17.8 5-28.4 3.7-26.4-1.4.4-1.2 1.3-2.3 2.5-3.3-3.5 1.3-6.1 2.5-7.1 3.8z"
          fill="#D6B77A"
        />
      </svg>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 select-none ${inkClass}`}>
      <svg
        viewBox="0 0 264 68"
        fill="none"
        aria-label="Flygage"
        className={`${heightClass} w-auto shrink-0`}
      >
        {/* Suitcase-F icon mark */}
        <g transform="translate(30 37) skewX(-10) translate(-30 -37)">
          <path
            d="M22.5 21v-3.8a3.8 3.8 0 0 1 3.8-3.8h7.4a3.8 3.8 0 0 1 3.8 3.8V21"
            stroke="currentColor"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <rect x="14.5" y="20.5" width="31" height="31" rx="6.2" fill="currentColor" />
          <circle cx="22.5" cy="54" r="2.9" fill="currentColor" />
          <circle cx="38" cy="54" r="2.9" fill="currentColor" />
          {/* Winged F cutout */}
          <path
            d="M22.4 26.8h17.2c-1.9 3.4-4.5 5.2-7.9 5.2h-4.7l-.9 3.7h8.4c-1.3 2.5-3.2 4.1-6.1 4.1h-3.4l-1.5 6.3h-5.8l4.7-19.3z"
            fill={cutoutFill}
          />
        </g>

        {/* Champagne gold orbital swoosh around suitcase */}
        <path
          d="M7.5 42.8c-2.6 8.3 12 11 32.8 2.6 4.4-1.8 8.3-3.9 11.1-6.2-3.6 1.7-8 3.4-12.7 4.6-18 5.1-28.7 3.8-26.7-1.4.4-1.2 1.3-2.3 2.5-3.3-3.5 1.3-6.1 2.4-7 3.7z"
          fill="#D6B77A"
        />

        {/* Sweeping champagne gold flight trail arc */}
        <path
          d="M65 24.5C92 15.8 119 10.6 144 9.1c-25.2 2.9-51.8 8.4-77.6 17.5z"
          fill="#D6B77A"
        />
        {/* Climbing airplane silhouette */}
        <path
          d="M159.5 6.8l-7.2 2.7-4.5-2.6-2.1.6 3.2 3.7-5.6 1.8-2.2-1.4-1.3.4 1.6 2.5-1.1 2.8 1.3-.3 2.1-2.1 5.6-1.4-2.1 4.6 2.1-.5 4.4-4.9 6.6-2.1c1.3-.4 2.1-1.3 1.9-2.1-.2-.8-1.4-1.2-2.7-.8z"
          fill="#D6B77A"
        />

        {/* Bold italic Montserrat FLYGAGE wordmark */}
        <text
          x="65"
          y="50.5"
          fill="currentColor"
          style={{
            fontFamily: '"Montserrat", system-ui, sans-serif',
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: "35px",
            letterSpacing: "0.015em",
          }}
        >
          FLYGAGE
        </text>
      </svg>
    </span>
  );
}
