import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';

export interface LightboxItem {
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
}

export interface MasonryLightboxProps<T extends LightboxItem> {
  items: readonly T[];
  openId: string;
  disableMotion: boolean;
  onSelectId: (id: string | null) => void;
  getTriggerNode: (id: string) => HTMLElement | null;
  renderDetails?: (item: T, info: { index: number; total: number }) => React.ReactNode;
}

const EASE = 'cubic-bezier(0.2, 0.9, 0.2, 1)';
const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MODAL_SB_INSET_Y = 8;
const MODAL_SB_MIN_THUMB = 36;
const MODAL_SB_IDLE_MS = 1000;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const photoSlideVariants = {
  enter: (dir: number) => ({
    x: dir * 56,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.22, ease: SLIDE_EASE },
  },
  exit: (dir: number) => ({
    x: dir * -56,
    opacity: 0,
    transition: { duration: 0.14, ease: SLIDE_EASE },
  }),
};

const detailsSlideVariants = {
  enter: (dir: number) => ({
    x: dir * 40,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.22, ease: SLIDE_EASE },
  },
  exit: (dir: number) => ({
    x: dir * -40,
    opacity: 0,
    transition: { duration: 0.14, ease: SLIDE_EASE },
  }),
};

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

  // Re-sync cleanly when stepping between projects or after slide settle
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

export default function MasonryLightbox<T extends LightboxItem>({
  items,
  openId,
  disableMotion,
  onSelectId,
  getTriggerNode,
  renderDetails,
}: MasonryLightboxProps<T>) {
  const prefersReduced = useReducedMotion();
  const skipMotion = disableMotion || Boolean(prefersReduced);

  const [closing, setClosing] = useState(false);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [measureTick, setMeasureTick] = useState(0);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeTokenRef = useRef(0);
  const modalOpenedRef = useRef(false);
  const lastOpenedRef = useRef<string>(openId);
  const currentIdRef = useRef<string>(openId);

  const openIndex = items.findIndex((item) => item.id === openId);
  const openItem = openIndex >= 0 ? items[openIndex] : null;
  if (openItem) {
    lastOpenedRef.current = openItem.id;
    currentIdRef.current = openItem.id;
  }

  useEffect(() => {
    if (!openItem) {
      onSelectId(null);
    }
  }, [openItem, onSelectId]);

  // Preload all project photos in the current filtered set for zero-flash < / > navigation
  useEffect(() => {
    if (typeof window === 'undefined' || typeof Image === 'undefined') return;
    items.forEach((item) => {
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = item.image;
    });
  }, [items]);

  const closeBox = useCallback(() => {
    if (closing) return;
    closeTokenRef.current += 1;
    const token = closeTokenRef.current;
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    setClosing(true);

    if (!dialog || skipMotion || typeof dialog.animate !== 'function') {
      onSelectId(null);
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
        onSelectId(null);
        setClosing(false);
      })
      .catch(() => {
        if (token !== closeTokenRef.current) return;
        onSelectId(null);
        setClosing(false);
      });
  }, [closing, onSelectId, skipMotion]);

  const stepBox = useCallback(
    (direction: -1 | 1) => {
      if (closing || items.length < 2) return;
      const curIdx = items.findIndex((item) => item.id === currentIdRef.current);
      if (curIdx < 0) return;
      setStepDirection(direction);
      const next = items[(curIdx + direction + items.length) % items.length];
      currentIdRef.current = next.id;
      onSelectId(next.id);
    },
    [closing, items, onSelectId]
  );

  // Modal entrance (first open only) & scrollTop reset on slide switch
  useIsoLayoutEffect(() => {
    if (typeof window === 'undefined' || !openItem) return;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    if (modalOpenedRef.current) return;
    modalOpenedRef.current = true;
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    if (!dialog || skipMotion || typeof dialog.animate !== 'function') return;

    backdrop?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease' });
    dialog.animate(
      [
        { opacity: 0, transform: 'scale(0.96) translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'scale(1) translate3d(0, 0, 0)' },
      ],
      { duration: 240, easing: EASE }
    );
  }, [openItem?.id]);

  // Body scroll lock & focus management
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-box-close]')?.focus({ preventScroll: true });

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      const trigger = getTriggerNode(lastOpenedRef.current);
      if (trigger && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [getTriggerNode]);

  // Keyboard shortcuts
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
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
  }, [closeBox, stepBox]);

  if (!openItem || typeof document === 'undefined') return null;

  const detailsNode = renderDetails ? (
    renderDetails(openItem, {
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
  );

  return createPortal(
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
        {/* Top Media Stage — Stationary Outer Container & Buttons, Sliding Photo */}
        <div className="relative shrink-0 overflow-hidden bg-black/40 aspect-[4/3] max-h-[46svh] sm:max-h-[54svh] w-full">
          {skipMotion ? (
            <img
              key={openItem.id}
              src={openItem.image}
              width={openItem.width ?? openItem.masonryWidth}
              height={openItem.height ?? openItem.masonryHeight}
              alt={openItem.alt ?? openItem.title ?? ''}
              loading="eager"
              decoding="sync"
              {...({ fetchpriority: 'high' } as Record<string, string>)}
              draggable={false}
              className="block w-full h-full object-cover select-none"
            />
          ) : (
            <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
              <motion.img
                key={openItem.id}
                src={openItem.image}
                width={openItem.width ?? openItem.masonryWidth}
                height={openItem.height ?? openItem.masonryHeight}
                alt={openItem.alt ?? openItem.title ?? ''}
                loading="eager"
                decoding="sync"
                {...({ fetchpriority: 'high' } as Record<string, string>)}
                draggable={false}
                custom={stepDirection}
                variants={photoSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="block w-full h-full object-cover select-none"
              />
            </AnimatePresence>
          )}

          <button
            type="button"
            data-box-close=""
            className="masonry-lightbox__control absolute z-10 top-3 right-3"
            aria-label="Close project details"
            onClick={closeBox}
          >
            <CloseIcon className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                className="masonry-lightbox__control absolute z-10 top-1/2 -translate-y-1/2 left-3"
                aria-label="Previous project"
                onClick={() => stepBox(-1)}
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="masonry-lightbox__control absolute z-10 top-1/2 -translate-y-1/2 right-3"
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
            className="masonry-lightbox__details flex-1 min-h-0 overflow-x-hidden overflow-y-auto overscroll-y-contain p-5 sm:p-6"
          >
            {skipMotion ? (
              <div key={openItem.id}>{detailsNode}</div>
            ) : (
              <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
                <motion.div
                  key={openItem.id}
                  custom={stepDirection}
                  variants={detailsSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  onAnimationComplete={(def) => {
                    if (def === 'center') {
                      if (scrollRef.current) scrollRef.current.scrollTop = 0;
                      setMeasureTick((t) => t + 1);
                    }
                  }}
                >
                  {detailsNode}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
          <ScopedScrollbar scrollRef={scrollRef} contentKey={`${openItem.id}-${measureTick}`} />
        </div>
      </div>
    </div>,
    document.body
  );
}
