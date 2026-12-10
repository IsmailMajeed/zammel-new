'use client';

import React, { useState, useRef, useEffect, useMemo, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search } from 'lucide-react';

const withDefaultWidth = (className = '') =>
  /(?:^|\s)w-/.test(className) ? '' : 'w-full';

function extractOptionsFromChildren(children) {
  const result = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === React.Fragment) {
      result.push(...extractOptionsFromChildren(child.props.children));
      return;
    }
    if (child.type === 'option') {
      const value = child.props.value !== undefined ? String(child.props.value) : '';
      const rawChildren = child.props.children;
      const label = Array.isArray(rawChildren)
        ? rawChildren.map((part) => (part ?? '')).join('')
        : String(rawChildren ?? value);
      result.push({
        value,
        label,
        disabled: Boolean(child.props.disabled),
      });
    }
  });
  return result;
}

export default function CustomSelect({
  id,
  name,
  value,
  defaultValue = '',
  onChange,
  options: optionsProp,
  children,
  placeholder = 'Select an option',
  disabled = false,
  required = false,
  searchable,
  align = 'left',
  size = 'md',
  className = '',
  buttonClassName = '',
  menuClassName = '',
}) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const options = useMemo(() => {
    if (Array.isArray(optionsProp)) {
      return optionsProp.map((opt) => ({
        value: opt.value !== undefined ? String(opt.value) : '',
        label: String(opt.label ?? opt.value ?? ''),
        disabled: Boolean(opt.disabled),
      }));
    }
    return extractOptionsFromChildren(children);
  }, [optionsProp, children]);

  const [internalValue, setInternalValue] = useState(String(defaultValue));
  const isControlled = value !== undefined && value !== null;
  const currentValue = isControlled ? String(value) : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === currentValue) || null,
    [options, currentValue]
  );

  const showSearch = searchable ?? options.length > 10;

  const filteredOptions = useMemo(() => {
    if (!showSearch || !searchTerm.trim()) return options;
    const q = searchTerm.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)
    );
  }, [options, showSearch, searchTerm]);

  const closeMenu = () => {
    setIsOpen(false);
    setSearchTerm('');
    setHighlightedIndex(-1);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && showSearch) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen, showSearch]);

  const selectValue = (nextOption) => {
    if (!nextOption || nextOption.disabled) return;
    if (!isControlled) {
      setInternalValue(nextOption.value);
    }
    if (typeof onChange === 'function') {
      const syntheticEvent = {
        target: { name: name || '', value: nextOption.value },
        currentTarget: { name: name || '', value: nextOption.value },
      };
      onChange(syntheticEvent);
    }
    closeMenu();
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!isOpen) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        setIsOpen(true);
        const currentIdx = filteredOptions.findIndex((o) => o.value === currentValue);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filteredOptions.length === 0) return;
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filteredOptions.length === 0) return;
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      );
      return;
    }

    if (event.key === 'Enter' && highlightedIndex >= 0) {
      event.preventDefault();
      const targetOption = filteredOptions[highlightedIndex];
      if (targetOption) selectValue(targetOption);
    }
  };

  const sizeClass =
    size === 'lg'
      ? 'h-12 px-4 text-sm'
      : size === 'sm'
        ? 'h-9 px-3 text-xs'
        : 'h-10 px-3.5 text-sm';

  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption || selectedOption.value === '';

  return (
    <div
      ref={containerRef}
      className={`relative ${withDefaultWidth(className)} ${className}`.trim()}
      onKeyDown={handleKeyDown}
    >
      {required && (
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={currentValue}
          onChange={() => {}}
          className="sr-only pointer-events-none"
        />
      )}

      <button
        id={controlId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          if (disabled) return;
          setIsOpen((prev) => {
            if (!prev) {
              const idx = options.findIndex((o) => o.value === currentValue);
              setHighlightedIndex(idx >= 0 ? idx : 0);
            } else {
              setSearchTerm('');
            }
            return !prev;
          });
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-cardBackground ${sizeClass} text-left transition-colors focus:outline-none focus:ring-2 focus:ring-ringColor disabled:cursor-not-allowed disabled:opacity-50 ${
          isOpen
            ? 'border-burgundy'
            : 'border-hairline hover:border-hairline-strong'
        } ${buttonClassName}`.trim()}
      >
        <span
          className={`truncate ${
            isPlaceholder && !selectedOption ? 'text-mutedForeground' : 'text-ink'
          }`}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-burgundy' : ''
          }`}
          strokeWidth={1.75}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="listbox"
            aria-labelledby={controlId}
            className={`absolute top-full z-50 mt-1.5 min-w-full w-max max-w-[min(22rem,90vw)] rounded-xl border border-hairline bg-cardBackground shadow-lg overflow-hidden ${
              align === 'right' ? 'right-0' : 'left-0'
            } ${menuClassName}`.trim()}
          >
            {showSearch && (
              <div className="border-b border-hairline p-2 bg-secondaryBackground/30">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setHighlightedIndex(0);
                    }}
                    placeholder="Filter options"
                    className="h-8 w-full rounded-md border border-hairline bg-canvas/70 pl-8 pr-2.5 text-xs text-ink placeholder:text-mutedForeground focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-mutedForeground">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = option.value === currentValue;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={`${option.value}-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => selectValue(option)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        option.disabled
                          ? 'opacity-45 cursor-not-allowed text-mutedForeground'
                          : isSelected
                            ? 'bg-cream/65 text-burgundy font-medium'
                            : isHighlighted
                              ? 'bg-secondaryBackground/70 text-ink'
                              : 'text-ink-secondary hover:bg-secondaryBackground/60 hover:text-ink'
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-burgundy" strokeWidth={2} />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
