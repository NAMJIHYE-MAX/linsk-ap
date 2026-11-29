# 글로벌미래도시연구소 홈페이지 시안

Global Future City Research Institute — 국문·영문 홈페이지 시안
공개 주소: https://books.linsk.co.kr/hyedo/

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 전체 페이지 (한 파일에 스타일·스크립트 포함) |
| `favicon.svg` | 브라우저 탭 아이콘 (로고 심볼) |
| `assets/jihye-nam.jpg` | 대표이사 겸 연구소장 프로필 사진 (기존 프로필 이미지 크롭) |

외부 라이브러리 없이 정적 파일만으로 동작합니다. GitHub Pages(`main` 브랜치 루트)에 그대로 배포됩니다.

## 국문·영문 전환

같은 요소에 `data-ko` / `data-en` 속성으로 두 언어 문장을 함께 넣고, 우상단 KO·EN 버튼이
`innerHTML`을 바꿔 끼웁니다. 선택한 언어는 브라우저에 저장(`localStorage: hyedo_lang`)됩니다.

```html
<h2 data-ko="연구소 소개" data-en="About the Institute">연구소 소개</h2>
```

입력창 안내문은 `data-ph-ko` / `data-ph-en`, 문서 제목은 스크립트에서 언어별로 바꿉니다.
새 문장을 넣을 때 `data-ko`만 넣으면 영문 전환 시 이전 문장이 남으므로 반드시 두 속성을 함께 넣습니다.

## 확인 후 업데이트할 항목

페이지에서 `[확인 후 업데이트 예정]` / `[To be updated]` 로 표시된 곳입니다.

1. About 개요표의 **소재지**
2. Contact의 **이메일·전화·주소·사업자등록번호**
3. Footer의 **사업자등록번호·주소**
4. People의 **김동욱(공동연구 및 사업화 담당) 학력·경력 프로필**
5. Contact 문의 양식 — 현재 시안이므로 실제 전송되지 않습니다(제출 시 안내 문구만 표시).
   정식 오픈 시 폼 백엔드(예: Formspree, Google Forms)나 메일 링크로 연결해야 합니다.

상단 DRAFT 띠는 시안임을 알리는 표시입니다. 정식 오픈 때 `index.html`의 `<div class="draftbar">` 블록을 지우면 됩니다.

검색 노출은 시안 단계라 막아 두었습니다. `<head>`의 `<meta name="robots" content="noindex, nofollow">` 한 줄을 지우면 검색엔진에 노출됩니다.

## 표기 원칙 (수정 시 지켜 주세요)

- 연구소는 **(주)혜도씨앤씨 부설** 연구소이며(국문 `(주)혜도씨앤씨 부설` / 영문 `Affiliated with HYEDO C&C Co., Ltd.`), 정부 공인 기업부설연구소가 아닙니다. 이 문구는 About·Footer·JSON-LD(`parentOrganization: HYEDO C&C Co., Ltd.`)에 유지합니다.
- `혜도` · `HYEDO` 는 **연구소 명칭으로는 쓰지 않습니다**(구 명칭). 소속 법인 표기로만 `(주)혜도씨앤씨` / `HYEDO C&C Co., Ltd.`를 씁니다.
- 연구소명은 국문 **글로벌미래도시연구소**, 영문 **Global Future City Research Institute**, 배지·서브 문구는 **GLOBAL URBAN FUTURES**로 통일합니다(2026-11-29 확정).
- 논문·저서는 **대표이사 겸 연구소장 개인 연구실적(설립 이전)** 과 **연구소 설립 이후 성과(2026.12~)** 로 나누어 표기합니다. 설립 이전 실적을 연구소 성과로 옮겨 적지 않습니다.
- 확인되지 않은 협력기관·연구실적·법인정보를 채워 넣지 않습니다. 확정된 뒤에 해당 자리에만 기입합니다.
- 2027년 과제는 "착수 예정"으로 표시하며, 수주·협약이 끝나기 전에는 "진행 중"으로 바꾸지 않습니다.

## 미리보기 스크린샷

`downloads/hyedo_institute/screenshots/` 에 데스크톱(1440px)·모바일(390px) 국문·영문 캡처가 있습니다.

## 2026-11-30 소속 법인 수정 (대표 지시)

- 소속 법인: `(주)린스크 부설` / `Affiliated with LINSK Inc.` → **`(주)혜도씨앤씨 부설` / `Affiliated with HYEDO C&C Co., Ltd.`**
- 반영 위치: meta description, JSON-LD `parentOrganization`, 히어로 아이브로, About 본문·개요표, 표시 기준 안내, 문의처 안내, Footer
- 연구소 이름(`글로벌미래도시연구소` / `Global Future City Research Institute`)은 그대로 유지

## 2026-11-29 소속·트랙 표기 수정

- 히어로 패널 지표: `07 Research Areas` → **`05` + `핵심 연구분야` / `Core Tracks`** (본문 `5대 핵심 + 4 연계`와 정합)
- 소속 표기: `소속 법인 산하 사내 연구소` → **`(주)린스크 부설` / `Affiliated with LINSK Inc.`** (히어로 아이브로, About 본문·개요표, 표시 기준 안내, meta description, Footer, 문의처 안내) — 2026-11-30에 `(주)혜도씨앤씨 부설`로 정정
- JSON-LD: `ResearchOrganization`에 `parentOrganization` **`LINSK Inc.`** 추가 — 2026-11-30에 `HYEDO C&C Co., Ltd.`로 정정

## 2026-11-28 직함·연구분야 수정

- 남지혜: `연구소장` → **`대표이사 겸 연구소장` / `Director & CEO`**
- 김동욱: `연구원 · 공동연구 및 사업화 담당` → **`공동연구 및 사업화 담당`**(연구원 직함 제거)
- 두 사람을 **연구전담요원으로 표기하지 않음**: About 개요표에 `연구전담요원 — 미확정` 행 추가, 표시 기준 안내 박스에 미인정 문구 추가
- Research 섹션: `7대 핵심 연구분야` → **`5대 핵심 연구분야`**(도시브랜딩 / 외국인 주거 / 건설기업 경영사례 / 가족기업 승계 / 부동산 자산관리) + **연계 영역 4개(L1~L4)** 그리드로 재편
- 히어로 버튼 문구도 `5대 핵심 연구분야 보기`로 변경
