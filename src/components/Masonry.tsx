import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './Masonry.css';

export interface MasonryTileItem {
  id: string;
  image: string;
  masonryWidth?: number;
  masonryHeight?: number;
  width?: number;
  height?: number;
  span?: number;
}

export interface MasonryProps<T extends MasonryTileItem> {
  items: readonly T[];
  renderItem: (item: T, size: { width: number; height: number }) => React.ReactNode;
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

const tileHeightFor = (colW: number, aspect: number) => {
  if (colW < 240) {
    // Keep 2-column mobile tiles gently staggered while spacious enough for 3D flip back-faces
    return Math.round(Math.max(185, colW * (0.85 + (aspect - 0.75) * 0.8)));
  }
  return Math.max(1, Math.round(colW * aspect));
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
    const h = tileHeightFor(grid.size, aspectOf(item)) * span + (span > 1 ? gap * (span - 1) : 0);
    for (let k = column; k < column + span; k++) heights[k] = top + h + gap;
    return { item, id: item.id, x: Math.round(column * (grid.size + gap)), y: Math.round(top), w, h };
  });
  return { tiles, height: Math.max(0, Math.max(...heights) - gap) };
};

export function Masonry<T extends MasonryTileItem>({
  items,
  renderItem,
  columns = 'auto',
  columnWidth = 240,
  gap = 16,
  radius = 16,
  animateFrom = 'bottom',
  stagger = 0.05,
  duration = 0.55,
  bounce = 0.14,
  blurToFocus = true,
  revealOnScroll = true,
  className = '',
  ssrFallbackClassName = 'grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5',
  style,
}: MasonryProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const springs = useRef(new Map<string, SpringState>());
  const pending = useRef(new Set<string>());
  const engine = useRef({ raf: 0, last: 0, flush: 0 });
  const ghostsRef = useRef(new Map<string, HTMLDivElement>());
  const previousRef = useRef(new Map<string, { item: T; w: number; h: number }>());

  const [width, setWidth] = useState(0);
  const [ghosts, setGhosts] = useState<
    Array<{ id: string; item: T; x: number; y: number; s: number; w: number; h: number }>
  >([]);

  const settingsRef = useRef({
    gap: Math.max(0, gap),
    animateFrom: ANIMATE_FROM.includes(animateFrom) ? animateFrom : 'bottom',
    stagger: Math.max(0, stagger),
    duration: Math.max(0.05, duration),
    bounce: clamp(bounce, 0, 0.9),
    blurToFocus,
    revealOnScroll,
  });
  settingsRef.current = {
    gap: Math.max(0, gap),
    animateFrom: ANIMATE_FROM.includes(animateFrom) ? animateFrom : 'bottom',
    stagger: Math.max(0, stagger),
    duration: Math.max(0.05, duration),
    bounce: clamp(bounce, 0, 0.9),
    blurToFocus,
    revealOnScroll,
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
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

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
      { rootMargin: '0px 0px -4% 0px' }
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

  // SSR / initial pre-measurement CSS Grid fallback
  if (!layout) {
    return (
      <div
        ref={rootRef}
        className={[ssrFallbackClassName, className].filter(Boolean).join(' ')}
        style={{ '--masonry-radius': `${Math.max(0, radius)}px`, ...style } as React.CSSProperties}
        role="list"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="listitem"
            data-id={item.id}
            style={{
              aspectRatio: `${item.masonryWidth ?? item.width ?? 4} / ${item.masonryHeight ?? item.height ?? 3}`,
            }}
          >
            {renderItem(item, { width: 320, height: 240 })}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={['masonry', className].filter(Boolean).join(' ')}
      style={{ '--masonry-radius': `${Math.max(0, radius)}px`, ...style } as React.CSSProperties}
      role="list"
    >
      {layout.tiles.map((tile) => (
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
          {renderItem(tile.item, { width: tile.w, height: tile.h })}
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
  );
}

export default Masonry;
