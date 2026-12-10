'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: {
    base: 'bg-obsidian text-cream border border-obsidian',
    wipe: 'bg-ink text-cream',
    hoverText: 'text-cream',
    hoverBorder: 'border-ink',
  },
  secondary: {
    base: 'bg-cream text-burgundy border border-hairline-strong',
    wipe: 'bg-obsidian text-cream',
    hoverText: 'text-cream',
    hoverBorder: 'border-obsidian',
  },
  inverse: {
    base: 'bg-cream text-burgundy border border-cream',
    wipe: 'bg-surface text-ink',
    hoverText: 'text-ink',
    hoverBorder: 'border-surface',
  },
  outline: {
    base: 'bg-surface text-ink border border-hairline-strong',
    wipe: 'bg-obsidian text-cream',
    hoverText: 'text-cream',
    hoverBorder: 'border-obsidian',
  },
};

const SIZE_CLASSES = {
  xs: 'h-8 px-3 rounded-md text-xs font-medium',
  sm: 'h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium',
  md: 'px-6 py-3 rounded-lg text-sm font-medium',
  lg: 'px-6 py-3.5 rounded-lg text-sm sm:text-base font-medium',
};

export default function KineticButton({
  href,
  onClick,
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  showArrow = true,
  leftIcon = null,
  external = false,
  ariaLabel,
  type = 'button',
  disabled = false,
}) {
  const buttonRef = useRef(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (event) => {
    const el = buttonRef.current;
    if (!el || disabled) return;

    const rect = el.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x: xPct, y: yPct });
  };

  const handleMouseEnter = (event) => {
    const el = buttonRef.current;
    if (el && !disabled) {
      const rect = el.getBoundingClientRect();
      setOrigin({
        x: ((event.clientX - rect.left) / rect.width) * 100,
        y: ((event.clientY - rect.top) / rect.height) * 100,
      });
    }
    if (!disabled) {
      setHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const palette = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-[clip-path] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${palette.wipe}`}
        style={{
          clipPath: hovered && !disabled
            ? `circle(155% at ${origin.x}% ${origin.y}%)`
            : `circle(0% at ${origin.x}% ${origin.y}%)`,
        }}
      />
      <span
        className={`relative z-10 inline-flex items-center justify-center gap-2 transition-colors duration-200 ${
          hovered && !disabled ? palette.hoverText : ''
        }`}
      >
        {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span className="kinetic-btn-label">
          <span className="kinetic-btn-text kinetic-btn-text--primary">{children}</span>
          <span
            aria-hidden="true"
            className={`kinetic-btn-text kinetic-btn-text--clone ${
              hovered && !disabled ? palette.hoverText : ''
            }`}
          >
            {children}
          </span>
        </span>
        {showArrow && (
          <ArrowUpRight
            className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hovered && !disabled ? 'translate-x-0.5 -translate-y-0.5' : ''
            }`}
            strokeWidth={1.5}
          />
        )}
      </span>
    </>
  );

  const sharedProps = {
    ref: buttonRef,
    'aria-label': ariaLabel,
    onMouseEnter: handleMouseEnter,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    className: `kinetic-btn transition-colors duration-200 active:scale-[0.98] ${sizeClass} ${palette.base} ${
      hovered && !disabled ? palette.hoverBorder : ''
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`.trim(),
  };

  if (href && external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        {...sharedProps}
      >
        {innerContent}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} onClick={onClick} {...sharedProps}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} {...sharedProps}>
      {innerContent}
    </button>
  );
}
