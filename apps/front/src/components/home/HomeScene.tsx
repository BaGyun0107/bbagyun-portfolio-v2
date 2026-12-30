'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface HomeSceneProps {
  hero: ReactNode;
  works: ReactNode;
}

interface MovingObject {
  art: HTMLElement;
  blueprint: HTMLElement;
  x: number;
  y: number;
  scale: number;
}

const WIDE_QUERY = '(min-width: 1101px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const WORKS_ID = 'works';
const SCROLL_STORAGE_KEY = 'home-scroll';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const easeOutCubic = (value: number) => 1 - (1 - value) ** 3;
/** 저장소를 막아 둔 브라우저에서는 접근만 해도 오류가 난다. 위치를 잃는 것 말고는 문제가 없어 넘어간다. */
const saveScroll = () => {
  try {
    window.sessionStorage.setItem(SCROLL_STORAGE_KEY, String(window.scrollY));
  } catch {
    /* 저장하지 못하면 브라우저가 되돌린 자리에 둔다. */
  }
};

const takeSavedScroll = (): number | null => {
  try {
    const saved = window.sessionStorage.getItem(SCROLL_STORAGE_KEY);
    window.sessionStorage.removeItem(SCROLL_STORAGE_KEY);
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];

    return saved === null || entry?.type === 'navigate' ? null : Number(saved);
  } catch {
    return null;
  }
};

/** 장면 진행도 가운데 `start`부터 `length`만큼의 구간을 0~1로 편다. */
const getSegment = (progress: number, start: number, length: number) => clamp((progress - start) / length);

/**
 * 넓은 화면에서 스크롤하는 동안 히어로의 사물이 작업물 칸으로 날아가 설계도로 바뀐다.
 * 조건이 맞지 않으면 아무것도 바꾸지 않아 히어로와 작업물이 차례로 놓인다.
 */
