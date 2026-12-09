# 1you 수학교실

초등 1~6학년 수학을 학년별로 매일 조금씩 연습하는 사이트예요. 10문제를 풀면 별 0~3개를 받아요.

- 주소: https://dnjsdb0605.github.io/suhak/ · 수업 주소 https://s.1you.kr/수학
- 설치·빌드 없이 HTML·CSS·JS만 있어요. `main`에 올리면 GitHub Pages에 바로 반영돼요.

## 파일
| 파일 | 내용 |
|---|---|
| `js/curriculum.js` | 학년 → 영역 → 배울 내용 목록, 연결된 1you 게임 |
| `js/gen.js` | 배울 내용마다 문제를 만드는 함수 (`G["g5-fadd"]` 같은 이름) |
| `js/app.js` | 화면(첫 화면·학년·연습·결과)과 진도 저장(localStorage) |
| `js/auth.js` | 구글 로그인, 진도를 Supabase `suhak_progress` 표에 올리기 |
| `og.jpg` | 링크 미리보기 그림 (1200×630) |

## 매일 업그레이드하는 법
1. `js/gen.js`에 `curriculum.js`의 id와 같은 이름으로 문제 함수를 넣어요. 그러면 “곧 나와요” 카드가 풀려요.
2. 문제 함수는 `{ q, type, ans, why }`를 돌려줘요. type은 `num`·`dec`·`frac`·`qr`·`choice`예요.
3. 새 배울 내용은 `curriculum.js` 목록에 `[id, 이름]` 한 줄을 넣어요.
4. 올리기 전에 `index.html`의 `?v=` 뒤 번호를 바꿔요 (예: `?v=20261210-1`). 그래야 브라우저가 옛 파일을 기억하지 않고 새 버전을 바로 받아요.

## 로컬에서 보기
```
python -m http.server 8765
```
