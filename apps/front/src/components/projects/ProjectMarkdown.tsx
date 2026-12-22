import Link from 'next/link';
import { Children, type ReactNode } from 'react';

import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ProjectMarkdownProps {
  content: string;
}

const getLinkLabel = (children: ReactNode): string =>
  Children.toArray(children)
    .map((child) => (typeof child === 'string' || typeof child === 'number' ? String(child) : ''))
    .join('')
    .trim() || '외부 링크';

const components: Components = {
  a: ({ children, href }) => {
    if (href?.startsWith('/')) return <Link href={href}>{children}</Link>;

    return (
      <a
        href={href}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={`${getLinkLabel(children)} (새 창에서 열림)`}
      >
        {children}
      </a>
    );
  }
};

export function ProjectMarkdown({ content }: ProjectMarkdownProps) {
  return (
    <div className='reading'>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
