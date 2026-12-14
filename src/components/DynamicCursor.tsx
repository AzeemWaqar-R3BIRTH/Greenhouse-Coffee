import { useEffect, useRef, useState } from 'react';
import {
  CURSOR_COLORS,
  type CursorContrastMode,
  resolveCursorModeFromBackgroundStack,
} from '../utils/cursorLuminance';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [tabindex]:not([tabindex="-1"])';

export function DynamicCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorContrastMode>('obsidian');
  const [isPointerHover, setIsPointerHover] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorContrastMode>('obsidian');
  const hoverRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncCapability = () => {
      const fine = mediaQuery.matches;
      setEnabled(fine);
      if (fine) {
        document.body.classList.add('rex-custom-cursor-active');
      } else {
        document.body.classList.remove('rex-custom-cursor-active');
      }
    };

    syncCapability();
    mediaQuery.addEventListener('change', syncCapability);

    return () => {
      mediaQuery.removeEventListener('change', syncCapability);
      document.body.classList.remove('rex-custom-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const sampleAt = (x: number, y: number) => {
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
        return;
      }

      const elements = document.elementsFromPoint(x, y);
      let explicitTheme: CursorContrastMode | null = null;
      let interactiveFound = false;
      const bgStack: string[] = [];

      for (const el of elements) {
        if (!(el instanceof HTMLElement)) continue;
        if (el.dataset.rexCursorIgnore === 'true') continue;

        if (!interactiveFound && el.matches(INTERACTIVE_SELECTOR)) {
          interactiveFound = true;
        }

        if (!explicitTheme) {
          const themeAttr = el.dataset.cursorTheme;
          if (themeAttr === 'dark') {
            explicitTheme = 'gold';
          } else if (themeAttr === 'light') {
            explicitTheme = 'obsidian';
          }
        }

        const style = window.getComputedStyle(el);
        if (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') {
          bgStack.push(style.backgroundColor);
        }
      }

      const nextMode: CursorContrastMode =
        explicitTheme ?? resolveCursorModeFromBackgroundStack(bgStack, [242, 239, 233]);

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }

      if (interactiveFound !== hoverRef.current) {
        hoverRef.current = interactiveFound;
        setIsPointerHover(interactiveFound);
      }
    };

    const scheduleSample = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (!visibleRef.current) return;
        sampleAt(lastPosRef.current.x, lastPosRef.current.y);
      });
    };

    const updateVisualPosition = (x: number, y: number) => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }
      lastPosRef.current = { x: event.clientX, y: event.clientY };
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      updateVisualPosition(event.clientX, event.clientY);
      sampleAt(event.clientX, event.clientY);
    };

    const onPointerDown = () => setIsPressed(true);
    const onPointerUp = () => setIsPressed(false);

    const onPointerLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const onScrollOrResize = () => {
      if (!visibleRef.current) return;
      scheduleSample();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  const activeColor = CURSOR_COLORS[mode];
  const ringSize = isPressed ? 24 : isPointerHover ? 38 : 28;
  const dotSize = isPressed ? 5 : 7;

  return (
    <div
      data-testid="dynamic-cursor"
      data-cursor-mode={mode}
      data-rex-cursor-ignore="true"
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-150 print:hidden ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        data-rex-cursor-ignore="true"
        className="fixed top-0 left-0 will-change-transform"
        style={{
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      >
        <div
          data-rex-cursor-ignore="true"
          className="rounded-full transition-[width,height,border-color,background-color] duration-150 ease-out"
          style={{
            width: `${ringSize}px`,
            height: `${ringSize}px`,
            marginLeft: `-${ringSize / 2}px`,
            marginTop: `-${ringSize / 2}px`,
            border: `1.8px solid ${activeColor}`,
            backgroundColor: isPointerHover
              ? mode === 'gold'
                ? 'rgba(255, 202, 40, 0.14)'
                : 'rgba(18, 18, 18, 0.08)'
              : 'transparent',
          }}
        />
      </div>

      <div
        ref={dotRef}
        data-rex-cursor-ignore="true"
        className="fixed top-0 left-0 will-change-transform"
        style={{
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      >
        <div
          data-rex-cursor-ignore="true"
          className="rounded-full transition-[width,height,background-color] duration-100 ease-out"
          style={{
            width: `${dotSize}px`,
            height: `${dotSize}px`,
            marginLeft: `-${dotSize / 2}px`,
            marginTop: `-${dotSize / 2}px`,
            backgroundColor: activeColor,
          }}
        />
      </div>
    </div>
  );
}
