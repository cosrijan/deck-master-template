import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { CheckIcon, ChevronDownIcon } from './Icons';
import './GlideSelect.css';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface GlideSelectOption {
  value: string;
  label: string;
  tag?: string;
  disabled?: boolean;
}

export interface GlideSelectProps {
  options: GlideSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  disabled?: boolean;
  className?: string;
}

export default function GlideSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  id,
  ariaLabel,
  size = 'lg',
  theme = 'dark',
  disabled = false,
  className = '',
}: GlideSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const gliderRef = useRef<HTMLSpanElement | null>(null);

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((opt) => opt.value === value)
    )
  );
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const estimatedMenuHeight = Math.min(280, options.length * 46 + 12);
    const spaceBelow = window.innerHeight - rect.bottom;
    const flipAbove = spaceBelow < estimatedMenuHeight + 16 && rect.top > estimatedMenuHeight + 16;

    setMenuStyle({
      position: 'fixed',
      left: `${rect.left}px`,
      width: `${rect.width}px`,
      top: flipAbove ? undefined : `${rect.bottom + 6}px`,
      bottom: flipAbove ? `${window.innerHeight - rect.top + 6}px` : undefined,
      zIndex: 90,
    });
  }, [options.length]);

  useIsomorphicLayoutEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    updateMenuPosition();
    const onScrollOrResize = () => updateMenuPosition();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    return () => {
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
    };
  }, [open, updateMenuPosition]);

  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    const glider = gliderRef.current;
    const activeEl = optionRefs.current[highlightedIndex];
    if (!glider || !activeEl) return;
    glider.style.transform = `translate3d(0, ${activeEl.offsetTop}px, 0)`;
    glider.style.height = `${activeEl.offsetHeight}px`;
    glider.style.opacity = '1';
  }, [open, highlightedIndex, options.length]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const openMenu = () => {
    if (disabled) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const selectIndex = (index: number) => {
    const opt = options[index];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveHighlight = (delta: number) => {
    const total = options.length;
    if (total === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < total; i++) {
      next = (next + delta + total) % total;
      if (!options[next].disabled) {
        setHighlightedIndex(next);
        optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveHighlight(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveHighlight(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectIndex(highlightedIndex);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div
      className={`glide-select glide-select--${size} ${className}`.trim()}
      data-theme={theme}
      data-open={open ? '' : undefined}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className="glide-select__trigger"
      >
        <span className="glide-select__value">
          {selectedOption ? (
            <>
              <span className="glide-select__value-text">{selectedOption.label}</span>
              {selectedOption.tag && (
                <span className="glide-select__tag">{selectedOption.tag}</span>
              )}
            </>
          ) : (
            <span className="glide-select__placeholder">{placeholder}</span>
          )}
        </span>
        <ChevronDownIcon className="glide-select__chevron w-4 h-4" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={triggerId}
            data-theme={theme}
            className="glide-select__menu"
            style={menuStyle}
          >
            <div className="glide-select__list">
              <span ref={gliderRef} className="glide-select__glider" aria-hidden="true" />
              {options.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;
                return (
                  <button
                    key={option.value}
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    data-selected={isSelected ? '' : undefined}
                    data-highlighted={isHighlighted ? '' : undefined}
                    className="glide-select__option"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectIndex(index)}
                  >
                    <span className="glide-select__option-main">
                      <span className="glide-select__option-label">{option.label}</span>
                      {option.tag && (
                        <span className="glide-select__tag glide-select__tag--option">
                          {option.tag}
                        </span>
                      )}
                    </span>
                    {isSelected && <CheckIcon className="glide-select__check w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