const createPinnedScene = (scene: HTMLElement): (() => void) => {
  const query = <Element extends HTMLElement = HTMLElement>(selector: string) => scene.querySelector<Element>(selector);
  const queryAll = (selector: string) => [...scene.querySelectorAll<HTMLElement>(selector)];

  const text = query('[data-scene-text]');
  const works = query('.scene-works');
  const worksHead = query('[data-works-head]');
  const grid = query('[data-works-grid]');
  const end = query('.scene-end');
  if (!text || !works || !worksHead || !grid || !end) return () => undefined;

  const blueprints = queryAll('[data-blueprint]');
  const objects: MovingObject[] = blueprints.flatMap((blueprint) => {
    const art = query(`[data-object="${blueprint.dataset.blueprint}"] [data-object-art]`);

    return art ? [{ art, blueprint, x: 0, y: 0, scale: 1 }] : [];
  });
  const captions = [worksHead, ...queryAll('[data-work-caption]')];
  const wide = window.matchMedia(WIDE_QUERY);
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const controller = new AbortController();
  const { signal } = controller;
  let frameId = 0;

  const isPinned = () => scene.hasAttribute('data-pinned');
  const getHeaderHeight = () => document.querySelector('header')?.offsetHeight ?? 0;
  const getFrameHeight = () => window.innerHeight - getHeaderHeight();

  const getProgress = () => {
    const { top, height } = scene.getBoundingClientRect();

    return clamp((getHeaderHeight() - top) / (height - getFrameHeight()));
  };

  const measure = () => {
    if (!isPinned()) return;
    for (const { art } of objects) art.style.transform = '';
    for (const object of objects) {
      const from = object.art.getBoundingClientRect();
      const to = object.blueprint.getBoundingClientRect();
      object.x = to.left - from.left;
      object.y = to.top - from.top;
      object.scale = to.width / from.width;
    }
  };

  const draw = () => {
    if (!isPinned()) return;
    const progress = getProgress();
    const move = easeOutCubic(getSegment(progress, 0, 0.55));
    const swap = getSegment(progress, 0.45, 0.2);
    const textOut = getSegment(progress, 0, 0.18);
    const captionIn = getSegment(progress, 0.3, 0.3);

    text.style.opacity = String(1 - textOut);
    text.style.transform = `translateY(${-48 * textOut}px)`;
    for (const { art, x, y, scale } of objects) {
      art.style.transform = `translate(${x * move}px, ${y * move}px) scale(${1 + (scale - 1) * move})`;
      art.style.opacity = String(1 - swap);
    }
    for (const blueprint of blueprints) blueprint.style.opacity = String(swap);
    for (const caption of captions) caption.style.opacity = String(captionIn);
    if (captionIn > 0) worksHead.querySelector('[data-line="waiting"]')?.setAttribute('data-line', 'shown');

    scene.toggleAttribute('data-moving', progress > 0.01);
    scene.toggleAttribute('data-passive', textOut === 1);
    works.style.pointerEvents = progress < 0.6 ? 'none' : '';
  };

  const reset = () => {
    scene.removeAttribute('data-pinned');
    scene.removeAttribute('data-moving');
    scene.removeAttribute('data-passive');
    end.removeAttribute('id');
    works.id = WORKS_ID;
    works.style.pointerEvents = '';
    for (const element of [text, ...objects.map(({ art }) => art), ...blueprints, ...captions]) {
      element.style.opacity = '';
      element.style.transform = '';
    }
  };

  // 장면 끝에는 격자 전체가 한 화면에 보여야 하므로 낮은 화면에서는 핀을 걸지 않는다.
  const canPin = () =>
    wide.matches && !reducedMotion.matches && worksHead.offsetHeight + 40 + grid.offsetHeight + 48 <= getFrameHeight();

  const update = () => {
    if (!canPin()) {
      reset();
      return;
    }
    scene.setAttribute('data-pinned', '');
    // '작업물 보기'가 장면의 처음이 아니라 격자가 다 보이는 끝에 멈추도록 주소를 옮긴다.
    works.removeAttribute('id');
    end.id = WORKS_ID;
    measure();
    draw();
  };

  const scheduleDraw = () => {
    if (frameId) return;
    frameId = window.requestAnimationFrame(() => {
      frameId = 0;
      draw();
    });
  };

  const remeasure = () => {
    if (signal.aborted) return;
    measure();
    draw();
  };

  const scrollToProgress = (progress: 0 | 1) => {
    const top = scene.getBoundingClientRect().top + window.scrollY - getHeaderHeight();
    window.scrollTo({ top: top + progress * (scene.offsetHeight - getFrameHeight()) });
  };

  window.addEventListener('scroll', scheduleDraw, { passive: true, signal });
  window.addEventListener('resize', update, { signal });
  window.addEventListener('pagehide', () => isPinned() && saveScroll(), { signal });
  wide.addEventListener('change', update, { signal });
  reducedMotion.addEventListener('change', update, { signal });
  // 아직 보이지 않는 카드나 이미 사라진 히어로에 초점이 가면 그것이 보이는 끝으로 옮긴다.
  // 마우스로 누를 때도 초점이 가는데, 그때 옮기면 손을 떼기 전에 버튼이 자리를 벗어나 클릭이 사라진다.
  const revealOnFocus = (area: HTMLElement | null, progress: 0 | 1) =>
    area?.addEventListener(
      'focusin',
      ({ target }) => {
        if (!isPinned() || getProgress() === progress) return;
        if (target instanceof Element && target.matches(':focus-visible')) scrollToProgress(progress);
      },
      { signal }
    );
  revealOnFocus(works, 1);
  revealOnFocus(query('.scene-hero'), 0);
  // 장면 끝은 작업물 뒤에 있어, 여기서 Tab을 이으면 카드를 모두 지나친다.
  end.addEventListener('focus', () => works.focus({ preventScroll: true }), { signal });

  // 핀을 걸면 높이가 달라져 브라우저가 되돌린 위치도 밀린다. 새로고침이면 떠날 때의 위치로 맞추고,
  // #works로 막 도착했으면 격자가 다 보이는 장면 끝으로 옮긴다.
  const savedScroll = takeSavedScroll();
  const hasArrivedAtWorks =
    window.location.hash === `#${WORKS_ID}` && Math.abs(works.getBoundingClientRect().top - getHeaderHeight()) < 2;
  update();
  if (isPinned() && savedScroll !== null) window.scrollTo({ top: savedScroll });
  else if (isPinned() && hasArrivedAtWorks) scrollToProgress(1);

  // 사물이 떠오르는 중이거나 서체가 바뀌기 전에 잰 자리는 어긋나므로 끝난 뒤 다시 잰다.
  void Promise.allSettled(scene.getAnimations({ subtree: true }).map(({ finished }) => finished)).then(remeasure);
  void document.fonts.ready.then(() => {
    if (!signal.aborted) update();
  });

  return () => {
    controller.abort();
    window.cancelAnimationFrame(frameId);
    reset();
  };
};

export function HomeScene({ hero, works }: HomeSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => (sceneRef.current ? createPinnedScene(sceneRef.current) : undefined), []);

  return (
    <div ref={sceneRef} className='scene'>
      <div className='scene-frame'>
        {hero}
        {works}
      </div>
      <span className='scene-end' aria-hidden='true' />
    </div>
  );
}
