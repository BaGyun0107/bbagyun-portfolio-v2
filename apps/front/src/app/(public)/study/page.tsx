import { ContactBand } from '@/components/layout/ContactBand';
import { PageHeader } from '@/components/layout/PageHeader';
import { MonthlyRecordList, type MonthlyRecord } from '@/components/reading/MonthlyRecordList';
import { getAllStudies, type StudyDto } from '@/data/portfolio';
import { formatKoreanPeriod } from '@/lib/format-date';
import { createPageMetadata } from '@/lib/site';

const LEAD = '새로운 기술, 아키텍처, CS 지식을 학습하며 정리한 개인적인 기록 공간입니다.';

export const metadata = createPageMetadata({ title: '공부', description: LEAD, path: '/study' });

/** `2026.04 (3주 ~ 4주)`에서 달은 묶음 제목으로, 괄호 안은 글 정보로 나눈다. */
const toStudyRecord = ({ slug, title, description, techStack, period = '' }: StudyDto): MonthlyRecord => {
  const [, month, detail] = period.match(/^(.*?)(?:\s*\(([^)]*)\))?$/) ?? [];

  return {
    href: `/study/${slug}`,
    title,
    description,
    details: [...techStack, ...(detail ? [detail] : [])],
    month: formatKoreanPeriod(month ?? '')
  };
};

export default function StudyPage() {
  return (
    <>
      <PageHeader title='공부' lead={LEAD} />
      <div className='wrap pb-20 tablet:pb-28'>
        <MonthlyRecordList records={getAllStudies().map(toStudyRecord)} />
      </div>
      <ContactBand />
    </>
  );
}
