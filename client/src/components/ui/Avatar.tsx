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
      className={`${sizes[size]} rounded-md bg-[#101D35] dark:bg-[#263D5B] border border-[#101D35]/15 dark:border-[#D6B77A]/30 text-[#F8F5ED] flex items-center justify-center font-display font-semibold shrink-0 overflow-hidden tracking-wide`}
    >
      {image ? (
        <img src={image} alt={name} className="w-full h-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}
