const BOLD_PATTERN = /(^|[^\\])\*\*(?=\S)(.*?\S)\*\*/g;

/**
 * 화면(`MarkdownViewer`)이 parser에 넘기는 본문을 만든다. 굵은 글씨 표시(`**`) 앞뒤에 띄어쓰기를 넣는다.
 * 띄어쓰기가 참조 이름이나 대체 텍스트를 바꿀 수 있으므로, 화면에 나오는 것을 검사하는 코드도 이 함수를 거친 본문을 읽는다.
 */
export const toRenderedMarkdownSource = (content: string | null | undefined): string =>
  content?.replace(BOLD_PATTERN, '$1 **$2** ') || '';
