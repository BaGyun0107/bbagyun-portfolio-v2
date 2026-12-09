import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { toRenderedMarkdownSource } from '@/lib/markdown-source';

export type BodyImageScan = {
  /** 인라인 문법(`![대체 텍스트](src)`)으로 쓴 이미지. 화면에 나오는 값이고 본문 순서다 */
  inlineImages: { alt: string; src: string }[];
  /** 정의가 있어 화면에 그림으로 나오는 참조형 이미지(전체·빈·짧은 참조형)가 있다 */
  hasReferenceImage: boolean;
  hasHtmlImage: boolean;
};

type MarkdownNode = {
  type: string;
  url?: string;
  alt?: string | null;
  value?: string;
  children?: MarkdownNode[];
};

const HTML_IMAGE_PATTERN = /<img\b/i;

/**
 * 본문 Markdown에서 그림과 그 문법을 찾는다.
 * 정규식은 짧은 참조형, 대괄호가 든 대체 텍스트, 꺾쇠로 감싼 src를 놓치므로 화면(`MarkdownViewer`)과 같은
 * parser로, 화면이 parser에 넘기는 것과 같은 본문(`toRenderedMarkdownSource`)을 읽는다.
 * 코드 안의 이미지 문법과 정의가 없는 참조형은 화면에 그림으로 나오지 않아 세지 않는다.
 */
export const scanBodyImages = (content: string): BodyImageScan => {
  const scan: BodyImageScan = { inlineImages: [], hasReferenceImage: false, hasHtmlImage: false };

  const visit = (node: MarkdownNode): void => {
    if (node.type === 'image') scan.inlineImages.push({ alt: node.alt ?? '', src: node.url ?? '' });
    if (node.type === 'imageReference') scan.hasReferenceImage = true;
    if (node.type === 'html' && HTML_IMAGE_PATTERN.test(node.value ?? '')) scan.hasHtmlImage = true;

    node.children?.forEach(visit);
  };

  // react-markdown은 parser를 따로 내보내지 않는다. 그리지 않고 구문 트리만 읽으려고 함수로 부른다.
  Markdown({ children: toRenderedMarkdownSource(content), remarkPlugins: [remarkGfm, () => visit] });

  return scan;
};
