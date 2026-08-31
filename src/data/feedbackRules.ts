import { DUAL_VARIABLE_MESSAGE } from '../lib/dispersalEngine'

export type FeedbackSituation =
  | 'shapeMismatch'
  | 'dualChange'
  | 'distanceOnly'
  | 'explosionWording'
  | 'overgeneralization'
  | 'goodEvidence'

export const feedbackRules: Record<FeedbackSituation, string> = {
  shapeMismatch:
    '씨앗의 모양 단서를 다시 보고 알맞은 이동 방식을 골라 보세요.',
  dualChange: DUAL_VARIABLE_MESSAGE,
  distanceOnly:
    '가장 멀리 간 씨앗뿐 아니라 어느 곳에 모였는지도 살펴보세요.',
  explosionWording:
    '이 앱에서는 꼬투리가 튕기는 힘으로 씨앗이 이동한다고 말해요.',
  overgeneralization:
    '이 결과는 이 가상 씨앗과 조건에서 관찰한 결과예요.',
  goodEvidence:
    '씨앗의 모양, 이동 방식, 거리와 분포를 함께 근거로 설명했어요.',
}

export function getFeedback(situation: FeedbackSituation): string {
  return feedbackRules[situation]
}
