# 1you 수학교실 (개발용 · AI Studio 동기화)

초등 1~6학년 수학을 학년별로 매일 조금씩 연습하는 사이트예요.

- 공개 사이트: https://dnjsdb0605.github.io/suhak/ · 수업 주소 https://s.1you.kr/수학
- 이 저장소(`suhak-studio`, 비공개)는 **Google AI Studio 앱 “1you 수학교실”과 동기화**돼요. Gemini 4 Neon이 여기서 만들어요.
- 검수를 통과한 버전만 공개 저장소 `dnjsdb0605/suhak`으로 옮겨서 GitHub Pages로 배포해요.

## 파일
| 파일 | 내용 |
|---|---|
| `index.html` | 머리·바닥·로그인 창, OG 태그 (og:image는 https 전체 주소) |
| `src/main.js` | 시작 파일. 아래 파일을 순서대로 불러와요 |
| `src/curriculum.js` | 학년 → 영역 → 배울 내용 목록 `[id, 이름]`, 연결된 1you 게임 |
| `src/gen.js` | 배울 내용마다 문제를 만드는 함수 (`G["g5-fadd"]` 같은 이름) |
| `src/app.js` | 화면(첫 화면·학년·연습·결과)과 진도 저장(localStorage) |
| `src/auth.js` | 구글 로그인, 진도를 Supabase `suhak_progress` 표에 올리기 |
| `src/style.css` | 1you 색과 Gothic A1 글꼴 |
| `src/art.js` | 학년 표지, 게임·도구 카드 그림(SVG). 새 게임을 더하면 `SCENES`에 그림도 하나 더해요 |
| `public/og.jpg` | 링크 미리보기 그림 (1200×630) |

## 매일 업그레이드 규칙 (Neon에게도 똑같이 알려 줘요)
1. 하루에 “곧 나와요” 배울 내용 **하나**에 문제를 붙여요. `src/gen.js`에 `curriculum.js`와 **같은 id**로 함수를 넣으면 카드가 풀려요.
2. 문제 함수는 `{ q, type, ans, why }`를 돌려줘요.
   - `type`: `num`(자연수) · `dec`(소수) · `frac`(분수, 값이 같으면 정답, `ans: [분자, 분모]`) · `qr`(몫과 나머지) · `choice`(`choices` 배열, `ans`는 그중 하나)
   - 문제는 `R(a, b)`·`pick()`으로 무작위로 만들고, 숫자 뒤 조사는 `j(수, "을를")`처럼 붙여요.
   - `why`는 초등학생이 읽을 수 있는 짧은 풀이 한두 문장.
   - 그림이 필요하면 `q` 안에 작은 인라인 SVG를 넣어요.
3. React·Tailwind로 바꾸지 않아요. 지금 구조(일반 JS 모듈)를 그대로 써요.
4. 로그인(`auth.js`), 저장 형식(`suhak_v1`), OG 태그, 색·글꼴은 바꾸지 않아요.
5. 말투는 쉬운 존댓말(“~해요”).

## 디자인 규칙 (2026-12-25)
- 수학이 그림이 돼요: 수직선 뛰어 세기(`hopsHTML`), 교과서 표지(`SUHAK_ART.cover`), 차례(`.toc`). 새 화면도 이 모양을 다시 써요.
- 학년 색은 `.g1`~`.g6`의 `--g`(바탕)·`--g-on`(글자)만 써요. 카드 왼쪽이나 위에 색 줄을 긋지 않고, 카드에 아래 그림자를 넣지 않아요.
- 제목과 새 게임 카드에는 그림문자(이모지) 대신 `SUHAK_ART.scene("이름")` 그림을 써요.
- 넓은 화면(900px 이상)에서는 `.qcard`와 `.pad`가 나란히 놓여요. 둘은 같은 부모 안에 이어서 둬요.

## 검수 (Claude)
- 모든 문제 함수를 수백 번 만들어 정답 확인이 맞는지, `NaN`·`undefined`가 없는지 검사해요.
- `npm run build`가 되는지, 화면에서 직접 풀어 봐요.

## 로컬에서 보기
```
npm install
npm run dev
```
