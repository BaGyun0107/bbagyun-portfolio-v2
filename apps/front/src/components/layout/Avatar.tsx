import Image from 'next/image';

import { cn } from '@/lib/utils';

interface AvatarProps {
  /** 이름이 바로 옆에 있으면 비운다 */
  alt: string;
  className?: string;
}

/** 원본 사진에서 얼굴이 작아 원 안에 얼굴이 오도록 키우고 옮겨 보인다. */
export function Avatar({ alt, className }: AvatarProps) {
  return (
    <span className={cn('relative block shrink-0 overflow-hidden rounded-full bg-[#8fb4d0]', className)}>
      <Image
        src='/avatar.jpg'
        alt={alt}
        width={460}
        height={460}
        // 이미 작은 사진이라 변환 서버를 거치지 않는다. 변환이 멈추면 사진이 비어 보인다.
        unoptimized
        className='absolute -left-[83%] -top-[96%] h-auto w-[230%] max-w-none'
      />
    </span>
  );
}
