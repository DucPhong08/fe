'use client';

import { useEffect } from 'react';

export function ScrollbarAutohide(): null {
  useEffect(() => {
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();

    const resolveTarget = (raw: EventTarget | null): Element | null => {
      if (raw instanceof Element) return raw;
      if (raw === document) return document.documentElement;
      return null;
    };

    const onScroll = (event: Event) => {
      const el = resolveTarget(event.target);
      if (!el) return;
      el.classList.add('is-scrolling');
      const prev = timers.get(el);
      if (prev) clearTimeout(prev);
      const next = setTimeout(() => {
        el.classList.remove('is-scrolling');
        timers.delete(el);
      }, 600);
      timers.set(el, next);
    };

    window.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      timers.forEach((timer, el) => {
        clearTimeout(timer);
        el.classList.remove('is-scrolling');
      });
      timers.clear();
    };
  }, []);

  return null;
}
