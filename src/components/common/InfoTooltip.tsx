import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  label: string;
  title?: string;
  content: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  label,
  title,
  content,
  align = 'center',
  size = 'sm',
  tone = 'light',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const buttonTone =
    tone === 'dark'
      ? 'text-white/75 hover:text-white hover:bg-white/15 focus-visible:ring-white/70'
      : 'text-slate-400 hover:text-teal-700 hover:bg-teal-50 focus-visible:ring-teal-600';

  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          if (!containerRef.current?.contains(e.relatedTarget as Node)) {
            setOpen(false);
          }
        }}
        className={`inline-flex items-center justify-center rounded-full p-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${buttonTone}`}
      >
        <Info className={iconSize} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute top-full mt-2 z-50 w-64 sm:w-72 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs text-slate-600 shadow-lg leading-relaxed ${alignClass}`}
        >
          {title && <p className="font-semibold text-slate-900 mb-1">{title}</p>}
          <div className="space-y-1">{content}</div>
        </div>
      )}
    </div>
  );
};
