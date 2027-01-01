'use client';

import * as React from 'react';
import './focus-pull-carousel.css';

/*
 * Focus Pull Carousel — a seamless infinite horizontal image strip that racks focus
 * like a camera lens. Renders 3 copies of slides when n >= 2 and silently normalizes
 * scrollLeft back into the middle set so swiping, dragging, and stepping loop forever.
 */

export type Slide = {
  image: string;
  title?: string;
  caption?: string;
  alt?: string;
  width?: number;
  height?: number;
};

export type FocusPullCarouselProps = {
  slides: Slide[];
  /** Any CSS length. */
  height?: number | string;
  /** Width of one picture, any CSS length. */
  cardWidth?: string;
  /** CSS aspect-ratio of a picture. */
  aspect?: string;
  /** Blur in px at one card away from the centre. 0 turns the focus pull off. */
  blur?: number;
  /** ms per slide; 0 turns autoplay off. It waits while someone is interacting. */
  autoplay?: number;
  /** Page colours: background and ink. */
  background?: string;
  ink?: string;
  onChange?: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
};

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

/** How out of focus a card is, from its offset to the centre in card widths. */
export function focusOf(d: number, blur: number) {
  const a = Math.min(Math.abs(d), 1);
  return {
    scale: 1 - 0.14 * a,
    blur: Math.min(Math.abs(d), 2) * blur,
    opacity: 1 - 0.5 * a,
    saturate: 1 - 0.45 * a,
  };
}

/** Index of the centre nearest to c. */
export function nearestIndex(centers: number[], c: number): number {
  let best = 0;
  for (let i = 1; i < centers.length; i++) {
    if (Math.abs(centers[i] - c) < Math.abs(centers[best] - c)) best = i;
  }
  return best;
}

export function wrap(i: number, n: number): number {
  return n ? ((i % n) + n) % n : 0;
}

export function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

