import { useEffect } from 'react';

const ACTIVITY = ['pointermove', 'pointerdown', 'wheel', 'keydown'];

/** Puts data-idle on an element once the visitor has done nothing for a while. */
export function useIdleFlag(ref, delay) {
  useEffect(() => {
    const element = ref.current;
    let timer;
    let lastPoint = '';

    const wake = (event) => {
      if (event?.type === 'pointermove') {
        // Browsers may repeat the last position while the pointer rests.
        const point = `${event.clientX},${event.clientY}`;
        if (point === lastPoint) return;
        lastPoint = point;
      }
      delete element.dataset.idle;
      clearTimeout(timer);
      timer = setTimeout(() => {
        element.dataset.idle = '';
      }, delay);
    };

    wake();
    const options = { capture: true, passive: true };
    ACTIVITY.forEach((type) => window.addEventListener(type, wake, options));
    return () => {
      clearTimeout(timer);
      ACTIVITY.forEach((type) => window.removeEventListener(type, wake, options));
    };
  }, [ref, delay]);
}
