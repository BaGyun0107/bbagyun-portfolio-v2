export interface MarkdownHeading {
  id: string;
  label: string;
}

/** 본문의 n번째 큰 제목(h2)에 붙이는 주소. 목차와 본문이 같은 순번으로 만난다. */
export const getHeadingId = (index: number): string => `section-${index + 1}`;

const toPlainText = (markdown: string): string =>
  markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** 코드 블록 밖의 `##` 제목만 순서대로 모은다. */
export const extractMarkdownHeadings = (content: string): MarkdownHeading[] => {
  const headings: MarkdownHeading[] = [];
  let fence: string | null = null;

  for (const line of content.split('\n')) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    const text = fence ? undefined : line.match(/^## +(.+?)(?: +#+)? *$/)?.[1];
    if (text) headings.push({ id: getHeadingId(headings.length), label: toPlainText(text) });
  }

  return headings;
};

interface HtmlNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
}

/** 본문의 h2에 순번 주소를 붙이는 rehype plugin이다. */
export const rehypeHeadingIds = () => (tree: HtmlNode) => {
  let index = 0;
  const visit = (node: HtmlNode) => {
    if (node.tagName === 'h2') {
      node.properties = { ...node.properties, id: getHeadingId(index) };
      index += 1;
    }
    node.children?.forEach(visit);
  };
  visit(tree);
};
