import { useEffect, useState } from 'react';

export interface ScrollSpyState {
  /** Page has moved away from the very top. */
  scrolled: boolean;
  /** The first section has reached the upper part of the viewport. */
  reached: boolean;
  /** Id of the section currently being read. */
  active: string | null;
}

const INITIAL: ScrollSpyState = { scrolled: false, reached: false, active: null };

export function useScrollSpy(ids: readonly string[]): ScrollSpyState {
  const [state, setState] = useState(INITIAL);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const els = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);
      if (els.length === 0) return;

      const reached = els[0].getBoundingClientRect().top <= vh * 0.35;

      let active: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= vh * 0.4) active = el.id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (reached && atBottom) active = els[els.length - 1].id;

      const scrolled = window.scrollY > 8;

      setState((prev) =>
        prev.reached === reached && prev.active === active && prev.scrolled === scrolled
          ? prev
          : { reached, active, scrolled },
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ids]);

  return state;
}
