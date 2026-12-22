/**
 * 태그 화면만 요청할 때 만들어지므로 로딩 화면은 여기에만 둔다.
 * 공개 레이아웃 전체에 두면 미리 만든 페이지도 스크립트가 돌기 전에는 로딩 화면만 보인다.
 */
export default function TagsLoading() {
  return (
    <p role='status' className='wrap min-h-[60vh] pt-20 text-muted-foreground'>
      태그를 불러오는 중입니다.
    </p>
  );
}
