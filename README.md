<p align="center">
  <img src="docs/images/readme-banner.png" alt="Fridge Dive! 배너 — 코발트와 옐로우의 잡지 표지 스타일 로고" width="100%">
</p>

<h1 align="center">Fridge Dive!</h1>

<p align="center"><b>쓰고 싶은 재료 하나에서 시작해, 질문 몇 개로 오늘의 요리를 찾는 잡지형 냉장고 파먹기</b></p>

<p align="center"><a href="https://sodam-wd.github.io/fridge-dive/"><b>▶ 지금 바로 열어 보기 — sodam-wd.github.io/fridge-dive</b></a></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-1.0.0-263FA0">
  <img alt="platform" src="https://img.shields.io/badge/platform-Web-F4D34F">
</p>

---

## 어떤 앱인가요?

냉장고 속 재료를 전부 등록할 필요가 없습니다. **오늘 꼭 쓰고 싶은 주재료**(감자·달걀·두부·김치처럼 요리의 주인공 재료)를 1~3개 고르면, 그 재료와 어울리는 요리를 만들 수 있는지 **한 페이지에 질문 하나씩** 물어보며 범위를 좁혀 갑니다. 마지막 페이지에는 지금 가진 재료로 **바로 만들 수 있는 요리**만 추천하고, 레시피는 네이버 검색으로 바로 찾아볼 수 있습니다.

- **잡지를 넘기듯** — 스크롤 없이 한 화면이 한 페이지이고, 오른쪽 아래 모서리를 잡아 종이처럼 휘어지게 넘깁니다.
- **재고 관리 없음** — 수량·유통기한 입력이나 로그인이 없습니다.
- **정직한 추천** — 필수 재료(양념 포함)가 모두 있다고 답한 요리만 "바로 만들 수 있는 요리"로 보여 줍니다. 재료가 하나만 부족한 요리는 별도 페이지에 나눠서 보여 줍니다.

<p align="center">
  <img src="docs/screenshots/cover.png" alt="표지 화면: VOL.08 FOOD DISCOVERY MAG. 스티커 머리글, Fridge Dive! 로고, 코발트 원 위의 닫힌 실버 냉장고, LET'S DIVE! 버튼" width="720">
</p>

## 사용 방법

웹 브라우저에서 접속하면 바로 실행됩니다. 설치는 필요 없습니다.

> 실행 링크: **https://sodam-wd.github.io/fridge-dive/**

### 1. 표지 — 시작하기
**LET'S DIVE!** 버튼을 누르거나, 오른쪽 아래 모서리를 잡고 왼쪽 위로 끌어 페이지를 넘깁니다. 짧게 끌다 놓으면 페이지가 제자리로 돌아갑니다.

<p align="center">
  <img src="docs/screenshots/curl.png" alt="오른쪽 아래 모서리를 끌어 종이가 휘어지며 넘어가는 실제 화면" width="720">
</p>

### 2. 주재료 고르기
검색하거나 목록(요리의 주인공 재료 36개, 화면 높이에 따라 한 페이지 9·6·3개)에서 오늘 쓰고 싶은 재료를 **1~3개** 고릅니다. 고른 재료는 아래 칩에서 다시 누르면 해제됩니다. 아무것도 고르지 않으면 다음으로 넘어가지 않습니다.

<p align="center">
  <img src="docs/screenshots/main.png" alt="주재료 페이지: 밑줄형 검색창, 번호가 붙은 목차형 재료 목록, 감자와 달걀이 선택된 상태" width="720">
</p>

### 3. 질문에 답하기
고른 주재료로 만들 수 있는 요리에 필요한 재료를 묻습니다. 지금 있는 재료를 **모두** 고르거나, 하나도 없으면 **해당 없음**을 고릅니다. 질문은 3번, 한 번에 2~4개 재료만 물어봅니다. 여러 요리에 공통으로 필요한 재료부터 묻고, 이전 답을 바꾸면 그 뒤의 질문이 다시 계산됩니다.

<p align="center">
  <img src="docs/screenshots/question-1.png" alt="질문 1 페이지: Better together! 제목, 오늘의 주재료 감자+달걀, 식용유 소금 양파 밥 선택지와 해당 없음" width="49%">
  <img src="docs/screenshots/question-2-branch.png" alt="첫 질문에 해당 없음을 고른 뒤 달라진 질문 2 페이지" width="49%">
</p>

### 4. 추천 결과 보기
**Your fridge, remixed!** 페이지에 바로 만들 수 있는 요리가 페이지당 2~3개씩 나옵니다. 주재료를 더 많이 쓰는 요리가 먼저 나옵니다. **레시피 찾아보기 ↗**를 누르면 새 탭에서 네이버 검색 결과가 열립니다. **추가 결과**로 다음 페이지를, **다시 시작**으로 처음부터 시작합니다.

