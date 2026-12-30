import React from "react";
import { getInitials } from "../../lib/utils";

interface AvatarProps {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
}

export function Avatar({ name, image, size = "md" }: AvatarProps) {
  const sizes = {
    sm: "w-8 h-8 text-[11px]",
    md: "w-10 h-10 text-xs",
    lg: "w-14 h-14 text-base",
  };

  return (
    <div
      className={`${sizes[size]} rounded-md bg-[#1e3a5f] dark:bg-[#1e3a5f] border border-[#1e3a5f]/20 dark:border-sky-400/25 text-white flex items-center justify-center font-mono font-semibold shrink-0 overflow-hidden tracking-wide`}
    >
      {image ? (
        <img src={image} alt={name} className="w-full h-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
