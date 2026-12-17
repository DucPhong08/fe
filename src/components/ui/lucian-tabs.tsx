/* Lucian UX/UI Prompt #416 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#416 */
'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';
import './lucian-tabs.css';

export interface LucianTabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface LucianTabsProps {
  ariaLabel: string;
  items: readonly LucianTabItem[];
  defaultValue?: string;
  className?: string;
}

export function LucianTabs({
  ariaLabel,
  items,
  defaultValue,
  className,
}: LucianTabsProps) {
  const uid = useId();
  const initialIndex = Math.max(
    0,
    defaultValue ? items.findIndex((item) => item.value === defaultValue) : 0,
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: false });

  const activeIndexRef = useRef(initialIndex);
  const directionRef = useRef<1 | -1>(1);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);

  const updateScrollEdges = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const nextLeft = scroller.scrollLeft > 1;
    const nextRight =
      scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1;
    setScrollEdges((prev) =>
      prev.left === nextLeft && prev.right === nextRight
        ? prev
        : { left: nextLeft, right: nextRight },
    );
  }, []);

  const revealTabInScroller = useCallback((idx: number, animate: boolean) => {
    const scroller = scrollerRef.current;
    const tab = tabRefs.current[idx];
    if (!scroller || !tab || scroller.scrollWidth <= scroller.clientWidth + 1) {
      return;
    }
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const targetLeft = Math.max(
      0,
      Math.min(
        maxScroll,
        tab.offsetLeft + tab.offsetWidth / 2 - scroller.clientWidth / 2,
      ),
    );
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({
      left: targetLeft,
      behavior: animate && !prefersReducedMotion ? 'smooth' : 'auto',
    });
  }, []);

  const syncThumb = useCallback((idx: number, dir: 1 | -1, animate: boolean) => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    const tab = tabRefs.current[idx];
    if (!track || !thumb || !tab) return;

    if (!animate) thumb.style.transition = 'none';
    const trackWidth = track.clientWidth;
    thumb.style.setProperty('--tl', dir > 0 ? '0.62s' : '0.38s');
    thumb.style.setProperty('--tr', dir > 0 ? '0.38s' : '0.62s');
    thumb.style.setProperty('--l', `${tab.offsetLeft}px`);
    thumb.style.setProperty(
      '--r',
      `${Math.max(4, trackWidth - tab.offsetLeft - tab.offsetWidth)}px`,
    );
    if (!animate) {
      void thumb.offsetWidth;
      thumb.style.transition = '';
    }
  }, []);

  useEffect(() => {
    syncThumb(activeIndexRef.current, directionRef.current, false);
    revealTabInScroller(activeIndexRef.current, false);
    updateScrollEdges();

    const track = trackRef.current;
    const scroller = scrollerRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncThumb(activeIndexRef.current, directionRef.current, false);
      updateScrollEdges();
    });
    observer.observe(track);
    if (scroller) observer.observe(scroller);
    return () => observer.disconnect();
  }, [revealTabInScroller, syncThumb, updateScrollEdges, items.length]);

  const selectIndex = useCallback(
    (nextIndex: number, shouldFocus = false) => {
      const current = activeIndexRef.current;
      if (nextIndex === current) {
        if (shouldFocus) {
          tabRefs.current[nextIndex]?.focus({ preventScroll: true });
        }
        return;
      }
      const dir: 1 | -1 = nextIndex > current ? 1 : -1;
      const oldPanel = panelRefs.current[current];
      const nextPanel = panelRefs.current[nextIndex];
      oldPanel?.style.setProperty('--d', String(-dir));
      if (nextPanel) {
        nextPanel.style.transition = 'none';
        nextPanel.style.setProperty('--d', String(dir));
        void nextPanel.offsetWidth;
        nextPanel.style.transition = '';
      }
      activeIndexRef.current = nextIndex;
      directionRef.current = dir;
      setActiveIndex(nextIndex);
      syncThumb(nextIndex, dir, true);
      revealTabInScroller(nextIndex, true);
      if (shouldFocus) {
        tabRefs.current[nextIndex]?.focus({ preventScroll: true });
      }
    },
    [revealTabInScroller, syncThumb],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = items.length;
    if (!count) return;
    const cur = activeIndexRef.current;
    let target: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
        target = (cur + 1) % count;
        break;
      case 'ArrowLeft':
        target = (cur - 1 + count) % count;
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectIndex(target, true);
  };

  let scrollFade: 'both' | 'left' | 'right' | undefined;
  if (scrollEdges.left && scrollEdges.right) scrollFade = 'both';
  else if (scrollEdges.left) scrollFade = 'left';
  else if (scrollEdges.right) scrollFade = 'right';

  return (
    <div className={cn('ux u416', className)}>
      <div
        ref={scrollerRef}
        onScroll={updateScrollEdges}
        data-scroll-fade={scrollFade}
        className="scrollbar-clean max-w-full overflow-x-auto py-0.5"
      >
        <div
          ref={trackRef}
          className="u416-tl"
          role="tablist"
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
        >
          <span ref={thumbRef} className="u416-th" aria-hidden="true" />
          {items.map((item, idx) => {
            const selected = idx === activeIndex;
            const tabId = `${uid}-tab-${idx}`;
            const panelId = `${uid}-panel-${idx}`;
            return (
              <button
                key={item.value}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectIndex(idx)}
                className="u416-tab"
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="u416-pv">
        {items.map((item, idx) => {
          const selected = idx === activeIndex;
          const tabId = `${uid}-tab-${idx}`;
          const panelId = `${uid}-panel-${idx}`;
          return (
            <div
              key={item.value}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              aria-hidden={!selected || undefined}
              inert={!selected || undefined}
              tabIndex={selected ? 0 : -1}
              className={cn('u416-pn', selected && 'is-on')}
            >
              {item.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
