import type { Metadata } from 'next';

export const SITE_URL = 'https://bbagyun.com';
export const CONTACT_EMAIL = 'pus1789@gmail.com';
export const GITHUB_URL = 'https://github.com/BaGyun0107';

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
}

/** 하위 페이지의 `openGraph`는 상위 값을 통째로 덮으므로 필요한 값을 매번 함께 만든다. */
export const createPageMetadata = ({ title, description, path }: PageMetadataInput): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'website', locale: 'ko_KR' },
  twitter: { card: 'summary_large_image', title, description }
});
