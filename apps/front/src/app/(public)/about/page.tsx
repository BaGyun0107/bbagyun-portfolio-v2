import Link from 'next/link';

import { Avatar } from '@/components/layout/Avatar';
import { ContactBand } from '@/components/layout/ContactBand';
import { AUTHOR_NAME, getAuthorIntroduction } from '@/lib/author';
import { getCareerYear } from '@/lib/career';
import { createPageMetadata } from '@/lib/site';

const HEADING_CLASS = 'text-[clamp(1.5rem,2.2vw,1.875rem)] font-bold leading-[1.3] tracking-[-0.025em]';
const SPLIT_SECTION_CLASS =
  'wrap grid gap-x-12 gap-y-6 py-14 tablet:py-18 desktop:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]';

const WAYS = [
  {
    title: '요구사항의 목적을 함께 보는 개발자',
    body: '저의 역할은 주어진 기획을 그대로 코드로 옮기는 데서 끝나지 않는다고 생각합니다. 고객의 요구사항을 분석하는 과정에서 구현 복잡도나 운영 리스크가 보이면, 본래의 목적을 해치지 않는 범위에서 더 단순하고 안전한 대안을 제안하려고 합니다. 개발자의 시선에만 갇히지 않고 고객, 기획자, 동료와 대화하며 현실적인 합의점을 찾는 것을 중요하게 생각합니다.'
  },
  {
    title: '운영을 고려한 구조 설계',
    body: '당장의 기능 동작보다 운영 중 문제가 드러나는 지점을 먼저 생각합니다. 장애가 발생했을 때 원인을 추적할 수 있는지, 실패한 작업을 다시 처리할 수 있는지, 환경변수와 배포 권한이 명확히 분리되어 있는지 같은 기준을 설계 초기에 확인하려고 합니다. 최근에는 배포와 환경 관리가 개인의 기억에 의존하지 않도록 사내 하네스를 만들며, 팀이 같은 기준으로 개발하고 배포할 수 있는 흐름을 정리했습니다.'
  }
] as const;

const CAREER_ITEMS: { text: string; link?: { href: string; label: string } }[] = [
  {
    text: '7개 프로젝트 백엔드 개발 주도, 일부 프로젝트에서 PM/PL을 겸임하며 요구사항 정의부터 배포와 운영까지 수행',
    link: { href: '/projects', label: '작업물 보기' }
  },
  {
    text: 'NestJS 기반 SSO 통합 인증 서버 단독 설계와 구축, 초기 서비스 연동까지 적용',
    link: { href: '/projects/integrated-sso-server', label: '중앙 회원 관리와 인증 서버' }
  },
  { text: 'PG 연동(토스, 나이스페이) 결제와 정산 시스템 설계, 운영 중 확인된 결제와 정산 데이터 불일치 0건' },
  {
    text: 'MySQL FULLTEXT 기반 검색 최적화로 응답 시간 1500ms에서 400ms로 개선, 외부 API 통신 로그를 업무 DB에서 시스템 로그로 분리',
    link: { href: '/projects/hanmaum-science-institute', label: '법문검색 엔진' }
  },
  {
    text: 'Jenkins 기반 배포 환경을 GitHub Actions와 Infisical 중심의 사내 DX 하네스로 전환',
    link: { href: '/projects/codi-harness-dx-platform', label: '사내 DX 하네스 v2' }
  }
];

const STACK = [
  { field: 'Backend', skills: ['Node.js', 'Express', 'NestJS', 'PHP'] },
  { field: 'Frontend', skills: ['JavaScript', 'TypeScript', 'React'] },
  { field: 'Database', skills: ['MySQL', 'Prisma', 'Sequelize'] },
  { field: 'Infra & Cloud', skills: ['AWS', 'NHN Cloud', 'Cafe24', 'Gabia', 'Rocky Linux'] },
  {
    field: 'DevOps & Tools',
    skills: ['Jenkins', 'GitHub Actions', 'Infisical', 'PM2', 'Docker', 'Vercel', 'Socket.io']
  },
  { field: 'AI Tools', skills: ['Claude Code', 'Cursor'] }
] as const;

export const metadata = createPageMetadata({ title: '소개', description: getAuthorIntroduction(), path: '/about' });

