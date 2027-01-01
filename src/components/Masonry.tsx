import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from './Icons';
import './Masonry.css';

export interface MasonryTileItem {
  id: string;
  image: string;
  title?: string;
  metaLine?: string;
  description?: string;
  alt?: string;
  masonryWidth?: number;
  masonryHeight?: number;
  width?: number;
  height?: number;
  span?: number;
}

export interface MasonryProps<T extends MasonryTileItem> {
  items: readonly T[];
  columns?: number | 'auto';
  columnWidth?: number;
  gap?: number;
  radius?: number;
  animateFrom?: 'bottom' | 'top' | 'left' | 'right' | 'center' | 'random' | 'none';
  stagger?: number;
  duration?: number;
  bounce?: number;
  blurToFocus?: boolean;
  revealOnScroll?: boolean;
  hoverEffect?: 'zoom' | 'lift' | 'tilt' | 'none';
  focusOnHover?: boolean;
  captions?: 'hover' | 'always' | 'none';
  lightbox?: boolean;
  draggable?: boolean;
  disableMotion?: boolean;
  openId?: string | null;
  onOpenIdChange?: (id: string | null) => void;
  onItemClick?: (item: T, index: number, event: React.MouseEvent<HTMLElement>) => void;
  renderLightboxDetails?: (item: T, info: { index: number; total: number }) => React.ReactNode;
  className?: string;
  ssrFallbackClassName?: string;
  style?: React.CSSProperties;
}

interface SpringState {
  x: number;
  y: number;
  s: number;
  vx: number;
  vy: number;
  vs: number;
  tx: number;
  ty: number;
  w: number;
  h: number;
  shown: boolean;
  blur: boolean;
  reveal: number;
  start: number;
}

const DIRECTIONS = ['bottom', 'top', 'left', 'right'] as const;
const ANIMATE_FROM = ['bottom', 'top', 'left', 'right', 'center', 'random', 'none'] as const;
const HOVER_EFFECTS = ['zoom', 'lift', 'tilt', 'none'] as const;
const CAPTION_MODES = ['hover', 'always', 'none'] as const;
const EASE = 'cubic-bezier(0.2, 0.9, 0.2, 1)';
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const aspectOf = (item: MasonryTileItem) => {
  const mw = item.masonryWidth ?? item.width ?? 0;
  const mh = item.masonryHeight ?? item.height ?? 0;
  if (mw > 0 && mh > 0) return mh / mw;
  return 1;
};

const gridOf = (
  width: number,
  columns: number | 'auto',
  columnWidth: number,
  gap: number
) => {
  const fixed = Number(columns);
  const count =
    columns !== 'auto' && fixed > 0
      ? Math.max(1, Math.round(fixed))
      : Math.max(1, Math.floor((width + gap) / (Math.max(40, columnWidth) + gap)));
  return { count, size: Math.max(1, (width - gap * (count - 1)) / count) };
};

const layoutOf = <T extends MasonryTileItem>(
  list: readonly T[],
  width: number,
  columns: number | 'auto',
  columnWidth: number,
  gap: number
) => {
  const grid = gridOf(width, columns, columnWidth, gap);
  const heights = new Array<number>(grid.count).fill(0);
  const tiles = list.map((item) => {
    const span = Math.min(grid.count, Math.max(1, Math.round(item.span || 1)));
    let column = 0;
    let top = Infinity;
    for (let start = 0; start <= grid.count - span; start++) {
      let y = 0;
      for (let k = start; k < start + span; k++) y = Math.max(y, heights[k]);
      if (y < top - 0.5) {
        top = y;
        column = start;
      }
    }
    const w = grid.size * span + gap * (span - 1);
    const h = Math.max(
      1,
      Math.round(grid.size * aspectOf(item) * span + (span > 1 ? gap * (span - 1) : 0))
    );
    for (let k = column; k < column + span; k++) heights[k] = top + h + gap;
    return { item, id: item.id, x: Math.round(column * (grid.size + gap)), y: Math.round(top), w, h };
  });
  return { tiles, height: Math.max(0, Math.max(...heights) - gap) };
};

const MODAL_SB_INSET_Y = 8;
const MODAL_SB_MIN_THUMB = 36;
const MODAL_SB_IDLE_MS = 1000;

interface ScopedScrollbarProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  contentKey: string;
}

/**
 * Container-scoped auto-hiding scrollbar matching CustomScrollbar.tsx behavior.
 */
