const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
/** 초성 하나에 딸린 글자 수(중성 21 × 종성 28) */
const SYLLABLES_PER_INITIAL = 588;
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

/** 태그를 묶는 첫 글자. 한글은 초성, 나머지는 대문자로 돌려준다. */
export const getInitialConsonant = (text: string): string => {
  const code = text.charCodeAt(0);
  if (code >= HANGUL_START && code <= HANGUL_END) {
    return INITIALS[Math.floor((code - HANGUL_START) / SYLLABLES_PER_INITIAL)];
  }

  return text.charAt(0).toUpperCase();
};
