import React from 'react';

type Tone = 'green' | 'blue' | 'amber' | 'red' | 'slate';

const TONE_CLASSES: Record<Tone, string> = {
  green: 'bg-institutional-50 text-institutional-800 border-institutional-600/30',
  blue: 'bg-sky-50 text-sky-900 border-sky-700/25',
  amber: 'bg-amber-50 text-amber-900 border-amber-700/30',
  red: 'bg-red-50 text-red-900 border-red-700/25',
  slate: 'bg-graphite-100 text-graphite-700 border-graphite-300',
};

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold tracking-wide leading-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
