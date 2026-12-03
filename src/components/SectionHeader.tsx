'use client';

import React from 'react';

interface SectionHeaderProps {
  icon: React.ReactNode;
  iconBgClassName?: string;
  title: string;
  subtitle?: string;
  count?: number;
  action?: React.ReactNode;
}

export function SectionHeader({
  icon,
  iconBgClassName = 'bg-[#E8EDF5] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]',
  title,
  subtitle,
  count,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBgClassName}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-xl">
            {title}
            {count !== undefined ? ` (${count})` : ''}
          </h2>
          {subtitle && (
            <p className="truncate text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
