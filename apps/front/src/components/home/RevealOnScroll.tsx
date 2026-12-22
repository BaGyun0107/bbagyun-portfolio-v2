'use client';

import { useEffect } from 'react';

const GROUPS = [
  { attribute: 'data-reveal', rootMargin: '0px 0px -10% 0px' },
  { attribute: 'data-line', rootMargin: '0px 0px -12% 0px' }
] as const;

/**
 * 화면 아래에 있는 카드, 글, 섹션 제목을 들어올 때 한 번만 떠오르게 한다.
 * 이미 보이는 것은 건드리지 않아 그려진 내용이 사라졌다 나타나지 않는다.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const cleanups = GROUPS.map(({ attribute, rootMargin }) => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue;
            target.setAttribute(attribute, 'shown');
            observer.unobserve(target);
          }
        },
        { rootMargin }
      );
      const targets = [...document.querySelectorAll(`[${attribute}]`)].filter(
        (target) => target.getBoundingClientRect().top > window.innerHeight
      );
      for (const target of targets) {
        target.setAttribute(attribute, 'waiting');
        observer.observe(target);
      }

      return () => {
        observer.disconnect();
        for (const target of targets) target.setAttribute(attribute, '');
      };
    });
    const cleanup = () => cleanups.forEach((run) => run());

    reducedMotion.addEventListener('change', cleanup);
    return () => {
      reducedMotion.removeEventListener('change', cleanup);
      cleanup();
    };
  }, []);

  return null;
}
