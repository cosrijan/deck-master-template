import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';
import './Stepper.css';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface StepProps {
  children: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: ReactNode;
  step?: number;
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onFinalStepCompleted?: () => void;
  indicator?: 'numbers' | 'dots' | 'bars';
  orientation?: 'horizontal' | 'vertical';
  transition?: 'slide' | 'fade' | 'none';
  linear?: boolean;
  disableStepIndicators?: boolean;
  renderStepIndicator?: (args: {
    step: number;
    currentStep: number;
    onStepClick: (clicked: number) => void;
  }) => ReactNode;
  showFooter?: boolean;
  hideNextOnLastStep?: boolean;
  backButtonText?: string;
  nextButtonText?: string;
  completeButtonText?: string;
  backButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  nextButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  completedContent?: ReactNode;
  theme?: 'dark' | 'light';
  accentColor?: string;
  frame?: boolean;
  radius?: number;
  width?: number | string;
  stepCircleContainerClassName?: string;
  stepContainerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
}

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--stepper-frame': '#161B22',
    '--stepper-frame-edge': '#262C36',
    '--stepper-tile': '#1E2530',
    '--stepper-tile-edge': '#343E4D',
    '--stepper-tile-shadow': '0 2px 6px rgba(0, 0, 0, 0.35)',
    '--stepper-well': '#0E1116',
    '--stepper-well-border': '#262C36',
    '--stepper-ink': '#F5F5F4',
    '--stepper-muted': '#9CA3AF',
    '--stepper-faint': 'rgba(255, 255, 255, 0.22)',
    '--stepper-hover': 'brightness(1.1)',
    '--stepper-hover-fill': 'rgba(255, 255, 255, 0.05)',
    '--stepper-solid-hover': 'brightness(1.08)',
  },
  light: {
    '--stepper-frame': '#FFFFFF',
    '--stepper-frame-edge': '#E5DFD5',
    '--stepper-tile': '#FFFFFF',
    '--stepper-tile-edge': '#D6CEC2',
    '--stepper-tile-shadow': '0 2px 6px rgba(28, 25, 23, 0.07)',
    '--stepper-well': '#F0ECE4',
    '--stepper-well-border': '#E5DFD5',
    '--stepper-ink': '#1C1917',
    '--stepper-muted': '#57534E',
    '--stepper-faint': '#C9BFB1',
    '--stepper-hover': 'brightness(0.97)',
    '--stepper-hover-fill': 'rgba(28, 25, 23, 0.04)',
    '--stepper-solid-hover': 'brightness(1.08)',
  },
};

const SPRING =
  'linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)';
const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const sizeValue = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

