import { readFileSync } from 'node:fs';
import path from 'node:path';

import { cn } from '@/lib/utils';

const ILLUSTRATION_DIRECTORY = path.join(process.cwd(), 'src/assets/illustrations');

const FEATURE_ART_KEYS = {
  dasijang: 'dasijang',
  pickeat: 'pickeat',
  'codi-harness-dx-platform': 'harness',
  'hotel-reservation-platform': 'hotel',
  'integrated-reservation-platform': 'event',
  'hipass-b2b-platform': 'flower',
  'integrated-sso-server': 'sso',
  'blackstone-belleforet-resort': 'resort',
  'the-siena-golf-reservation': 'golf',
  'hanmaum-science-institute': 'search'
} as const;

export type FeatureArtKey = (typeof FEATURE_ART_KEYS)[keyof typeof FEATURE_ART_KEYS];
/** 다시장과 pickEat에는 메인 무대의 사물 그림이 없다. */
type ObjectArtKey = Exclude<FeatureArtKey, 'dasijang' | 'pickeat'>;
export type IllustrationName = `blueprint-${FeatureArtKey}` | `iso2-${ObjectArtKey}`;

interface IllustrationProps {
  name: IllustrationName;
  /** 한 화면에 같은 그림을 두 번 넣을 때 id를 가르는 이름 */
  instance?: string;
  className?: string;
}

/**
 * 테마 색(`--ill-*`)이 그림 안까지 닿도록 SVG를 인라인으로 넣는다.
 * 그림끼리 그라디언트 id가 겹치면 색이 섞이므로 id와 참조 앞에 그림 이름을 붙인다.
 */
const loadIllustration = (name: IllustrationName, instance?: string): string => {
  const prefix = instance ? `${name}-${instance}` : name;

  return readFileSync(path.join(ILLUSTRATION_DIRECTORY, `${name}.svg`), 'utf8')
    .trim()
    .replace(/\bid="([^"]+)"/g, `id="${prefix}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${prefix}-$1"`)
    .replace('<svg', '<svg aria-hidden="true" focusable="false"');
};

export function Illustration({ name, instance, className }: IllustrationProps) {
  return (
    <span
      className={cn('block [&>svg]:block [&>svg]:h-auto [&>svg]:w-full', className)}
      dangerouslySetInnerHTML={{ __html: loadIllustration(name, instance) }}
    />
  );
}

export const getFeatureArtKey = (slug: string): FeatureArtKey | null =>
  slug in FEATURE_ART_KEYS ? FEATURE_ART_KEYS[slug as keyof typeof FEATURE_ART_KEYS] : null;

export const hasObjectIllustration = (key: FeatureArtKey): key is ObjectArtKey =>
  key !== 'dasijang' && key !== 'pickeat';

interface FeatureBlueprintProps {
  slug: string;
  instance?: string;
  className?: string;
}

export function FeatureBlueprint({ slug, instance, className }: FeatureBlueprintProps) {
  const key = getFeatureArtKey(slug);
  if (!key) return null;

  return (
    <Illustration
      name={`blueprint-${key}`}
      instance={instance}
      className={cn('overflow-hidden rounded-art bg-(--ill-bg)', className)}
    />
  );
}
