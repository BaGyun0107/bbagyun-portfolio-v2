'use client';

import type { ComponentProps, MouseEvent } from 'react';

interface HashLinkProps extends Omit<ComponentProps<'a'>, 'href' | 'onClick'> {
  href: `#${string}`;
}

/**
 * 같은 화면의 한 곳으로 가는 링크다. 브라우저에 그대로 맡기면 Next.js가 모르는 방문 기록이 남아,
 * 다른 화면에 갔다가 뒤로 왔을 때 주소만 바뀌고 화면은 그대로다.
 */
export function HashLink({ href, ...props }: HashLinkProps) {
  const handleClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, '', href);
    target.scrollIntoView();
    // 다음 Tab이 링크 옆이 아니라 도착한 곳에서 이어지게 한다.
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };

  return <a href={href} onClick={handleClick} {...props} />;
}