const ScopedScrollbar: React.FC<ScopedScrollbarProps> = ({ scrollRef, contentKey }) => {
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const thumbRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const idleTimerRef = useRef<number>(0);
  const dragRef = useRef<{
    startY: number;
    startThumbY: number;
  } | null>(null);
  const metricsRef = useRef({
    maxScroll: 0,
    trackH: 0,
    thumbH: MODAL_SB_MIN_THUMB,
  });

  const sync = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const clientH = el.clientHeight;
    const scrollH = el.scrollHeight;
    const maxScroll = Math.max(0, scrollH - clientH);
    const trackH = Math.max(0, clientH - MODAL_SB_INSET_Y * 2);

    const overflow = maxScroll > 2 && trackH > MODAL_SB_MIN_THUMB;
    setHasOverflow(overflow);

    if (!overflow) {
      metricsRef.current = { maxScroll: 0, trackH, thumbH: MODAL_SB_MIN_THUMB };
      return;
    }

    const rawThumbH = (clientH / scrollH) * trackH;
    const thumbH = Math.max(MODAL_SB_MIN_THUMB, Math.min(trackH, Math.round(rawThumbH)));
    metricsRef.current = { maxScroll, trackH, thumbH };

    const thumb = thumbRef.current;
    if (thumb && !dragRef.current) {
      const scrollableTrack = Math.max(0, trackH - thumbH);
      const y = maxScroll > 0 ? (el.scrollTop / maxScroll) * scrollableTrack : 0;
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
  }, [scrollRef]);

  const scheduleSync = useCallback(() => {
    if (typeof window === 'undefined' || rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      sync();
    });
  }, [sync]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    sync();

    const onScroll = () => {
      scheduleSync();
      setIsScrolling(true);
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, MODAL_SB_IDLE_MS);
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleSync())
        : null;
    ro?.observe(el);
    if (el.firstElementChild) ro?.observe(el.firstElementChild);

    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleSync);
      ro?.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      window.clearTimeout(idleTimerRef.current);
    };
  }, [scrollRef, sync, scheduleSync]);

  // Re-sync cleanly when stepping between projects
  useEffect(() => {
    setIsScrolling(false);
    if (typeof window === 'undefined') return undefined;
    const raf = window.requestAnimationFrame(() => {
      sync();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [contentKey, sync]);

  const finishDrag = useCallback(() => {
    const el = scrollRef.current;
    if (el) delete el.dataset.scrollbarDragging;
    dragRef.current = null;
    setIsDragging(false);
  }, [scrollRef]);

  useEffect(() => {
    if (!isDragging || typeof window === 'undefined') return undefined;

    const el = scrollRef.current;
    const prevSelect = document.documentElement.style.userSelect;
    document.documentElement.style.userSelect = 'none';
    if (el) el.dataset.scrollbarDragging = 'true';

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const targetEl = scrollRef.current;
      if (!drag || !targetEl) return;
      const { maxScroll, trackH, thumbH } = metricsRef.current;
      const scrollableTrack = Math.max(1, trackH - thumbH);
      const deltaY = e.clientY - drag.startY;
      const thumbY = Math.max(0, Math.min(scrollableTrack, drag.startThumbY + deltaY));
      const nextTop = maxScroll > 0 ? (thumbY / scrollableTrack) * maxScroll : 0;

      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(0, ${thumbY.toFixed(2)}px, 0)`;
      }
      targetEl.scrollTo({
        top: nextTop,
        left: targetEl.scrollLeft,
        behavior: 'instant' as ScrollBehavior,
      });
    };

    const stopDrag = () => {
      finishDrag();
      sync();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    return () => {
      document.documentElement.style.userSelect = prevSelect;
      if (el) delete el.dataset.scrollbarDragging;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [isDragging, finishDrag, scrollRef, sync]);

  const isVisible = hasOverflow && (isScrolling || isHovered || isDragging);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (e.button !== 0 || !hasOverflow || !el) return;
    e.stopPropagation();
    e.preventDefault();
    el.dataset.scrollbarDragging = 'true';
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture environments
    }
    const { maxScroll, trackH, thumbH } = metricsRef.current;
    const scrollableTrack = Math.max(0, trackH - thumbH);
    const startThumbY = maxScroll > 0 ? (el.scrollTop / maxScroll) * scrollableTrack : 0;
    dragRef.current = { startY: e.clientY, startThumbY };
    setIsDragging(true);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (e.button !== 0 || !hasOverflow || !el || e.target === thumbRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const { maxScroll, trackH, thumbH } = metricsRef.current;
    const scrollableTrack = Math.max(1, trackH - thumbH);
    const clickOffset = e.clientY - rect.top - MODAL_SB_INSET_Y - thumbH / 2;
    const ratio = Math.max(0, Math.min(1, clickOffset / scrollableTrack));
    const reduce =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    el.scrollTo({
      top: ratio * maxScroll,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      aria-hidden="true"
      data-modal-scrollbar="true"
      data-visible={isVisible ? '1' : '0'}
      data-hovered={isHovered ? '1' : '0'}
      data-scrolling={isScrolling ? '1' : '0'}
      data-dragging={isDragging ? '1' : '0'}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && hasOverflow) setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setIsHovered(false);
      }}
      onPointerDown={handleTrackPointerDown}
      className="masonry-lightbox__sb-hit absolute top-0 right-0 bottom-0 z-10 w-[16px] select-none"
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: hasOverflow ? undefined : 'none',
      }}
    >
      <div className="masonry-lightbox__sb-rail" />
      <div
        ref={thumbRef}
        data-modal-scrollbar-thumb="true"
        onPointerDown={handleThumbPointerDown}
        onLostPointerCapture={() => {
          finishDrag();
          sync();
        }}
        className="masonry-lightbox__sb-thumb"
      />
    </div>
  );
};

export function Masonry<T extends MasonryTileItem>({
  items,
  columns = 'auto',
  columnWidth = 240,
  gap = 16,
  radius = 14,
  animateFrom = 'bottom',
  stagger = 0.05,
  duration = 0.55,
  bounce = 0.14,
  blurToFocus = true,
  revealOnScroll = true,
  hoverEffect = 'zoom',
  focusOnHover = false,
  captions = 'hover',
  lightbox = true,
  draggable = false,
  disableMotion = false,
  openId: controlledOpenId,
  onOpenIdChange,
  onItemClick,
  renderLightboxDetails,
  className = '',
  ssrFallbackClassName = 'columns-2 md:columns-3 gap-3 md:gap-4 -mb-3 md:-mb-4',
  style,
}: MasonryProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const springs = useRef(new Map<string, SpringState>());
  const loaded = useRef(new Set<string>());
  const pending = useRef(new Set<string>());
  const engine = useRef({ raf: 0, last: 0, flush: 0 });
  const ghostsRef = useRef(new Map<string, HTMLDivElement>());
  const previousRef = useRef(new Map<string, { item: T; w: number; h: number }>());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeTokenRef = useRef(0);
  const lastOpenedRef = useRef<string | null>(null);

  const [width, setWidth] = useState(0);
  const [ghosts, setGhosts] = useState<
    Array<{ id: string; item: T; x: number; y: number; s: number; w: number; h: number }>
  >([]);
  const [internalOpenId, setInternalOpenId] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  const isControlledOpen = controlledOpenId !== undefined;
  const openId = isControlledOpen ? controlledOpenId : internalOpenId;
  const setOpenId = useCallback(
    (next: string | null) => {
      if (!isControlledOpen) setInternalOpenId(next);
      onOpenIdChange?.(next);
    },
    [isControlledOpen, onOpenIdChange]
  );

  const settingsRef = useRef({
    gap: Math.max(0, gap),
    animateFrom: ANIMATE_FROM.includes(animateFrom) ? animateFrom : 'bottom',
    stagger: Math.max(0, stagger),
    duration: Math.max(0.05, duration),
    bounce: clamp(bounce, 0, 0.9),
    blurToFocus,
    revealOnScroll,
    hoverEffect: HOVER_EFFECTS.includes(hoverEffect) ? hoverEffect : 'zoom',
    focusOnHover,
    lightbox,
    draggable,
    disableMotion,
    onItemClick,
  });
  settingsRef.current = {
    gap: Math.max(0, gap),
    animateFrom: ANIMATE_FROM.includes(animateFrom) ? animateFrom : 'bottom',
    stagger: Math.max(0, stagger),
    duration: Math.max(0.05, duration),
    bounce: clamp(bounce, 0, 0.9),
    blurToFocus,
    revealOnScroll,
    hoverEffect: HOVER_EFFECTS.includes(hoverEffect) ? hoverEffect : 'zoom',
    focusOnHover,
    lightbox,
    draggable,
    disableMotion,
    onItemClick,
  };

  const itemsKey = items.map((item) => item.id).join('\u0000');

  const layout = useMemo(
    () => (width > 0 ? layoutOf(items, width, columns, columnWidth, settingsRef.current.gap) : null),
    [items, width, columns, columnWidth, gap]
  );

  useIsoLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const updateWidth = (next: number) => {
      const rounded = Math.round(next);
      if (rounded > 0) setWidth(rounded);
    };
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(([entry]) => updateWidth(entry.contentRect.width))
        : null;
    observer?.observe(root);
    updateWidth(root.getBoundingClientRect().width);
    return () => observer?.disconnect();
  }, []);

  const reduced = () =>
    settingsRef.current.disableMotion ||
    (typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false));

  const paint = (id: string, spring: SpringState) => {
    const node = nodes.current.get(id);
    if (!node) return;
    node.style.transform = `translate3d(${spring.x}px, ${spring.y}px, 0) scale(${spring.s})`;
    if (spring.reveal < 1) {
      const eased = 1 - Math.pow(1 - Math.max(0, spring.reveal), 3);
      node.style.opacity = String(eased);
      node.style.filter = spring.blur ? `blur(${((1 - eased) * 10).toFixed(2)}px)` : '';
    } else if (node.style.opacity !== '') {
      node.style.opacity = '';
      node.style.filter = '';
    }
  };

  const frame = (now: number) => {
    const state = engine.current;
    state.raf = 0;
    const s = settingsRef.current;
    const elapsed = clamp((now - state.last) / 1000, 0, 1 / 20);
    state.last = now;
    const omega = (Math.PI * 2) / s.duration;
    const zeta = clamp(1 - s.bounce, 0.1, 1);
    const steps = Math.max(1, Math.ceil(elapsed / (1 / 240)));
    const dt = elapsed / steps;
    let active = false;

    springs.current.forEach((spring, id) => {
      if (!spring.shown) return;
      if (now < spring.start) {
        active = true;
        return;
      }
      for (let i = 0; i < steps; i++) {
        spring.vx += (-omega * omega * (spring.x - spring.tx) - 2 * zeta * omega * spring.vx) * dt;
        spring.vy += (-omega * omega * (spring.y - spring.ty) - 2 * zeta * omega * spring.vy) * dt;
        spring.vs += (-omega * omega * (spring.s - 1) - 2 * zeta * omega * spring.vs) * dt;
        spring.x += spring.vx * dt;
        spring.y += spring.vy * dt;
        spring.s += spring.vs * dt;
      }
      const resting =
        Math.abs(spring.x - spring.tx) < 0.05 &&
        Math.abs(spring.y - spring.ty) < 0.05 &&
        Math.abs(spring.s - 1) < 0.0005 &&
        Math.abs(spring.vx) + Math.abs(spring.vy) < 0.05 &&
        Math.abs(spring.vs) < 0.001;
      if (resting) {
        spring.x = spring.tx;
        spring.y = spring.ty;
        spring.s = 1;
        spring.vx = spring.vy = spring.vs = 0;
      } else {
        active = true;
      }
      if (spring.reveal < 1) {
        spring.reveal = clamp((now - spring.start) / (s.duration * 1000), 0, 1);
        if (spring.reveal < 1) active = true;
      }
      paint(id, spring);
    });
    if (active) state.raf = window.requestAnimationFrame(frame);
  };

  const kick = () => {
    const state = engine.current;
    if (state.raf || typeof window === 'undefined') return;
    state.last = performance.now();
    state.raf = window.requestAnimationFrame(frame);
  };

  const visibleCenter = () => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return 0;
    const rect = root.getBoundingClientRect();
    const top = Math.max(0, -rect.top);
    const bottom = Math.min(rect.height, window.innerHeight - rect.top);
    return bottom > top ? (top + bottom) / 2 : rect.height / 2;
  };

  const flushReveals = () => {
    engine.current.flush = 0;
    const s = settingsRef.current;
    const batch: Array<{ id: string; spring: SpringState }> = [];
    pending.current.forEach((id) => {
      const spring = springs.current.get(id);
      if (spring && !spring.shown) batch.push({ id, spring });
    });
    pending.current.clear();
    if (!batch.length) return;
    batch.sort((a, b) => a.spring.ty - b.spring.ty || a.spring.tx - b.spring.tx);
    const now = performance.now();
    const still = reduced() || s.animateFrom === 'none';
    const rootWidth = rootRef.current?.clientWidth ?? 0;
    const centerY = visibleCenter();
    batch.forEach(({ id, spring }, rank) => {
      spring.shown = true;
      spring.blur = s.blurToFocus && !still;
      if (still) {
        spring.x = spring.tx;
        spring.y = spring.ty;
        spring.s = 1;
        spring.reveal = 1;
        spring.start = now;
        paint(id, spring);
        return;
      }
      const direction =
        s.animateFrom === 'random'
          ? DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
          : s.animateFrom;
      const distance = 48 + Math.min(spring.h, 240) * 0.28;
      spring.x = spring.tx;
      spring.y = spring.ty;
      spring.s = 0.96;
      if (direction === 'center') {
        spring.x = rootWidth / 2 - spring.w / 2;
        spring.y = centerY - spring.h / 2;
        spring.s = 0.55;
      } else if (direction === 'bottom') spring.y += distance;
      else if (direction === 'top') spring.y -= distance;
      else if (direction === 'left') spring.x -= distance;
      else if (direction === 'right') spring.x += distance;
      spring.vx = spring.vy = spring.vs = 0;
      spring.reveal = 0;
      spring.start = now + rank * s.stagger * 1000;
      paint(id, spring);
    });
    kick();
  };

  const requestReveal = (id: string) => {
    const spring = springs.current.get(id);
    if (!spring || spring.shown) return;
    pending.current.add(id);
    if (!engine.current.flush && typeof window !== 'undefined') {
      engine.current.flush = window.requestAnimationFrame(flushReveals);
    }
  };
  const revealRef = useRef(requestReveal);
  revealRef.current = requestReveal;

  const markLoaded = (id: string) => {
    loaded.current.add(id);
    const node = nodes.current.get(id);
    node?.querySelector('img')?.setAttribute('data-loaded', '');
  };

  // Handle filtered-out leaving ghosts
  useIsoLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const previous = previousRef.current;
    const live = new Set(items.map((item) => item.id));
    const still = reduced() || settingsRef.current.animateFrom === 'none';
    const leaving: Array<{
      id: string;
      item: T;
      x: number;
      y: number;
      s: number;
      w: number;
      h: number;
    }> = [];
    previous.forEach((entry, id) => {
      if (live.has(id)) return;
      const spring = springs.current.get(id);
      previous.delete(id);
      springs.current.delete(id);
      if (!spring?.shown || still) return;
      leaving.push({
        id,
        item: entry.item,
        x: spring.x,
        y: spring.y,
        s: spring.s,
        w: entry.w,
        h: entry.h,
      });
    });
    if (leaving.length) {
      setGhosts((current) => [...current.filter((g) => !live.has(g.id)), ...leaving]);
    }
  }, [itemsKey]);

  // Synchronize tile targets and heights
  useIsoLayoutEffect(() => {
    if (!layout || typeof window === 'undefined') return;
    const root = rootRef.current;
    const instant = reduced() || settingsRef.current.animateFrom === 'none';
    layout.tiles.forEach((tile) => {
      const node = nodes.current.get(tile.id);
      let spring = springs.current.get(tile.id);
      if (!spring) {
        spring = {
          x: tile.x,
          y: tile.y,
          s: 1,
          vx: 0,
          vy: 0,
          vs: 0,
          tx: tile.x,
          ty: tile.y,
          w: tile.w,
          h: tile.h,
          shown: false,
          blur: false,
          reveal: instant ? 1 : 0,
          start: 0,
        };
        springs.current.set(tile.id, spring);
        if (node) {
          node.style.opacity = instant ? '' : '0';
          node.style.transform = `translate3d(${tile.x}px, ${tile.y}px, 0)`;
        }
      } else if (spring.shown && Math.abs(spring.w - tile.w) > 0.5 && !instant) {
        spring.s *= spring.w / tile.w;
      }
      spring.tx = tile.x;
      spring.ty = tile.y;
      spring.w = tile.w;
      spring.h = tile.h;
      if (!spring.shown) {
        spring.x = tile.x;
        spring.y = tile.y;
        if (node) node.style.transform = `translate3d(${tile.x}px, ${tile.y}px, 0)`;
      } else if (instant) {
        spring.x = tile.x;
        spring.y = tile.y;
        spring.s = 1;
        paint(tile.id, spring);
      }
      previousRef.current.set(tile.id, { item: tile.item, w: tile.w, h: tile.h });
    });
    if (root) root.style.height = `${layout.height}px`;
    kick();
  });

  // Trigger reveals on scroll or immediately
  useEffect(() => {
    if (!layout || typeof window === 'undefined') return undefined;
    const ids = layout.tiles.map((t) => t.id);
    const reveal = revealRef.current;
    if (
      !settingsRef.current.revealOnScroll ||
      settingsRef.current.animateFrom === 'none' ||
      reduced() ||
      typeof IntersectionObserver === 'undefined'
    ) {
      ids.forEach(reveal);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-id');
          if (id) reveal(id);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px 240px 0px' }
    );
    ids.forEach((id) => {
      const node = nodes.current.get(id);
      if (node && !springs.current.get(id)?.shown) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [layout, revealOnScroll]);

  // Animate removed ghosts cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    ghosts.forEach((ghost) => {
      const node = ghostsRef.current.get(ghost.id);
      if (!node || node.getAttribute('data-leaving')) return;
      node.setAttribute('data-leaving', '');
      if (typeof node.animate !== 'function') {
        setGhosts((current) => current.filter((entry) => entry.id !== ghost.id));
        return;
      }
      const from = `translate3d(${ghost.x}px, ${ghost.y}px, 0) scale(${ghost.s})`;
      const to = `translate3d(${ghost.x + ghost.w * 0.04}px, ${ghost.y + ghost.h * 0.04}px, 0) scale(${ghost.s * 0.92})`;
      const animation = node.animate(
        [
          { transform: from, opacity: 1 },
          { transform: to, opacity: 0 },
        ],
        {
          duration: reduced() ? 1 : 280,
          easing: 'cubic-bezier(0.4, 0, 1, 1)',
          fill: 'forwards',
        }
      );
      animation.finished
        .then(() => setGhosts((current) => current.filter((entry) => entry.id !== ghost.id)))
        .catch(() => {});
    });
  }, [ghosts]);

  useEffect(() => {
    const state = engine.current;
    return () => {
      if (typeof window !== 'undefined') {
        window.cancelAnimationFrame(state.raf);
        window.cancelAnimationFrame(state.flush);
      }
    };
  }, []);

  const setDimmed = (activeId: string | null) => {
    nodes.current.forEach((node, id) => {
      if (activeId && id !== activeId) node.setAttribute('data-dimmed', '');
      else node.removeAttribute('data-dimmed');
    });
  };

  const onEnter = (id: string) => {
    if (settingsRef.current.focusOnHover) setDimmed(id);
  };

  const onLeave = (event: React.PointerEvent<HTMLElement>) => {
    if (settingsRef.current.focusOnHover) setDimmed(null);
    event.currentTarget.style.removeProperty('--masonry-tilt-x');
    event.currentTarget.style.removeProperty('--masonry-tilt-y');
  };

  const onTilt = (event: React.PointerEvent<HTMLElement>) => {
    if (settingsRef.current.hoverEffect !== 'tilt' || event.pointerType === 'touch') return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--masonry-tilt-x', `${(-py * 10).toFixed(2)}deg`);
    card.style.setProperty('--masonry-tilt-y', `${(px * 10).toFixed(2)}deg`);
  };

  const onCardClick = (event: React.MouseEvent<HTMLElement>, item: T, index: number) => {
    settingsRef.current.onItemClick?.(item, index, event);
    if (event.defaultPrevented || !settingsRef.current.lightbox) return;
    event.preventDefault();
    closeTokenRef.current += 1;
    setClosing(false);
    setOpenId(item.id);
  };

  const openIndex = openId ? items.findIndex((item) => item.id === openId) : -1;
  const openItem = openIndex >= 0 ? items[openIndex] : null;

  useEffect(() => {
    if (openId && openIndex < 0) {
      setOpenId(null);
      setClosing(false);
    }
  }, [openId, openIndex, setOpenId]);

  const closeBox = () => {
    if (!openId || closing) return;
    closeTokenRef.current += 1;
    const token = closeTokenRef.current;
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    setClosing(true);

    if (!dialog || reduced() || typeof dialog.animate !== 'function') {
      setOpenId(null);
      setClosing(false);
      return;
    }

    backdrop?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 200,
      easing: 'ease',
      fill: 'forwards',
    });
    const animation = dialog.animate(
      [
        { opacity: 1, transform: 'scale(1) translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'scale(0.96) translate3d(0, 8px, 0)' },
      ],
      { duration: 200, easing: EASE, fill: 'forwards' }
    );
    animation.finished
      .then(() => {
        if (token !== closeTokenRef.current) return;
        setOpenId(null);
        setClosing(false);
      })
      .catch(() => {
        if (token !== closeTokenRef.current) return;
        setOpenId(null);
        setClosing(false);
      });
  };

  const stepBox = (direction: -1 | 1) => {
    if (!openItem || closing || items.length < 2) return;
    const next = items[(openIndex + direction + items.length) % items.length];
    setOpenId(next.id);
  };

  // Smooth modal entrance & scrollTop reset on slide switch
  const modalOpenedRef = useRef(false);
  useIsoLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    if (!openItem) {
      modalOpenedRef.current = false;
      return;
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    if (modalOpenedRef.current) return;
    modalOpenedRef.current = true;
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    if (!dialog || reduced() || typeof dialog.animate !== 'function') return;

    backdrop?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease' });
    dialog.animate(
      [
        { opacity: 0, transform: 'scale(0.96) translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'scale(1) translate3d(0, 0, 0)' },
      ],
      { duration: 260, easing: EASE }
    );
  }, [openItem?.id]);

  // Body scroll lock & focus management (restores desktop or mobile trigger)
  if (openId) lastOpenedRef.current = openId;
  const isOpen = Boolean(openItem);
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-box-close]')?.focus({ preventScroll: true });
    const map = nodes.current;
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      const lastId = lastOpenedRef.current;
      if (!lastId) return;
      const desktopBtn = map.get(lastId)?.querySelector<HTMLElement>('[data-card]');
      if (desktopBtn && desktopBtn.getClientRects().length > 0) {
        desktopBtn.focus({ preventScroll: true });
        return;
      }
      const mobileBtn = document.querySelector<HTMLElement>(
        `[data-portfolio-trigger="${lastId}"]`
      );
      if (mobileBtn && mobileBtn.getClientRects().length > 0) {
        mobileBtn.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeBox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepBox(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBox(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const captionMode = CAPTION_MODES.includes(captions) ? captions : 'hover';
  const mode = HOVER_EFFECTS.includes(hoverEffect) ? hoverEffect : 'zoom';

  const renderTileCard = (item: T, index: number) => {
    const id = item.id;
    const hasCaption = captionMode !== 'none' && Boolean(item.title || item.metaLine);
    const ariaLabel = hasCaption ? undefined : item.title || item.alt || 'View project';

    return (
      <button
        type="button"
        className="masonry__card"
        data-card=""
        aria-label={ariaLabel}
        onClick={(event) => onCardClick(event, item, index)}
        onPointerEnter={() => onEnter(id)}
        onPointerLeave={onLeave}
        onPointerMove={onTilt}
      >
        <span className="masonry__media" data-media="">
          <img
            className="masonry__image"
            src={item.image}
            width={item.width ?? item.masonryWidth}
            height={item.height ?? item.masonryHeight}
            alt={item.alt ?? item.title ?? ''}
            loading="lazy"
            decoding="async"
            draggable={false}
            data-loaded={loaded.current.has(id) ? '' : undefined}
            ref={(img) => {
              if (img?.complete && img.naturalWidth && !loaded.current.has(id)) {
                markLoaded(id);
              }
            }}
            onLoad={() => markLoaded(id)}
            onError={() => markLoaded(id)}
          />
          {hasCaption && (
            <span className="masonry__caption" data-mode={captionMode}>
              <span className="masonry__caption-copy">
                {item.title && <h2 className="masonry__title">{item.title}</h2>}
                {item.metaLine && <span className="masonry__text">{item.metaLine}</span>}
              </span>
              <span className="masonry__arrow" aria-hidden="true">
                <ArrowUpRightIcon className="w-4 h-4" />
              </span>
            </span>
          )}
        </span>
      </button>
    );
  };

  const modalPortal =
    openItem &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className="masonry-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={openItem.title || openItem.alt || 'Project details'}
      >
        <div
          ref={backdropRef}
          className="masonry-lightbox__backdrop"
          onClick={closeBox}
          aria-hidden="true"
        />
        <div
          ref={dialogRef}
          className="masonry-lightbox__dialog w-full max-w-3xl max-h-[90svh] rounded-2xl overflow-hidden flex flex-col bg-white border border-[#E5E0D8] text-[#1C1917] dark:bg-[#161B22] dark:border-[#262C36] dark:text-[#F5F5F4]"
        >
          {/* Top Media Section */}
          <div className="relative shrink-0 bg-black/40">
            <img
              src={openItem.image}
              width={openItem.width ?? openItem.masonryWidth}
              height={openItem.height ?? openItem.masonryHeight}
              alt={openItem.alt ?? openItem.title ?? ''}
              draggable={false}
              decoding="async"
              className="block w-full max-h-[46svh] sm:max-h-[54svh] object-cover select-none"
            />

            <button
              type="button"
              data-box-close=""
              className="masonry-lightbox__control absolute top-3 right-3"
              aria-label="Close project details"
              onClick={closeBox}
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  className="masonry-lightbox__control absolute top-1/2 -translate-y-1/2 left-3"
                  aria-label="Previous project"
                  onClick={() => stepBox(-1)}
                >
                  <ChevronLeftIcon className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  className="masonry-lightbox__control absolute top-1/2 -translate-y-1/2 right-3"
                  aria-label="Next project"
                  onClick={() => stepBox(1)}
                >
                  <ChevronRightIcon className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Independently Scrollable Details + Auto-Hiding Brand Scrollbar */}
          <div className="relative flex-1 min-h-0 flex flex-col">
            <div
              ref={scrollRef}
              className="masonry-lightbox__details flex-1 min-h-0 overflow-y-auto overscroll-y-contain p-5 sm:p-6"
            >
              {renderLightboxDetails ? (
                renderLightboxDetails(openItem, {
                  index: openIndex,
                  total: items.length,
                })
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    {openItem.metaLine && (
                      <p
                        className="text-xs sm:text-sm font-semibold"
                        style={{ color: 'var(--brand-accent-ink)' }}
                      >
                        {openItem.metaLine}
                      </p>
                    )}
                    <span className="text-xs font-medium tabular-nums text-[#78716C] dark:text-[#9CA3AF] shrink-0">
                      {openIndex + 1} / {items.length}
                    </span>
                  </div>
                  {openItem.title && (
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1917] dark:text-[#F5F5F4] leading-snug">
                      {openItem.title}
                    </h2>
                  )}
                  {openItem.description && (
                    <p className="mt-2.5 text-sm sm:text-[15px] text-[#57534E] dark:text-[#B8BDC7] leading-relaxed">
                      {openItem.description}
                    </p>
                  )}
                </div>
              )}
            </div>
            <ScopedScrollbar scrollRef={scrollRef} contentKey={openItem.id} />
          </div>
        </div>
      </div>,
      document.body
    );

  // SSR / initial pre-measurement CSS Columns fallback
  if (!layout) {
    return (
      <>
        <div
          ref={rootRef}
          className={[ssrFallbackClassName, className].filter(Boolean).join(' ')}
          style={{ '--masonry-radius': `${Math.max(0, radius)}px`, ...style } as React.CSSProperties}
          data-hover={mode}
          data-instant={disableMotion ? '' : undefined}
          role="list"
        >
          {items.map((item, index) => (
            <div
              key={item.id}
              role="listitem"
              data-id={item.id}
              className="mb-4 break-inside-avoid"
              style={{
                aspectRatio: `${item.masonryWidth ?? item.width ?? 4} / ${item.masonryHeight ?? item.height ?? 3}`,
              }}
            >
              {renderTileCard(item, index)}
            </div>
          ))}
        </div>
        {modalPortal}
      </>
    );
  }

  return (
    <>
      <div
        ref={rootRef}
        className={['masonry', className].filter(Boolean).join(' ')}
        style={{ '--masonry-radius': `${Math.max(0, radius)}px`, ...style } as React.CSSProperties}
        data-hover={mode}
        data-instant={disableMotion ? '' : undefined}
        role="list"
      >
        {layout.tiles.map((tile, index) => (
          <div
            key={tile.id}
            ref={(node) => {
              if (node) nodes.current.set(tile.id, node);
              else nodes.current.delete(tile.id);
            }}
            className="masonry__item"
            style={{ width: tile.w, height: tile.h }}
            data-id={tile.id}
            role="listitem"
          >
            {renderTileCard(tile.item, index)}
          </div>
        ))}
        {ghosts.map((ghost) => (
          <div
            key={`ghost-${ghost.id}`}
            ref={(node) => {
              if (node) ghostsRef.current.set(ghost.id, node);
              else ghostsRef.current.delete(ghost.id);
            }}
            className="masonry__ghost"
            style={{
              width: ghost.w,
              height: ghost.h,
              transform: `translate3d(${ghost.x}px, ${ghost.y}px, 0) scale(${ghost.s})`,
            }}
            aria-hidden="true"
          >
            <div className="masonry__ghost-card">
              <img className="masonry__ghost-img" src={ghost.item.image} alt="" draggable={false} />
            </div>
          </div>
        ))}
      </div>
      {modalPortal}
    </>
  );
}

export default Masonry;
