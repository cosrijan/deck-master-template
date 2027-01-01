import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './CardNav.css';

export interface CardNavPageItem {
  label: string;
  to: string;
}

export interface CardNavProps {
  items: readonly CardNavPageItem[];
  activeRoute: string;
  onSelectRoute: (route: string) => void;
  brandSlot: React.ReactNode;
  rightActionsSlot?: React.ReactNode;
  theme?: 'dark' | 'light';
  scrolled?: boolean;
  disableMotion?: boolean;
  stagger?: number;
  bounce?: number;
  speed?: number;
  ariaLabel?: string;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--cn-panel': '#0E1116',
    '--cn-panel-scrolled': 'rgba(14, 17, 22, 0.72)',
    '--cn-tile': '#161B22',
    '--cn-border': '#262C36',
    '--cn-border-scrolled': 'rgba(255, 255, 255, 0.1)',
    '--cn-btn-border': '#2B323D',
    '--cn-text': '#F5F5F4',
  },
  light: {
    '--cn-panel': '#F7F5F0',
    '--cn-panel-scrolled': 'rgba(247, 245, 240, 0.78)',
    '--cn-tile': '#FFFFFF',
    '--cn-border': '#E5E0D8',
    '--cn-border-scrolled': 'rgba(28, 25, 23, 0.1)',
    '--cn-btn-border': '#D6CEC2',
    '--cn-text': '#1C1917',
  },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export const CardNav: React.FC<CardNavProps> = ({
  items,
  activeRoute,
  onSelectRoute,
  brandSlot,
  rightActionsSlot,
  theme = 'dark',
  scrolled = false,
  disableMotion = false,
  stagger = 0.08,
  bounce = 0.16,
  speed = 1.1,
  ariaLabel = 'Mobile navigation',
}) => {
  const contentId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const engineRef = useRef<{ wake: () => void; refresh: () => void } | null>(null);

  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  const settingsRef = useRef({
    open,
    disableMotion,
    stagger: clamp(stagger, 0, 0.3),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3),
  });
  settingsRef.current = {
    open,
    disableMotion,
    stagger: clamp(stagger, 0, 0.3),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3),
  };

  // Close menu when active route changes
  useEffect(() => {
    setOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!panel || !content) return undefined;

    const reduce =
      settingsRef.current.disableMotion ||
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    const bar = 64;
    const state = { p: settingsRef.current.open ? 1 : 0, v: 0, height: content.offsetHeight };
    let raf = 0;
    let last = 0;

    const render = () => {
      const s = settingsRef.current;
      panel.style.height = `${bar + Math.max(0, state.p) * state.height}px`;
      const buttons = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
      const count = buttons.length;
      const lag = count > 1 ? Math.min(s.stagger, 0.65 / (count - 1)) : 0;
      const span = 1 - lag * (count - 1);
      buttons.forEach((btn, idx) => {
        const local = clamp((state.p - idx * lag) / Math.max(span, 0.05), 0, 1);
        const e = easeOut(local);
        btn.style.transform = `translateY(${((1 - e) * 18).toFixed(2)}px) scale(${(0.97 + 0.03 * e).toFixed(4)})`;
        btn.style.opacity = e.toFixed(3);
      });
    };

    const tick = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = s.open ? 1 : 0;
      if (reduce || s.disableMotion) {
        state.p = target;
        state.v = 0;
      } else {
        const k = 160 * s.speed * s.speed;
        const zeta = s.open ? 1 - 0.68 * s.bounce : 1;
        const steps = Math.ceil(dt / (1 / 240));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          state.v += (-k * (state.p - target) - 2 * zeta * Math.sqrt(k) * state.v) * h;
          state.p += state.v * h;
        }
      }
      const done = Math.abs(state.p - target) < 0.0005 && Math.abs(state.v) < 0.002;
      if (done) {
        state.p = target;
        state.v = 0;
      }
      render();
      if (done && target === 0) setShown(false);
      if (!done) raf = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = window.requestAnimationFrame(tick);
      }
    };

    engineRef.current = {
      wake,
      refresh: () => {
        if (!settingsRef.current.open && state.p === 0) return;
        state.height = content.offsetHeight;
        render();
      },
    };

    if (settingsRef.current.open) render();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!settingsRef.current.open && state.p === 0) return;
            state.height = content.offsetHeight;
            render();
          })
        : null;
    observer?.observe(content);

    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      engineRef.current = null;
    };
  }, [items.length]);

  useIsoLayoutEffect(() => {
    if (open) setShown(true);
    engineRef.current?.refresh();
    engineRef.current?.wake();
  }, [open]);

  useEffect(() => {
    if (open) engineRef.current?.refresh();
  }, [items, open]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && rootRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const vars = {
    ...(THEMES[theme] ?? THEMES.dark),
    '--cn-bar': '64px',
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className="card-nav"
      data-open={open ? '' : undefined}
      data-scrolled={scrolled && !open ? '' : undefined}
      data-shown={shown || open ? '' : undefined}
      style={vars}
    >
      <nav ref={panelRef} className="card-nav__panel" aria-label={ariaLabel}>
        <div className="card-nav__bar">
          {brandSlot}

          <div className="card-nav__actions">
            {rightActionsSlot}

            <button
              ref={menuRef}
              type="button"
              className="card-nav__menu"
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setOpen((prev) => !prev)}
            >
              <span className="card-nav__burger" aria-hidden="true">
                <span className="card-nav__line card-nav__line--top" />
                <span className="card-nav__line card-nav__line--bottom" />
              </span>
            </button>
          </div>
        </div>

        <div ref={contentRef} id={contentId} className="card-nav__content" aria-hidden={!open}>
          <div className="card-nav__grid">
            {items.map((item, index) => {
              const isActive = activeRoute === item.to;
              return (
                <button
                  key={item.to}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  className="card-nav__btn"
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={open ? undefined : -1}
                  onClick={() => {
                    setOpen(false);
                    onSelectRoute(item.to);
                  }}
                >
                  <span className="truncate">{item.label}</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0 opacity-75"
                  >
                    <path
                      d="m6 3 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};
