import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it } from 'vitest';

import { MarkdownViewer } from '@/components/ui/MarkdownViewer';
import { getAllInsights, getAllStudies } from '@/data/portfolio';

import { extractMarkdownHeadings } from './markdown-headings';

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

describe('본문 제목과 목차', () => {
  it('코드 블록 안의 ##은 제목으로 세지 않고 꾸밈 문자를 걷어 낸다', () => {
    expect(
      extractMarkdownHeadings('## 첫 `제목`\n\n```sh\n## 주석\n```\n\n### 작은 제목\n\n## **둘째** [글](/insights)\n')
    ).toEqual([
      { id: 'section-1', label: '첫 제목' },
      { id: 'section-2', label: '둘째 글' }
    ]);
  });

  it.each([...getAllInsights(), ...getAllStudies()].map(({ slug, content }) => [slug, content ?? ''] as const))(
    '%s의 목차가 본문에 그려진 큰 제목과 순서까지 같다',
    (_slug, content) => {
      const html = renderToStaticMarkup(<MarkdownViewer content={content} />);
      const rendered = Array.from(html.matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g), ([, id, label]) => ({
        id,
        label: decode(label)
      }));

      expect(extractMarkdownHeadings(content)).toEqual(rendered);
    }
  );
});
