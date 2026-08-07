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
    date: '구현일',
    body: '바람·물·동물·탄성 꼬투리 5개 미션 추가',
  },
  {
    date: '개선일',
    body: '거리·분포 구분 피드백과 탄성 꼬투리 안전 문구 보강',
  },
  {
    date: '개선일',
    body: 'gi-pulse 단계 안내·모바일·키보드 접근성 개선',
  },
]
