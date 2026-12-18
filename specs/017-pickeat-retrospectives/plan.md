# Implementation Plan: pickEat 작업물과 회고 1~5편

**Branch** `feat/venture-retrospective-series` | **Date** 2026-12-18 | **Spec** [spec.md](spec.md)

## Summary

016에서 도입한 데이터 구조와 공개 화면을 이용해 pickEat 작업물과 연결 회고를 배치한다. 017과 018의 연재 경계를 함께 검증해 한 PR로 제안한다.

## Technical Context

- 승인 문안의 제목, 소유권, 기간과 결과를 보존한다. 내부 편집 메모를 제거하고 기존 화면의 섹션에 맞춘다.
- 저장소에 기록하는 시각 자료는 없다.
- 저장소와 런타임의 기존 의존성을 유지한다.

## Constitution Check

| Principle | Verdict | Evidence |
| --- | --- | --- |
| 근거와 승인 | pass | 비공개 최종 승인 기록과 화면 공개 결정 확인. |
| 기존 책임 재사용 | pass | 016 회고 조회, 작업물 구조화 상세, 링크 및 내비게이션 재사용. |
| 독립 검토와 검증 | planned | 앱 단위 검사와 017·018 공동 브라우저 검증 후 독립 리뷰. |

## Project Structure

문서는 이 기능 디렉터리에, 콘텐츠와 화면 자산은 `apps/front/src/data/portfolio` 및 `apps/front/public`에 둔다. 브라우저 테스트는 `apps/front/e2e`에 둔다.

## Change Map

| 파일 | 변경 |
| --- | --- |
| 작업물 seed 및 상세 매핑 | pickEat 카드와 구조화 상세, 관련 작업물 링크 등록. |
| 연재 seed | 1~5편 원문과 편·시기·작업물 연결 등록. |
| 회고 데이터 및 브라우저 검사 | 빈 출시 집합을 전제로 하던 검사를 운영 연재 확인으로 갱신하고 합성 빈 상태 계약을 유지. |
| 작업물 이미지 | v1·v2 화면 가용성에 따라 텍스트로 구성. |

## Skipped Artifacts

- research.md, data-model.md, contracts, quickstart.md — 인터뷰와 016 설계가 방향을 확정했다. 기존 타입·라우트·사용 흐름과 구동 명령을 재사용한다.

## Delegation

- Subagent decision: 코디네이터가 비공개 승인 자료에서 문안을 옮긴다. 변경분 독립 검토는 승인된 공개 문안과 작업 트리 범위로 Orca 리뷰에 맡긴다.
