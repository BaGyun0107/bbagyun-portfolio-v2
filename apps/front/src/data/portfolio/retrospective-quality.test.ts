import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { beforeAll, describe, expect, it } from 'vitest';

import * as labels from './insight-editorial-labels';

type SeedModule = {
  REAL_INSIGHT_SERIES: unknown[];
  REAL_RETROSPECTIVES: unknown[];
};

const loadOptionalModule = async <T>(relativePath: string): Promise<T | null> => {
  const moduleUrl = new URL(relativePath, import.meta.url);
  if (!existsSync(fileURLToPath(moduleUrl))) return null;

  return (await import(/* @vite-ignore */ moduleUrl.href)) as T;
};

const SOURCE_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const listProductionSources = (directory: string): string[] =>
  readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === '__fixtures__' ? [] : listProductionSources(path);
    if (!/\.tsx?$/.test(entry) || /\.test\.tsx?$/.test(entry)) return [];
    return [path];
  });

let seedModule: SeedModule | null = null;

beforeAll(async () => {
  seedModule = await loadOptionalModule<SeedModule>('./retrospectives.ts');
});

describe('인사이트 세 유형 계약', () => {
  it('유형 label은 사례형·탐구형·회고형 정확히 세 개다', () => {
    expect(labels.INSIGHT_TYPE_LABELS).toEqual({
      'project-case': '프로젝트 사례형',
      'technical-exploration': '기술 탐구형',
      retrospective: '회고형'
    });
  });

  it('글 머리·보관함·태그의 짧은 표시는 회고다', () => {
    expect((labels as Record<string, unknown>).RETROSPECTIVE_BADGE_LABEL).toBe('회고');
  });

  it('공개 연재와 회고 seed는 비어 있다', () => {
    expect(seedModule, '회고 seed 모듈이 아직 없습니다.').not.toBeNull();
    expect(seedModule?.REAL_INSIGHT_SERIES).toEqual([]);
    expect(seedModule?.REAL_RETROSPECTIVES).toEqual([]);
  });

  it('운영 코드는 시험 고정 데이터를 import하지 않는다', () => {
    const offenders = listProductionSources(SOURCE_ROOT).filter((path) =>
      readFileSync(path, 'utf8').includes('__fixtures__')
    );

    expect(offenders).toEqual([]);
  });
});
