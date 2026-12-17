'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  leadingIcon?: React.ReactNode;
  size?: 'sm' | 'md';
  hasError?: boolean;
  className?: string;
  menuAlign?: 'left' | 'right';
}

export function CustomSelect({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  leadingIcon,
  size = 'md',
  hasError = false,
  className = '',
  menuAlign = 'left',
}: CustomSelectProps) {
  const shouldReduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const buttonId = id ?? `custom-select-${generatedId}`;
  const listboxId = `${buttonId}-listbox`;

  const selectedOption = options.find((opt) => opt.value === value) ?? null;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((o) => o.value === value);
        setFocusedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((o) => o.value === value);
        setFocusedIndex(idx >= 0 ? idx : 0);
      } else {
        setFocusedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((o) => o.value === value);
        setFocusedIndex(idx >= 0 ? idx : options.length - 1);
      } else {
        setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open && focusedIndex >= 0 && options[focusedIndex]) {
        e.preventDefault();
        onChange(options[focusedIndex].value);
        setOpen(false);
      }
    }
  };

  const triggerSizing =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[36px]'
      : 'px-4 py-3 text-sm min-h-[46px]';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        id={buttonId}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2.5 rounded-[50px] border text-left transition-all duration-200 focus:outline-none ${triggerSizing} ${
          hasError
            ? 'bg-[#FEF3F2]/50 border-[#B42318] text-[#141516] shadow-[0_0_0_3px_rgba(180,35,24,0.12)]'
            : open
              ? 'bg-white border-[#141516] text-[#141516] shadow-[0_0_0_3px_rgba(168,74,36,0.12)]'
              : 'bg-[#FAF9F6] hover:bg-white border-black/15 hover:border-black/35 text-[#141516] shadow-[0_2px_6px_rgba(20,21,22,0.03)]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {leadingIcon && (
            <span className="text-[#76787D] shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-[#141516] font-medium' : 'text-[#76787D]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#585A5E] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#A84A24]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-labelledby={buttonId}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 mt-2 w-full min-w-[210px] max-h-64 overflow-y-auto rounded-[24px] bg-white/98 backdrop-blur-xl border border-black/12 p-1.5 shadow-[0_20px_48px_rgba(20,21,22,0.14)] ${
              menuAlign === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === focusedIndex;
              return (
                <li key={opt.value} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setFocusedIndex(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[18px] text-left transition-colors ${
                      size === 'sm' ? 'text-xs' : 'text-sm'
                    } ${
                      isSelected
                        ? 'bg-[#141516] text-white font-semibold'
                        : isFocused
                          ? 'bg-[#F7F6F3] text-[#141516]'
                          : 'text-[#36383B] hover:bg-[#F7F6F3] hover:text-[#141516]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span
                          className={`block text-[11px] truncate ${
                            isSelected ? 'text-white/70' : 'text-[#76787D]'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        className="w-3.5 h-3.5 shrink-0 text-[#E69D7E]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