const readableOn = (color?: string) => {
  let hex = String(color || '').trim().replace('#', '');
  if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(hex)) return '#FFFFFF';
  const [r, g, b] = [0, 2, 4].map((index) => {
    const c = parseInt(hex.slice(index, index + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111827' : '#FFFFFF';
};

const ease = () =>
  typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)')
    ? SPRING
    : 'cubic-bezier(0.34, 1.4, 0.64, 1)';

function AnimatedCheck() {
  return (
    <span className="stepper__check">
      <CheckIcon className="w-3 h-3" />
    </span>
  );
}

export function Step({ children }: StepProps) {
  return <div className="stepper__step">{children}</div>;
}

export default function Stepper({
  children,
  step,
  initialStep = 1,
  onStepChange = () => {},
  onFinalStepCompleted = () => {},
  indicator = 'numbers',
  orientation = 'horizontal',
  transition = 'slide',
  linear = false,
  disableStepIndicators = false,
  renderStepIndicator,
  showFooter = true,
  hideNextOnLastStep = false,
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  completeButtonText = 'Complete',
  backButtonProps = {},
  nextButtonProps = {},
  completedContent,
  theme = 'dark',
  accentColor,
  frame = false,
  radius = 16,
  width = '100%',
  className = '',
  stepCircleContainerClassName = '',
  stepContainerClassName = '',
  contentClassName = '',
  footerClassName = '',
  style,
  ...rest
}: StepperProps) {
  const steps = Children.toArray(children).filter((child): child is ReactElement<StepProps> =>
    isValidElement(child)
  );
  const total = steps.length;
  const controlled = typeof step === 'number';
  const [internal, setInternal] = useState(initialStep);
  const current = clamp(Math.round(controlled ? step : internal), 1, total + 1);
  const completed = current > total;
  const vertical = orientation === 'vertical';
  const kind = vertical ? 'numbers' : indicator;
  const labelled = steps.some((entry) => Boolean(entry.props.title));

  const [compact, setCompact] = useState(false);
  const [stackedLabels, setStackedLabels] = useState(false);
  const rail = vertical && !compact;
  const [reached, setReached] = useState(current);
  if (current > reached) setReached(current);

  const [view, setView] = useState<{
    step: number;
    previous: number | null;
    direction: number;
    id: number;
  }>({
    step: current,
    previous: null,
    direction: 1,
    id: 0,
  });
  if (view.step !== current) {
    setView({
      step: current,
      previous: view.step,
      direction: current > view.step ? 1 : -1,
      id: view.id + 1,
    });
  }

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const gliderRef = useRef<HTMLSpanElement | null>(null);
  const markerRefs = useRef<(HTMLElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const paneRef = useRef<HTMLDivElement | null>(null);
  const leavingRef = useRef<HTMLDivElement | null>(null);
  const heightRef = useRef(0);
  const placedRef = useRef(false);

  const go = (target: number) => {
    const next = clamp(target, 1, total + 1);
    if (next === current) return;
    if (!controlled) setInternal(next);
    if (next > total) onFinalStepCompleted();
    else onStepChange(next);
  };

  const reachable = (number: number) =>
    !disableStepIndicators &&
    number !== current &&
    (!linear || number <= Math.min(reached, total));

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => {
      const folded = vertical && root.clientWidth < 520;
      setCompact(folded);
      if (!labelled || (vertical && !folded)) {
        setStackedLabels(false);
        return;
      }
      setStackedLabels(root.clientWidth < 500);
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(root);
    return () => observer?.disconnect();
  }, [vertical, labelled, frame, total, kind]);

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    heightRef.current = viewport.offsetHeight;
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            heightRef.current = viewport.offsetHeight;
          })
        : null;
    observer?.observe(viewport);
    return () => observer?.disconnect();
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (view.id === 0 || typeof window === 'undefined') return;
    const viewport = viewportRef.current;
    const pane = paneRef.current;
    const leaving = leavingRef.current;
    const id = view.id;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const mode = transition === 'none' ? 'none' : reduced ? 'fade' : transition;
    const finish = () =>
      setView((state) => (state.id === id ? { ...state, previous: null } : state));
    if (leaving && pane && leaving.contains(document.activeElement)) {
      pane.focus({ preventScroll: true });
    }
    if (!viewport || typeof viewport.animate !== 'function' || mode === 'none') {
      finish();
      return;
    }
    for (const element of [viewport, pane, leaving]) {
      element?.getAnimations?.().forEach((animation) => animation.cancel());
    }
    const from = heightRef.current;
    const to = viewport.offsetHeight;
    const spring = ease();
    if (Math.abs(from - to) > 0.5) {
      viewport.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration: reduced ? 180 : 420,
        easing: reduced ? SETTLE : spring,
      });
    }
    const axis = vertical ? 'Y' : 'X';
    const shift = mode === 'slide' ? 28 : 0;
    if (pane) {
      if (shift) {
        pane.animate(
          [{ transform: `translate${axis}(${view.direction * shift}px)` }, { transform: 'none' }],
          {
            duration: 420,
            easing: spring,
          }
        );
      }
      pane.animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1 }], {
        duration: 320,
        easing: 'ease-out',
      });
    }
    if (leaving) {
      leaving.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 130,
        easing: 'cubic-bezier(0.2, 0, 0.4, 1)',
        fill: 'forwards',
      });
      const exit = leaving.animate(
        [{ transform: 'none' }, { transform: `translate${axis}(${-view.direction * shift}px)` }],
        { duration: 180, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      );
      exit.onfinish = finish;
    } else finish();
  }, [view.id]);

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const track = trackRef.current;
    const glider = gliderRef.current;
    if (!track || !glider) return undefined;
    const place = (animateGlider: boolean) => {
      const segment = markerRefs.current[Math.min(current, total) - 1];
      if (!segment) return;
      const spring = ease();
      glider.style.transition = animateGlider
        ? `transform 460ms ${spring}, width 460ms ${spring}, height 460ms ${spring}, opacity 200ms ease`
        : 'opacity 200ms ease';
      glider.style.transform = `translate3d(${segment.offsetLeft}px, ${segment.offsetTop}px, 0)`;
      glider.style.width = `${segment.offsetWidth}px`;
      glider.style.height = `${segment.offsetHeight}px`;
      glider.style.opacity = completed ? '0' : '1';
    };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    place(placedRef.current && !reduced);
    placedRef.current = true;
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => place(false)) : null;
    observer?.observe(track);
    return () => observer?.disconnect();
  }, [current, total, completed, kind, labelled, vertical, compact, stackedLabels]);

  const paneContent = (number: number) =>
    number > total ? (completedContent ?? null) : steps[number - 1];
  const accentVars: Record<string, string> = accentColor
    ? { '--stepper-solid': accentColor, '--stepper-solid-ink': readableOn(accentColor) }
    : { '--stepper-solid': 'var(--brand-primary)', '--stepper-solid-ink': 'var(--brand-primary-fg)' };

  const badge = (entry: ReactElement<StepProps>, number: number, status: string) => (
    <span className="stepper__badge" data-status={status}>
      {status === 'complete' ? (
        <AnimatedCheck />
      ) : entry.props.icon ? (
        <span className="stepper__glyph">{entry.props.icon}</span>
      ) : (
        number
      )}
    </span>
  );

  const renderHeader = () => (
    <div
      ref={trackRef}
      className="stepper__track"
      data-layout={rail ? 'rail' : 'row'}
      data-stacked={stackedLabels && !rail ? '' : undefined}
    >
      <span ref={gliderRef} className="stepper__glider" aria-hidden="true" />
      {steps.map((entry, index) => {
        const number = index + 1;
        const status =
          completed || number < current ? 'complete' : number === current ? 'active' : 'upcoming';
        const title = entry.props.title;
        const text = title && (
          <span className="stepper__text">
            <span className="stepper__title" data-status={status}>
              {title}
            </span>
            {rail && entry.props.description && (
              <span className="stepper__description">{entry.props.description}</span>
            )}
          </span>
        );
        const setRef = (element: HTMLElement | null) => {
          markerRefs.current[index] = element;
        };
        if (renderStepIndicator) {
          return (
            <div key={number} ref={setRef} className="stepper__segment" data-status={status}>
              {renderStepIndicator({
                step: number,
                currentStep: current,
                onStepClick: (clicked) => go(clicked),
              })}
              {text}
            </div>
          );
        }
        return (
          <button
            key={number}
            ref={setRef}
            type="button"
            className="stepper__segment"
            data-status={status}
            aria-label={title ? undefined : `Step ${number}`}
            aria-current={number === current ? 'step' : undefined}
            disabled={!reachable(number)}
            onClick={() => go(number)}
          >
            {badge(entry, number, status)}
            {text}
          </button>
        );
      })}
    </div>
  );

  const isLast = current === total;
  const nextLabel = isLast ? completeButtonText : nextButtonText;
  const { className: backClass = '', onClick: onBackClick, ...backRest } = backButtonProps;
  const { className: nextClass = '', onClick: onNextClick, ...nextRest } = nextButtonProps;

  return (
    <div
      {...rest}
      ref={rootRef}
      className={`stepper stepper--${rail ? 'vertical' : 'horizontal'}${
        frame ? ' stepper--framed' : ''
      } ${stepCircleContainerClassName} ${className}`
        .replace(/\s+/g, ' ')
        .trim()}
      data-completed={completed ? '' : undefined}
      style={
        {
          ...(THEMES[theme] ?? THEMES.dark),
          '--stepper-radius': `${Math.max(0, radius)}px`,
          '--stepper-spring': SPRING,
          '--stepper-width': sizeValue(width),
          ...accentVars,
          ...style,
        } as CSSProperties
      }
    >
      <div className={`stepper__header stepper__header--${kind} ${stepContainerClassName}`.trim()}>
        {renderHeader()}
      </div>
      <div className="stepper__body">
        <div
          ref={viewportRef}
          className={`stepper__viewport ${contentClassName}`.trim()}
          aria-live="polite"
        >
          {view.previous !== null && (
            <div
              key={view.id - 1}
              ref={leavingRef}
              className="stepper__pane stepper__pane--leaving"
              aria-hidden="true"
            >
              {paneContent(view.previous)}
            </div>
          )}
          <div key={view.id} ref={paneRef} className="stepper__pane" tabIndex={-1}>
            {paneContent(view.step)}
          </div>
        </div>
        {showFooter && (
          <div
            className="stepper__footer-wrap"
            data-hidden={completed ? '' : undefined}
            aria-hidden={completed ? true : undefined}
          >
            <div className="stepper__footer-clip">
              <div className={`stepper__footer ${footerClassName}`.trim()}>
                <button
                  type="button"
                  {...backRest}
                  className={`stepper__button stepper__button--back ${backClass}`.trim()}
                  data-hidden={current <= 1 ? '' : undefined}
                  tabIndex={completed || current <= 1 ? -1 : backRest.tabIndex}
                  onClick={(event) => {
                    onBackClick?.(event);
                    if (!event.defaultPrevented) go(current - 1);
                  }}
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                  <span>{backButtonText}</span>
                </button>
                {!(hideNextOnLastStep && isLast) && (
                  <button
                    type="button"
                    {...nextRest}
                    className={`stepper__button stepper__button--next ${nextClass}`.trim()}
                    tabIndex={completed ? -1 : nextRest.tabIndex}
                    onClick={(event) => {
                      onNextClick?.(event);
                      if (!event.defaultPrevented) go(current + 1);
                    }}
                  >
                    <span>{nextLabel}</span>
                    {isLast ? (
                      <CheckIcon className="w-4 h-4" />
                    ) : (
                      <ChevronRightIcon className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {frame && <span className="stepper__rim" aria-hidden="true" />}
    </div>
  );
}