<p align="center">
  <img src="docs/screenshots/results.png" alt="결과 페이지: 감자 오믈렛, 달걀 볶음밥, 참치전 노트 카드와 활용 재료, 레시피 찾아보기 링크" width="720">
</p>

결과 마지막에는 **재료 하나만 더 있으면** 만들 수 있는 요리를 부족한 재료와 함께 보여 줍니다. 만들 수 있는 요리가 없으면 그렇다고 알려 주고, **재료 수정**으로 주재료 페이지로 돌아갈 수 있습니다.

<p align="center">
  <img src="docs/screenshots/one-missing.png" alt="재료 하나만 더 있으면 페이지: 부족한 재료가 따로 표시된 요리" width="49%">
  <img src="docs/screenshots/results-empty.png" alt="만들 수 있는 요리가 없을 때 안내와 재료 수정 버튼" width="49%">
</p>

### 모바일
휴대폰에서는 화면 전체가 한 페이지가 되고, 작은 화면에서는 장식과 한 페이지에 보이는 항목 수를 줄여 글자가 잘리지 않게 합니다.

<p align="center">
  <img src="docs/screenshots/mobile-main.png" alt="모바일 주재료 페이지" width="30%">
  <img src="docs/screenshots/mobile-question.png" alt="모바일 질문 페이지" width="30%">
  <img src="docs/screenshots/mobile-results.png" alt="모바일 결과 페이지" width="30%">
</p>

## 접근성
- 모든 기능을 키보드(Tab, Enter, Space)와 화면의 버튼으로 사용할 수 있습니다. 페이지가 바뀌면 제목으로 포커스가 이동하고 스크린 리더용 알림이 나옵니다.
- 운영체제의 "동작 줄이기(reduced motion)" 설정을 켜면 페이지가 애니메이션 없이 바로 바뀝니다.
- 버튼 터치 영역은 44px 이상입니다.

## 데이터와 개인정보
- **저장하지 않습니다.** 고른 재료와 답은 열려 있는 탭의 메모리에만 있고, 새로고침하거나 탭을 닫으면 사라집니다. 쿠키·LocalStorage·서버 전송이 없습니다.
- **외부 통신은 하나뿐입니다.** "레시피 찾아보기 ↗"를 누를 때만 네이버 검색 페이지가 새 탭으로 열립니다(요리 이름만 검색어로 전달).
- 로그인, 분석 도구, 광고가 없습니다.
- 요리와 재료의 연결 데이터(요리 60개, 재료 63개)는 직접 작성했습니다. 레시피 본문은 들어 있지 않습니다.

## 기술 스택과 지원 환경
- React 19 · TypeScript · Vite 7, 정적 웹(GitHub Pages)
- 페이지 넘김은 외부 라이브러리 없이 직접 구현한 CSS/JS 모서리 접힘 효과입니다.
- 제목 글꼴: Jua(@fontsource/jua로 사이트 안에 포함, 외부 글꼴 서버 사용 안 함)
- 확인한 환경: 데스크톱 Chromium 브라우저에서 320×568, 390×844, 768×1024, 1366×768, 844×390(가로) 화면 크기로 전체 흐름을 테스트했습니다.

## 알려진 제한
- Safari, Firefox와 실제 iOS/Android 기기, 실제 화면 키보드에서는 아직 확인하지 않았습니다.
- 페이지 넘김은 3D 모델이 아닌 2D 접힘에 음영을 더한 효과입니다.
- 수록된 요리는 60개이며, 재료 조합에 따라 추천이 없을 수 있습니다.
- 소금·식용유를 포함한 모든 양념은 가지고 있다고 가정하지 않고 질문합니다. "해당 없음"을 계속 고르면 추천이 비어 있을 수 있습니다.

## 라이선스
이 프로젝트의 코드와 이미지에는 별도의 오픈소스 라이선스를 적용하지 않았습니다(All rights reserved). 복제·수정·재배포를 허용하지 않습니다.

포함된 서드파티 글꼴 Jua는 SIL Open Font License 1.1을 따릅니다.

---

<details>
<summary>개발자용: 로컬에서 빌드하기</summary>

Node.js 20.19 이상이 필요합니다(Vite 7 요구 사항).

```bash
npm ci
npm run dev      # 개발 서버
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과 미리 보기
```

`vite.config.ts`의 `base: './'` 설정으로 저장소 하위 경로(`/fridge-dive/`)에서도 그대로 동작합니다.
</details>
