import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it } from 'vitest';

import { getAllFeatures } from '@/data/portfolio';

import { FeatureBlueprint, Illustration } from './Illustration';

const idsIn = (html: string) => Array.from(html.matchAll(/\bid="([^"]+)"/g), ([, id]) => id);
const referencesIn = (html: string) =>
  Array.from(html.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g), ([, url, href]) => url ?? href);

describe('Illustration', () => {
  it('모든 작업물에 인라인 설계도가 있다', () => {
    for (const { slug } of getAllFeatures()) {
      const html = renderToStaticMarkup(<FeatureBlueprint slug={slug} />);

      expect(html, slug).toContain('<svg');
      expect(html, slug).toContain('aria-hidden="true"');
      expect(html, slug).toContain('var(--ill-');
    }
  });

  it('여러 그림과 같은 그림의 사본을 함께 넣어도 id와 참조가 섞이지 않는다', () => {
    const html = renderToStaticMarkup(
      <>
        <Illustration name='iso2-search' />
        <Illustration name='iso2-search' instance='copy' />
        <Illustration name='iso2-hotel' />
      </>
    );
    const ids = idsIn(html);

    expect(new Set(ids).size).toBe(ids.length);
    for (const reference of referencesIn(html)) expect(ids).toContain(reference);
  });
});
