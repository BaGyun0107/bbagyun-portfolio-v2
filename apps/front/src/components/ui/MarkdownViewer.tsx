import Link from 'next/link';

import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

import { rehypeHeadingIds } from '@/lib/markdown-headings';
import { toRenderedMarkdownSource } from '@/lib/markdown-source';
import { cn } from '@/lib/utils';

interface MarkdownViewerProps {
  content: string;
  className?: string;
}

const components: Components = {
  a: ({ href, children }) =>
    href?.startsWith('/') || href?.startsWith('#') ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} target='_blank' rel='noopener noreferrer'>
        {children}
        <span className='sr-only'> (새 창에서 열림)</span>
      </a>
    ),
  // 원본 크기를 알 수 없는 글 이미지라 next/image의 고정 크기를 쓸 수 없다.
  img: ({ src, alt }) => (
    <figure>
      <img src={src} alt={alt} loading='lazy' className='w-full rounded-lg border' />
      {alt ? <figcaption className='mt-2 text-[13px] text-muted-foreground'>{alt}</figcaption> : null}
    </figure>
  )
};

export function MarkdownViewer({ content, className }: MarkdownViewerProps) {
  return (
    <div className={cn('reading', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, rehypeHeadingIds]}
        components={components}
      >
        {toRenderedMarkdownSource(content)}
      </ReactMarkdown>
    </div>
  );
}
