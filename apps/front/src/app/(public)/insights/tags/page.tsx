import Link from 'next/link';

import { toInsightRecord } from '@/components/insights/to-insight-record';
import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { MonthlyRecordList } from '@/components/reading/MonthlyRecordList';
import { TextLink } from '@/components/reading/TextLink';
import { getInsightTags, getInsightsByTag } from '@/data/portfolio';
import { getInitialConsonant } from '@/lib/initial-consonant';
import { createPageMetadata } from '@/lib/site';

const LEAD = '관심 있는 주제의 태그를 선택해보세요.';

export const metadata = createPageMetadata({ title: '태그', description: LEAD, path: '/insights/tags' });

const toTagHref = (tag: string) => `/insights/tags?tag=${encodeURIComponent(tag)}`;

const groupTagsByInitial = () => {
  const groups = new Map<string, ReturnType<typeof getInsightTags>>();
  for (const entry of getInsightTags()) {
    const initial = getInitialConsonant(entry.tag);
    groups.set(initial, [...(groups.get(initial) ?? []), entry]);
  }

  return [...groups].sort(([left], [right]) => left.localeCompare(right, 'ko'));
};

export default async function InsightsTagsPage(props: { searchParams: Promise<{ tag?: string | string[] }> }) {
  const { tag } = await props.searchParams;
  const currentTag = Array.isArray(tag) ? tag[0] : tag;

  if (currentTag) {
    const insights = getInsightsByTag(currentTag);

    return (
      <>
        <PageHeader
          title={
            <>
              {currentTag} <span className='font-medium text-muted-foreground'>{insights.length}편</span>
            </>
          }
        >
          <p className='mt-6 text-[15px]'>
            <TextLink href='/insights/tags'>모든 태그 보기</TextLink>
          </p>
        </PageHeader>
        <div className='wrap pb-20 tablet:pb-28'>
          {insights.length > 0 ? (
            <MonthlyRecordList records={insights.map(toInsightRecord)} />
          ) : (
            <p className='border-t pt-7 text-muted-foreground'>해당 태그의 게시물이 존재하지 않습니다.</p>
          )}
        </div>
        <ContactBand />
      </>
    );
  }

  return (
    <>
      <PageHeader title='태그' lead={LEAD}>
        <p className='mt-6 text-[15px]'>
          <TextLink href='/insights'>인사이트 목록</TextLink>
        </p>
      </PageHeader>
      <div className='wrap grid gap-7 pb-20 tablet:pb-28'>
        {groupTagsByInitial().map(([initial, tags]) => (
          <div key={initial} className='grid gap-3 border-t pt-7 tablet:grid-cols-[120px_minmax(0,1fr)] tablet:gap-8'>
            <h2 className='text-[15px] font-semibold leading-normal'>{initial}</h2>
            <ul className='flex flex-wrap gap-x-7 gap-y-2'>
              {tags.map(({ tag: name, count }) => (
                <li key={name}>
                  <Link href={toTagHref(name)} className='text-lg font-medium hover:text-link'>
                    {name} <span className='text-[13px] font-normal text-muted-foreground'>{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <ContactBand />
    </>
  );
}
