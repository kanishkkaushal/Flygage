import React from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white dark:bg-[#0e1b2c] border border-dashed border-[#c7d2df] dark:border-[#243852] rounded-md">
      <div className="w-11 h-11 rounded-md border border-[#d8e0ea] dark:border-[#1e3046] bg-[#f4f6f9] dark:bg-[#08111d] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-[#4d6075] dark:text-[#8da2b8]" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#0d1b2a] dark:text-[#edf2f7] mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-[#4d6075] dark:text-[#8da2b8] max-w-sm leading-relaxed mb-6">
        {description}
      </p>
      {action}
    </div>
  );
}
