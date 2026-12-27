import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useBrand } from '../lib/brandConfig';

const TRACK_INSET_Y = 8;
const MIN_THUMB_H = 40;
const SCROLL_IDLE_MS = 1000;

/**
 * Lightweight, SSR-safe, auto-hiding custom scrollbar overlay.
 * - Uses passive scroll listeners + requestAnimationFrame GPU translate3d transforms.
 * - Pulls thumb color dynamically from --brand-primary / --brand-primary-rgb.
 * - Stays hidden when idle (opacity: 0) and fades in smoothly on scroll or right-edge hover.
 * - Disabled on SSR and ?preview=1 screenshot mode.
 */
export const CustomScrollbar: React.FC = () => {
  const { isPreview } = useBrand();
  const location = useLocation();

  const [mounted, setMounted] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const thumbRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const idleTimerRef = useRef<number>(0);
  const dragRef = useRef<{
    startY: number;
    startScrollTop: number;
    startThumbY: number;
    pointerId: number;
  } | null>(null);
  const metricsRef = useRef({
    maxScroll: 0,
    trackH: 0,
    thumbH: MIN_THUMB_H,
  });

  useEffect(() => {
    setMounted(true);
    return () => {
      if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.scrollbarDragging;
      }
    };
  }, []);

  const syncGeometryAndPosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const doc = document.documentElement;
    const viewportH = window.innerHeight;
    const scrollH = Math.max(doc.scrollHeight, document.body?.scrollHeight ?? 0);
    const maxScroll = Math.max(0, scrollH - viewportH);
    const trackH = Math.max(0, viewportH - TRACK_INSET_Y * 2);

    const overflow = maxScroll > 4 && trackH > MIN_THUMB_H;
    setHasOverflow(overflow);

    if (!overflow) {
      metricsRef.current = { maxScroll: 0, trackH, thumbH: MIN_THUMB_H };
      return;
    }

    const rawThumbH = (viewportH / scrollH) * trackH;
    const thumbH = Math.max(MIN_THUMB_H, Math.min(trackH, Math.round(rawThumbH)));
    metricsRef.current = { maxScroll, trackH, thumbH };

    const thumb = thumbRef.current;
    if (thumb && !dragRef.current) {
      const scrollableTrack = Math.max(0, trackH - thumbH);
      const scrollY = Math.max(0, Math.min(maxScroll, window.scrollY));
      const y = maxScroll > 0 ? (scrollY / maxScroll) * scrollableTrack : 0;
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
  }, []);

  const scheduleSync = useCallback(() => {
    if (typeof window === 'undefined' || rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      syncGeometryAndPosition();
    });
  }, [syncGeometryAndPosition]);

  // Passive scroll listener, resize observer & cleanup
  useEffect(() => {
    if (!mounted || isPreview || typeof window === 'undefined') return undefined;

    syncGeometryAndPosition();

    const onScroll = () => {
      scheduleSync();
      setIsScrolling(true);
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, SCROLL_IDLE_MS);
    };

    const onResize = () => scheduleSync();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleSync();
          })
        : null;
    ro?.observe(document.documentElement);
    if (document.body) ro?.observe(document.body);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      window.clearTimeout(idleTimerRef.current);
    };
  }, [mounted, isPreview, scheduleSync, syncGeometryAndPosition]);

  // Re-measure after route / filter changes settle
  useEffect(() => {
    if (!mounted || isPreview || typeof window === 'undefined') return undefined;
    syncGeometryAndPosition();
    const t1 = window.setTimeout(syncGeometryAndPosition, 260);
    const t2 = window.setTimeout(syncGeometryAndPosition, 520);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [mounted, isPreview, location.pathname, location.search, syncGeometryAndPosition]);

  const finishDrag = useCallback(() => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.scrollbarDragging;
    }
    dragRef.current = null;
    setIsDragging(false);
  }, []);

  // Interactive thumb drag handlers
  useEffect(() => {
    if (!isDragging || typeof window === 'undefined') return undefined;

    const prevSelect = document.documentElement.style.userSelect;
    document.documentElement.style.userSelect = 'none';
    document.documentElement.dataset.scrollbarDragging = 'true';

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const { maxScroll, trackH, thumbH } = metricsRef.current;
      const scrollableTrack = Math.max(1, trackH - thumbH);
      const deltaY = e.clientY - drag.startY;
      const thumbY = Math.max(0, Math.min(scrollableTrack, drag.startThumbY + deltaY));
      const nextTop = maxScroll > 0 ? (thumbY / scrollableTrack) * maxScroll : 0;

      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(0, ${thumbY.toFixed(2)}px, 0)`;
      }
      window.scrollTo({
        top: nextTop,
        left: window.scrollX,
        behavior: 'instant' as ScrollBehavior,
      });
    };

    const stopDrag = () => {
      finishDrag();
      syncGeometryAndPosition();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    return () => {
      document.documentElement.style.userSelect = prevSelect;
      delete document.documentElement.dataset.scrollbarDragging;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [isDragging, finishDrag, syncGeometryAndPosition]);

  if (!mounted || isPreview) return null;

  const isVisible = hasOverflow && (isScrolling || isHovered || isDragging);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !hasOverflow) return;
    e.stopPropagation();
    e.preventDefault();
    document.documentElement.dataset.scrollbarDragging = 'true';
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic/unsupported capture environments
    }
    const { maxScroll, trackH, thumbH } = metricsRef.current;
    const scrollableTrack = Math.max(0, trackH - thumbH);
    const startScrollTop = window.scrollY;
    const startThumbY = maxScroll > 0 ? (startScrollTop / maxScroll) * scrollableTrack : 0;
    dragRef.current = {
      startY: e.clientY,
      startScrollTop,
      startThumbY,
      pointerId: e.pointerId,
    };
    setIsDragging(true);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !hasOverflow || e.target === thumbRef.current) return;
    const { maxScroll, trackH, thumbH } = metricsRef.current;
    const scrollableTrack = Math.max(1, trackH - thumbH);
    const clickOffset = e.clientY - TRACK_INSET_Y - thumbH / 2;
    const ratio = Math.max(0, Math.min(1, clickOffset / scrollableTrack));
    const reduce =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    window.scrollTo({
      top: ratio * maxScroll,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      aria-hidden="true"
      data-custom-scrollbar="true"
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
      className="custom-scrollbar-hit fixed top-0 right-0 bottom-0 z-[60] w-[18px] select-none"
      style={{
        opacity: isVisible ? 1 : 0,
        pointerEvents: hasOverflow ? undefined : 'none',
      }}
    >
      {/* Faint Track Rail (only visible on hover/drag) */}
      <div className="custom-scrollbar-rail" />

      {/* GPU-Positioned Pill Thumb */}
      <div
        ref={thumbRef}
        data-custom-scrollbar-thumb="true"
        onPointerDown={handleThumbPointerDown}
        onLostPointerCapture={() => {
          finishDrag();
          syncGeometryAndPosition();
        }}
        className="custom-scrollbar-thumb"
      />
    </div>
  );
};