export default function FocusPullCarousel({
  slides,
  height = 'clamp(420px, 60svh, 580px)',
  cardWidth = 'min(max(68vw, 270px), 680px)',
  aspect = '4 / 3',
  blur = 6,
  autoplay = 5000,
  background = '#0E1116',
  ink = '#F5F5F4',
  onChange,
  className,
  style,
  ariaLabel = 'Recent backyard builds carousel',
}: FocusPullCarouselProps) {
  const n = slides.length;
  const loop = n >= 2;
  const renderedSlides = React.useMemo(
    () => (loop ? [...slides, ...slides, ...slides] : slides),
    [loop, slides]
  );

  const [active, setActive] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const rawActiveRef = React.useRef(loop ? n : 0);
  const activeRef = React.useRef(0);
  const targetRawRef = React.useRef<number | null>(null);
  const setWidthRef = React.useRef(0);
  const settleTimerRef = React.useRef(0);
  const lastTouch = React.useRef(0);
  const blurRef = React.useRef(blur);
  blurRef.current = blur;
  const [dragging, setDragging] = React.useState(false);
  const justDragged = React.useRef(false);
  const drag = React.useRef<null | { x: number; left: number; moved: boolean }>(null);

  const measureCycle = React.useCallback(() => {
    const track = trackRef.current;
    if (!track || !loop) return 0;
    const cards = track.children as HTMLCollectionOf<HTMLElement>;
    if (cards.length < 2 * n) return 0;
    const cycleW = cards[n].offsetLeft - cards[0].offsetLeft;
    setWidthRef.current = cycleW;
    return cycleW;
  }, [loop, n]);

  // Rack focus on every scroll frame.
  const paint = React.useCallback(() => {
    if (typeof window === 'undefined') return;
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    if (!cards.length) return;
    if (loop && !setWidthRef.current) measureCycle();
    const mid = track.scrollLeft + track.clientWidth / 2;
    const centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    const w = cards[0].offsetWidth || 1;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    cards.forEach((c, i) => {
      const f = focusOf((centers[i] - mid) / w, reduce ? 0 : blurRef.current);
      c.style.transform = 'scale(' + f.scale.toFixed(4) + ')';
      c.style.filter =
        f.blur > 0.05
          ? 'blur(' + f.blur.toFixed(2) + 'px) saturate(' + f.saturate.toFixed(3) + ')'
          : 'none';
      c.style.opacity = f.opacity.toFixed(3);
    });
    const rawNear = nearestIndex(centers, mid);
    rawActiveRef.current = rawNear;
    const logical = loop ? wrap(rawNear, n) : rawNear;
    const denom = Math.max(1, n - 1);
    barRef.current?.style.setProperty('--fp-p', (logical / denom).toFixed(4));
    if (logical !== activeRef.current) {
      activeRef.current = logical;
      setActive(logical);
    }
  }, [loop, measureCycle, n]);

  // Seamlessly shift scrollLeft into the middle set [n .. 2n - 1] with zero visual flicker.
  const normalizeMiddle = React.useCallback(() => {
    if (typeof window === 'undefined' || !loop || drag.current) return;
    const track = trackRef.current;
    if (!track) return;
    const cycleW = setWidthRef.current || measureCycle();
    if (cycleW <= 0) return;

    const raw = rawActiveRef.current;
    let delta = 0;
    let shiftIdx = 0;
    if (raw < n) {
      delta = cycleW;
      shiftIdx = n;
    } else if (raw >= 2 * n) {
      delta = -cycleW;
      shiftIdx = -n;
    }
    if (delta === 0) {
      targetRawRef.current = null;
      return;
    }

    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    track.scrollLeft += delta;
    rawActiveRef.current += shiftIdx;
    targetRawRef.current = null;
    paint();
    void track.offsetWidth;
    track.style.scrollSnapType = prevSnap;
    track.style.scrollBehavior = prevBehavior;
  }, [loop, measureCycle, n, paint]);

  const scrollToRawIndex = React.useCallback((rawIdx: number, smooth = true) => {
    if (typeof window === 'undefined') return;
    const track = trackRef.current;
    const card = track?.children[rawIdx] as HTMLElement | undefined;
    if (!track || !card) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    track.scrollTo({
      left: card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2,
      behavior: smooth && !reduce ? 'smooth' : 'auto',
    });
  }, []);

  // Center silently on logical slide 0 inside the middle copy (raw index n) on mount
  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const track = trackRef.current;
    if (!track || !track.children.length) return undefined;
    if (loop) {
      measureCycle();
      const startIdx = n;
      const card = track.children[startIdx] as HTMLElement | undefined;
      if (card) {
        const prevSnap = track.style.scrollSnapType;
        const prevBehavior = track.style.scrollBehavior;
        track.style.scrollSnapType = 'none';
        track.style.scrollBehavior = 'auto';
        track.scrollLeft = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
        rawActiveRef.current = startIdx;
        paint();
        void track.offsetWidth;
        track.style.scrollSnapType = prevSnap;
        track.style.scrollBehavior = prevBehavior;
      }
    } else {
      paint();
    }
    return undefined;
  }, [loop, measureCycle, n, paint]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const track = trackRef.current;
    if (!track) return undefined;
    let raf = 0;
    const onScroll = () => {
      window.clearTimeout(settleTimerRef.current);
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          paint();
        });
      }
      settleTimerRef.current = window.setTimeout(() => {
        normalizeMiddle();
      }, 140);
    };
    const onResize = () => {
      measureCycle();
      paint();
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(track);
    paint();
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimerRef.current);
      track.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  }, [measureCycle, normalizeMiddle, paint, n]);

  React.useEffect(() => {
    onChange?.(active);
  }, [active, onChange]);

  const step = React.useCallback(
    (dir: number) => {
      lastTouch.current = typeof performance !== 'undefined' ? performance.now() : 0;
      if (!loop) {
        scrollToRawIndex(wrap(activeRef.current + dir, n));
        return;
      }

      const track = trackRef.current;
      const cycleW = setWidthRef.current || measureCycle();
      let base = targetRawRef.current ?? rawActiveRef.current;
      let nextRaw = base + dir;

      // If rapid clicking nears the outer edges of the 3-copy track, re-center before scrolling
      if (track && cycleW > 0 && (nextRaw < 1 || nextRaw >= 3 * n - 1)) {
        const shiftIdx = nextRaw < 1 ? n : -n;
        const delta = nextRaw < 1 ? cycleW : -cycleW;
        const prevSnap = track.style.scrollSnapType;
        const prevBehavior = track.style.scrollBehavior;
        track.style.scrollSnapType = 'none';
        track.style.scrollBehavior = 'auto';
        track.scrollLeft += delta;
        rawActiveRef.current += shiftIdx;
        base += shiftIdx;
        nextRaw = base + dir;
        paint();
        void track.offsetWidth;
        track.style.scrollSnapType = prevSnap;
        track.style.scrollBehavior = prevBehavior;
      }

      targetRawRef.current = nextRaw;
      scrollToRawIndex(nextRaw, true);
    },
    [loop, measureCycle, n, paint, scrollToRawIndex]
  );

  // Autoplay: waits for a quiet moment, and only while on screen.
  React.useEffect(() => {
    if (typeof window === 'undefined' || !autoplay || n < 2) return undefined;
    const root = rootRef.current;
    let seen = true;
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
          })
        : null;
    if (root && io) io.observe(root);
    const t = window.setInterval(() => {
      if (!seen || document.hidden || performance.now() - lastTouch.current < autoplay) return;
      step(1);
    }, autoplay);
    return () => {
      window.clearInterval(t);
      io?.disconnect();
    };
  }, [autoplay, n, step]);

  // Mouse drag; touch and trackpads scroll natively.
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    lastTouch.current = typeof performance !== 'undefined' ? performance.now() : 0;
    targetRawRef.current = null;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !trackRef.current) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      setDragging(true);
      try {
        trackRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore unsupported pointer capture
      }
    }
    if (d.moved) {
      const track = trackRef.current;
      let nextLeft = d.left - dx;
      const cycleW = setWidthRef.current || measureCycle();
      if (loop && cycleW > 0) {
        if (nextLeft < cycleW * 0.45) {
          d.left += cycleW;
          nextLeft += cycleW;
        } else if (nextLeft > cycleW * 1.55) {
          d.left -= cycleW;
          nextLeft -= cycleW;
        }
      }
      track.scrollLeft = nextLeft;
    }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    lastTouch.current = typeof performance !== 'undefined' ? performance.now() : 0;
    if (d?.moved) {
      justDragged.current = true;
      window.setTimeout(() => {
        justDragged.current = false;
      }, 0);
      setDragging(false);
      scrollToRawIndex(rawActiveRef.current, true);
    }
  };
  const onClickCard = (rawIdx: number) => (e: React.MouseEvent) => {
    if (justDragged.current) {
      e.preventDefault();
      return;
    }
    lastTouch.current = typeof performance !== 'undefined' ? performance.now() : 0;
    targetRawRef.current = rawIdx;
    scrollToRawIndex(rawIdx, true);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  if (!n) return null;

  const s = slides[active] || slides[0];

  const rootStyle = {
    height,
    '--fp-h': typeof height === 'number' ? height + 'px' : height,
    '--fp-w': cardWidth,
    '--fp-aspect': aspect,
    '--fp-bg': background,
    '--fp-ink': ink,
    '--fp-muted': 'color-mix(in srgb, var(--fp-ink) 62%, transparent)',
    '--fp-line': 'color-mix(in srgb, var(--fp-ink) 18%, transparent)',
    '--fp-radius': '14px',
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className={['fp-root', className].filter(Boolean).join(' ')}
      style={rootStyle}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKey}
    >
      <div
        ref={trackRef}
        className="fp-track"
        data-drag={dragging ? '1' : '0'}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={() => {
          targetRawRef.current = null;
          lastTouch.current = typeof performance !== 'undefined' ? performance.now() : 0;
        }}
      >
        {renderedSlides.map((sl, rawIdx) => {
          const logicalIdx = loop ? wrap(rawIdx, n) : rawIdx;
          const isMiddleCopy = loop ? rawIdx >= n && rawIdx < 2 * n : true;
          return (
            <button
              key={`${sl.image}-${rawIdx}`}
              type="button"
              className="fp-card"
              tabIndex={-1}
              aria-hidden={!isMiddleCopy || undefined}
              aria-label={'Show ' + (sl.title || 'slide ' + (logicalIdx + 1))}
              aria-current={logicalIdx === active && isMiddleCopy ? 'true' : undefined}
              onClick={onClickCard(rawIdx)}
            >
              <img
                src={sl.image}
                alt={isMiddleCopy ? sl.alt || sl.title || '' : ''}
                width={sl.width}
                height={sl.height}
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </button>
          );
        })}
      </div>
      <div className="fp-meta">
        <div className="fp-cap" key={active} aria-hidden="true">
          {s.title ? <span className="fp-title">{s.title}</span> : null}
          {s.caption ? <span className="fp-sub">{s.caption}</span> : null}
        </div>
        <div className="fp-count" aria-hidden="true">
          <b>{pad2(active + 1)}</b> / {pad2(n)}
        </div>
        <div className="fp-nav">
          <button
            type="button"
            className="fp-btn"
            aria-label="Previous project"
            onClick={() => step(-1)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 3 5 8l5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="fp-btn"
            aria-label="Next project"
            onClick={() => step(1)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="m6 3 5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
      <div ref={barRef} className="fp-bar" aria-hidden="true">
        <i />
      </div>
      <div className="fp-sr" aria-live="polite">
        {'Slide ' + (active + 1) + ' of ' + n + (s.title ? ': ' + s.title : '')}
      </div>
    </div>
  );
}
