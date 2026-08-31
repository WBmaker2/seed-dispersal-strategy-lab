export type ChangelogEntry = {
  date: string
  body: string
}

export const changelog: ChangelogEntry[] = [
  {
    date: '2026-08-07',
    body: '최초 MVP 설계: 씨앗 이동 방식과 분포 비교',
  },
  {
    date: '2026-08-22',
    body: '관찰 단계에 씨앗 단서를 연결하고, 미션을 두 번 실행해 비교하도록 개선',
  },
  {
    date: '2026-08-22',
    body: '근거 문장 네 개를 모두 직접 선택하고 관찰 결과와 맞춰야 제출하도록 개선',
  },
  {
    date: '2026-08-22',
    body: '진행 단계·잘못된 주소 복구·보고서 저장 보호·한국어 메타데이터 추가',
  },
  {
    date: '2026-08-22',
    body: '연구 질문 시각화, 현재 작업 CTA 강조, 모바일·지도 접근성 개선',
  },
  {
    date: '2026-08-24',
    body: 'GitHub Pages 공개 배포와 직접 링크에 안정적인 화면 이동 방식 적용',
  },
  {
    date: '2026-08-31',
    body: '모바일 근거 작성 화면 복구, 도감 단서 단계화, 학습자 문구·결과 안내·접근성 이름 개선',
  },
]
