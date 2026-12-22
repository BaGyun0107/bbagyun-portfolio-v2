import { NotFoundMessage } from '@/components/layout/NotFoundMessage';

/** 작업물이나 글의 주소는 맞지만 해당 기록이 없을 때 보인다. */
export default function PublicNotFound() {
  return <NotFoundMessage />;
}