export default function AboutPage() {
  const facts = [
    { term: '위치', description: '대한민국 서울' },
    { term: '경력', description: `${getCareerYear()}년 차` },
    { term: '상태', description: '새로운 기회 탐색 중' }
  ];

  return (
    <>
      <header className='wrap grid items-start gap-6 pb-16 pt-14 tablet:grid-cols-[112px_minmax(0,1fr)] tablet:gap-10 tablet:pt-20'>
        <Avatar alt={`${AUTHOR_NAME} 프로필 사진`} className='size-20 tablet:size-28' />
        <div className='min-w-0'>
          <h1 className='max-w-[16em] text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.15] tracking-[-0.03em]'>
            방향을 정하고 깊이를 더하는 개발자, <span className='whitespace-nowrap'>{AUTHOR_NAME}입니다.</span>
          </h1>
          <p className='mt-5 max-w-[40em] text-base leading-[1.75] text-muted-foreground tablet:text-lg'>
            {getAuthorIntroduction()} Node.js와 NestJS 기반의 서버 설계부터 React 기반 화면 구현까지 경험했지만, 강점은
            시스템 전체 흐름을 이해하고 안정적으로 운영될 수 있는 구조를 만드는 데 있습니다.
          </p>
          <dl className='mt-8 flex flex-wrap gap-x-12 gap-y-3 border-t pt-5'>
            {facts.map(({ term, description }) => (
              <div key={term}>
                <dt className='text-[13px] text-muted-foreground'>{term}</dt>
                <dd className='mt-1 font-semibold'>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section aria-labelledby='ways-title' className={SPLIT_SECTION_CLASS}>
        <h2 id='ways-title' className={HEADING_CLASS}>
          일하는 방식
        </h2>
        <div className='grid gap-6'>
          <div className='grid gap-8 tablet:grid-cols-2 tablet:gap-12'>
            {WAYS.map(({ title, body }) => (
              <div key={title}>
                <h3 className='text-xl font-bold leading-[1.45] tracking-[-0.015em]'>{title}</h3>
                <p className='mt-3 leading-[1.85] text-muted-foreground'>{body}</p>
              </div>
            ))}
          </div>
          <p className='border-t pt-6 text-[19px] font-medium leading-[1.6]'>
            제가 작성한 코드와 설계 방향에 책임을 갖고, 제품이 안정적으로 운영될 수 있는 구조를 만드는 개발자가 되고자
            합니다.
          </p>
        </div>
      </section>

      <section aria-labelledby='career-title' className={SPLIT_SECTION_CLASS}>
        <h2 id='career-title' className={HEADING_CLASS}>
          경력
        </h2>
        <div className='grid gap-5 tablet:grid-cols-[minmax(0,3fr)_minmax(0,6fr)] tablet:gap-10'>
          <div>
            <p className='text-[22px] font-bold leading-[1.4] tracking-[-0.02em]'>코디웍스</p>
            <p className='mt-0.5 text-[15px] text-muted-foreground'>Full Stack Developer</p>
            <p className='mt-2 text-[13px] text-muted-foreground'>2023년 4월 ~ 현재</p>
          </div>
          <div className='min-w-0'>
            <p className='leading-[1.85]'>
              백엔드 개발을 주도하고, 필요한 경우 프론트엔드와 운영 도구까지 함께 구현했습니다. 1인 백엔드 개발자로 여러
              프로젝트의 서버 구조, 외부 연동, 배포와 운영 흐름을 설계하고 개선했습니다.
            </p>
            <ul className='mt-6'>
              {CAREER_ITEMS.map(({ text, link }) => (
                <li key={text} className='grid justify-items-start gap-1 border-t py-4 text-[15px] leading-[1.7]'>
                  <span>{text}</span>
                  {link ? (
                    <Link href={link.href} className='text-[13px] text-link underline-offset-3 hover:underline'>
                      {link.label}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby='stack-title' className='wrap pb-20 pt-14 tablet:pb-28 tablet:pt-18'>
        <h2 id='stack-title' className={HEADING_CLASS}>
          기술 스택
        </h2>
        <dl className='mt-6 grid tablet:grid-cols-2 tablet:gap-x-12 desktop:grid-cols-3'>
          {STACK.map(({ field, skills }) => (
            <div key={field} className='border-t py-4'>
              <dt className='text-[13px] text-muted-foreground'>{field}</dt>
              <dd className='mt-1 font-mono text-sm leading-[1.7]'>{skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>
      <ContactBand />
    </>
  );
}
