import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text: string;
  children?: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children ?? (
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full p-0.5 text-[#5A86CB] transition hover:text-[#6C0820] focus:outline-none"
          aria-label={text}
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      )}
      {visible && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-60 -translate-x-1/2 rounded-xl border border-[#6C0820]/15 bg-[#1F1720] px-3 py-2 text-xs font-medium leading-relaxed text-white shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
};
