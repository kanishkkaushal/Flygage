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
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white dark:bg-[#101D35] border border-dashed border-[#D6CEBF] dark:border-[#243958] rounded-md">
      <div className="w-11 h-11 rounded-md border border-[#E2DACB] dark:border-[#1F304D] bg-[#F8F5ED] dark:bg-[#0A1324] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-[#263D5B] dark:text-[#D6B77A]" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#101D35] dark:text-[#F8F5ED] mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-[#4D5E73] dark:text-[#9EB0C7] max-w-sm leading-relaxed mb-6">
        {description}
      </p>
      {action}
    </div>
  );
}
