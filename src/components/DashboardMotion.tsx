import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ANIMATION_MODE_STORAGE_KEY,
  loadAnimationModePreference,
  parseAnimationModeValue,
  saveAnimationModePreference,
} from '../utils/animationMode';

export {
  ANIMATION_MODE_STORAGE_KEY,
  loadAnimationModePreference,
  parseAnimationModeValue,
  saveAnimationModePreference,
};

interface AnimationModeContextValue {
  animationEnabled: boolean;
  setAnimationEnabled: (enabled: boolean) => void;
  toggleAnimationMode: () => boolean;
}

const AnimationModeContext = createContext<AnimationModeContextValue>({
  animationEnabled: true,
  setAnimationEnabled: () => undefined,
  toggleAnimationMode: () => true,
});

export function AnimationModeProvider({ children }: { children: ReactNode }) {
  const [animationEnabled, setAnimationEnabledState] = useState<boolean>(() =>
    loadAnimationModePreference()
  );

  const setAnimationEnabled = useCallback((enabled: boolean) => {
    setAnimationEnabledState(enabled);
    saveAnimationModePreference(enabled);
  }, []);

  const toggleAnimationMode = useCallback(() => {
    let nextValue = true;
    setAnimationEnabledState((prev) => {
      nextValue = !prev;
      saveAnimationModePreference(nextValue);
      return nextValue;
    });
    return nextValue;
  }, []);

  return (
    <AnimationModeContext.Provider
      value={{
        animationEnabled,
        setAnimationEnabled,
        toggleAnimationMode,
      }}
    >
      <MotionConfig reducedMotion={animationEnabled ? 'user' : 'always'}>
        {children}
      </MotionConfig>
    </AnimationModeContext.Provider>
  );
}

export function useAnimationMode(): AnimationModeContextValue {
  return useContext(AnimationModeContext);
}

interface TopRouteLoadingBarProps {
  routeKey: string;
  isSyncing: boolean;
  accentColor?: string;
}

export function TopRouteLoadingBar({
  routeKey,
  isSyncing,
  accentColor = '#1d4ed8',
}: TopRouteLoadingBarProps) {
  const { animationEnabled } = useAnimationMode();
  const [routeSweepActive, setRouteSweepActive] = useState(false);
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!animationEnabled) {
      setRouteSweepActive(false);
      return;
    }
    setRouteSweepActive(true);
    const timer = window.setTimeout(() => {
      setRouteSweepActive(false);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [routeKey, animationEnabled]);

  if (!animationEnabled) return null;
  if (!routeSweepActive && !isSyncing) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] overflow-hidden bg-slate-200/40 dark:bg-slate-700/40 z-40"
    >
      {routeSweepActive ? (
        <motion.div
          key={`sweep-${routeKey}`}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: [1, 1, 0] }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: 'left center',
            backgroundColor: accentColor,
          }}
          className="h-full w-full"
        />
      ) : (
        <motion.div
          initial={{ x: '-45%' }}
          animate={{ x: '135%' }}
          transition={{
            duration: 1.15,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ backgroundColor: accentColor }}
          className="h-full w-2/5 opacity-80"
        />
      )}
    </div>
  );
}

interface AnimatedPageViewportProps {
  pageKey: string;
  children: ReactNode;
}

export function AnimatedPageViewport({
  pageKey,
  children,
}: AnimatedPageViewportProps) {
  const { animationEnabled } = useAnimationMode();

  if (!animationEnabled) {
    return <div className="space-y-5">{children}</div>;
  }

  return (
    <AnimatePresence mode="wait" initial={true}>
      <motion.div
        key={pageKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        }}
        exit={{
          opacity: 0,
          y: -5,
          transition: { duration: 0.11, ease: [0.4, 0, 1, 1] },
        }}
        className="space-y-5"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

interface AnimatedCardProps {
  index?: number;
  className?: string;
  children: ReactNode;
  hoverLift?: boolean;
}

export function AnimatedCard({
  index = 0,
  className = '',
  children,
  hoverLift = false,
}: AnimatedCardProps) {
  const { animationEnabled } = useAnimationMode();

  if (!animationEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={
        hoverLift
          ? { y: -2, transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] } }
          : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCountUpProps {
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  emptyDisplay?: string;
  durationMs?: number;
  formatter?: (n: number) => string;
}

export function AnimatedCountUp({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  emptyDisplay = '—',
  durationMs = 460,
  formatter,
}: AnimatedCountUpProps) {
  const { animationEnabled } = useAnimationMode();
  const [displayValue, setDisplayValue] = useState<number>(() =>
    animationEnabled ? 0 : value ?? 0
  );
  const currentRef = useRef<number>(animationEnabled ? 0 : value ?? 0);

  useEffect(() => {
    if (value === null || !Number.isFinite(value)) {
      currentRef.current = 0;
      setDisplayValue(0);
      return;
    }

    if (!animationEnabled) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = currentRef.current;
    const to = value;
    if (Math.abs(to - from) < 1e-6) {
      currentRef.current = to;
      setDisplayValue(to);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (to - from) * eased;
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        currentRef.current = to;
        setDisplayValue(to);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, animationEnabled, durationMs]);

  if (value === null || !Number.isFinite(value)) {
    return <>{emptyDisplay}</>;
  }

  const shownNumber = animationEnabled ? displayValue : value;
  const formatted = formatter
    ? formatter(shownNumber)
    : decimals > 0
      ? shownNumber.toFixed(decimals)
      : Math.round(shownNumber).toLocaleString('id-ID');

  return (
    <>
      {prefix}
      {formatted}
      {suffix}
    </>
  );
}
