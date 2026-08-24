# 씨앗 이동 전략실

초등 3~4학년 과학 학습을 위한 브라우저 기반 시뮬레이션입니다. 씨앗의 모양과 이동 방식을 관찰하고, 한 가지 조건만 바꾸어 결과를 비교한 뒤, 하류 습지에 도착할 전략을 근거 문장으로 설명합니다.

## 공개 주소

- GitHub Pages: https://wbmaker2.github.io/seed-dispersal-strategy-lab/

## 학습 흐름

1. 씨앗 도감에서 모양 단서를 확인하고 이동 방식을 맞춥니다.
2. 미션 1~4에서 단서 → 예측 → 조건 설정 → 실행 순서로 탐구합니다.
3. 조건을 바꾸어 최소 두 번 실행하고 거리·분포·도착 지대를 비교합니다.
4. 미션 5에서 씨앗·이동 방식을 선택하고 관찰 결과에 맞는 근거 문장 네 개를 완성합니다.
5. 보고서를 브라우저 세션에 저장하거나 텍스트로 복사합니다.

## 개발 환경

- Node.js 22 (`.nvmrc`)
- Vite + React + TypeScript
- Vitest + Testing Library

```bash
npm ci
npm run dev
```

## 검증 명령

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run check
```

`npm run test:coverage`는 Vitest 커버리지 리포트를 생성합니다.

`main` 브랜치에 푸시하면 GitHub Actions가 품질 검사를 다시 실행한 뒤 GitHub Pages에 `dist` 결과를 배포합니다. 정적 호스팅에서 내부 화면을 새로고침해도 유지되도록 해시 기반 경로를 사용합니다.

## 저장 및 개인정보 경계

로그인·서버·실명 수집은 사용하지 않습니다. 전략 보고서는 현재 브라우저의 `sessionStorage`에만 저장되며 탭 세션이 끝나면 사라질 수 있습니다. 외부 공유가 필요하면 보고서 복사 버튼을 사용합니다.

## 문서

- 개선 계획: `docs/superpowers/plans/2026-08-22-seed-dispersal-strategy-lab-improvements.md`
- 설계 문서: `docs/superpowers/specs/2026-08-07-seed-dispersal-strategy-lab-design.md`
- MVP 요구사항: `2026-08-07-seed-dispersal-strategy-lab-mvp.md`
