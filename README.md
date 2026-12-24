# 이사 견적 전화 전에

GenRank 개발 트랙 작품. 이사 견적 전화를 돌리기 전에, 전국 1위 이사업체가 우리 동네 AI 답변에서는 몇 번 나왔는지 확인하고 전화 순서 3곳·견적 질문지 카드 PNG·이사 체크리스트 .ics를 받아 간다.

## 데이터 — GenRank.com API
- 출처: GenRank.com 이삿짐센터(services-logistics-moving). 화면 핵심 결과(지역별 언급 횟수, 전화 순서, 전국/지역 겹침)는 GenRank.com API 응답으로 만든다.
- 사용한 GenRank.com API 경로:
  - `GET /api/v2/categories/services-logistics-moving/questions?language=ko`
  - `GET /api/v2/questions/{slug}/results?language=ko`
- 수집 스크립트: `collect_moving.py`. 키는 환경변수 `GENRANK_API_KEY`로만 읽고 코드·파일·저장소에 적지 않는다. 실행: `GENRANK_API_KEY=<환경변수> python3 collect_moving.py`
- 구조: API 응답을 저장해 두고(data.js) 화면은 저장된 응답으로 결과를 만든다. 새 주 측정이 나오면 수집 스크립트를 다시 돌려 data.js를 갱신한다(주간 갱신). 원본 응답 번들 data-raw.json은 저장소에 올리지 않는다(.gitignore).
- 측정 주: 2026-12-20 (2026-52주). 지역마다 GenRank 원본 페이지 링크를 화면과 정적 페이지에 붙였다.
- 전국 순위: 전국 질문 8개 기준. 지역 언급: "{지역} 이삿짐센터 추천해 줘" 답변 최대 24개 기준.
- GenRank는 32개 지역을 따로 측정한다. 현재 수록은 검증 완료 5개 지역(순천·창원·의정부·여수·포항) 각 상위 30행이며, 수집 스크립트 실행 시 지역 전체로 재생성된다.
- 언급 횟수는 품질 순위가 아니다. 화면·카드·정적 페이지에 명시.
- 업체 아닌 엔티티(네이버 지도·카카오맵·교차로 등)는 전화 순서에서 제외하고 뺀 항목을 표시.
- 같은 업체로 보이는 분리 엔티티(영구크린/영구이사 등)는 합산하지 않고 따로 표시.

## 전화 순서 규칙
업체 아닌 항목 제외 → 지역 답변 언급 횟수 많은 순 → 동점이면 GenRank 점수 순. 상위 3곳.
(API 재생성본에서는 행 세 번째 값이 평균 등장 순위이며, 그 경우 동점은 평균 등장 순위가 앞선 순으로 바꾼다.)

## 실행·검산
- 정적 파일만으로 동작: index.html 열기.
- 검산: `node tests/engine.test.js` (20건, 직접 만든 사례)
- 지역 정적 페이지 재생성: `node generate.js`
- 데이터 갱신: 위 collect_moving.py 실행 후 NON_COMPANY·SPLIT_GROUPS를 이어 붙이고 테스트 재실행.

## 만든 사람
dalreani · AI 코딩 도구 Muse 개발 보조
