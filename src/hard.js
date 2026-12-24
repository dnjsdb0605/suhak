/* 1you 수학교실 — 어려운 문제 만들기
   문제 하나 = { q: 문제(HTML), type, ans, why, choices? } (gen.js와 같은 모양)
   도우미는 window.SUHAK_GEN.util에서 가져와요. */
(() => {
  const { R, pick, shuffle, com, j, B, eq, num } = window.SUHAK_GEN.util;

  const PLACES = ["백의 자리", "십의 자리", "일의 자리"];
  const mask3 = (n, pos) => {
    const s = String(n);
    return `${s.slice(0, pos)}${B}${s.slice(pos + 1)}`;
  };
  const pick3Digits = () => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  const cardRow = ds => ds.map(d => `[${d}]`).join(", ");

  // 나눗셈 2단계(곱셈→나눗셈)와 잘못 계산하기용: 구구단 범위(2~9) 안에서 나누어떨어지는 쌍
  const DIV_TWO_STEP = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = 2; b <= 9; b++) {
      const total = a * b;
      for (let c = 2; c <= 9; c++) {
        if (c === a || c === b) continue;
        if (total % c === 0) {
          const ans = total / c;
          if (ans >= 2 && ans <= 9) DIV_TWO_STEP.push([a, b, c, ans]);
        }
      }
    }
  }

  const DIV_MISTAKE = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = 2; b <= 9; b++) {
      if (a === b) continue;
      for (let q = 2; q <= 9; q++) {
        const n = b * q;
        if (n % a === 0) {
          const ans = n / a;
          if (ans >= 2 && ans <= 9) DIV_MISTAKE.push([a, b, q, ans]);
        }
      }
    }
  }

  window.SUHAK_HARD = {
    /* 3학년 · 세 자리 수의 덧셈 (어려운 문제) */
    "g3-add3"() {
      const kind = pick([0, 1, 2, 3]);

      // 1) 어떤 수 구하기: □ − b = c
      if (kind === 0) {
        let b, c;
        do {
          b = R(125, 689);
          c = R(128, 689);
        } while ((b % 10) + (c % 10) < 10 && Math.floor(b / 10) % 10 + Math.floor(c / 10) % 10 < 10);
        const ans = b + c;
        return num(
          `□ 안에 알맞은 수를 구해 보세요.${eq(`${B} − ${b} = ${c}`)}`,
          ans,
          `□ − ${b} = ${c}이므로 □ = ${c} + ${b} = ${j(com(ans), "이에요")}.`
        );
      }

      // 2) 덧셈식의 빈칸 숫자 구하기 (예: 4□7 + 285 = 742)
      if (kind === 1) {
        let a, b;
        do {
          a = R(124, 789);
          b = R(124, 789);
        } while ((a % 10) + (b % 10) < 10 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 < 10);
        const sum = a + b;
        const hideFirst = pick([true, false]);
        const pos = pick([0, 1, 2]);
        const target = hideFirst ? a : b;
        const known = hideFirst ? b : a;
        const ans = Number(String(target)[pos]);
        const aStr = hideFirst ? mask3(a, pos) : String(a);
        const bStr = hideFirst ? String(b) : mask3(b, pos);
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} + ${bStr} = ${sum}`)}`,
          ans,
          `${sum} − ${known} = ${target}이므로 ${PLACES[pos]} 숫자는 ${j(ans, "이에요")}.`
        );
      }

      // 3) 숫자 카드 3장으로 만든 가장 큰 수와 가장 작은 수의 합
      if (kind === 2) {
        const cards = pick3Digits();
        const sorted = [...cards].sort((x, y) => x - y);
        const small = sorted[0] * 100 + sorted[1] * 10 + sorted[2];
        const big = sorted[2] * 100 + sorted[1] * 10 + sorted[0];
        const ans = big + small;
        return num(
          `숫자 카드 ${cardRow(cards)} 세 장을 한 번씩 모두 써서 만들 수 있는 가장 큰 세 자리 수와 가장 작은 세 자리 수의 합을 구해 보세요.`,
          ans,
          `가장 큰 수는 ${big}, 가장 작은 수는 ${j(small, "이에요")}. 두 수의 합은 ${big} + ${small} = ${j(com(ans), "이에요")}.`
        );
      }

      // 4) 두 단계 문장제
      let a, b;
      do {
        a = R(125, 448);
        b = R(115, 345);
      } while ((a % 10) + (b % 10) < 10 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 < 10);
      const second = a + b;
      const ans = a + second;
      const tpl = pick([0, 1, 2, 3]);
      if (tpl === 0) {
        const [place, item, unit] = pick([
          ["빵집", "빵", "개"],
          ["과일 가게", "사과", "개"],
          ["떡집", "송편", "개"],
          ["분식집", "김밥", "줄"]
        ]);
        return num(
          `${place}에서 어제는 ${j(item, "을를")} ${a}${unit} 팔았고, 오늘은 어제보다 ${b}${unit} 더 많이 팔았어요. 어제와 오늘 판 ${j(item, "은는")} 모두 몇 ${unit}일까요?`,
          ans,
          `오늘 판 ${j(item, "은는")} ${a} + ${b} = ${second}${j(unit, "이에요")}. 어제와 오늘을 합하면 ${a} + ${second} = ${com(ans)}${j(unit, "이에요")}.`
        );
      }
      if (tpl === 1) {
        const [p1, p2] = pick([
          ["민지", "지호"],
          ["서연이", "준서"],
          ["하윤이", "도윤이"],
          ["수아", "시우"]
        ]);
        const [item, unit] = pick([
          ["종이학", "마리"],
          ["도토리", "개"],
          ["우표", "장"],
          ["구슬", "개"]
        ]);
        return num(
          `${j(p1, "은는")} ${j(item, "을를")} ${a}${unit} 모았고, ${j(p2, "은는")} ${p1}보다 ${b}${unit} 더 많이 모았어요. 두 사람이 모은 ${j(item, "은는")} 모두 몇 ${unit}일까요?`,
          ans,
          `${j(p2, "이가")} 모은 ${j(item, "은는")} ${a} + ${b} = ${second}${j(unit, "이에요")}. 두 사람이 모은 것은 모두 ${a} + ${second} = ${com(ans)}${j(unit, "이에요")}.`
        );
      }
      if (tpl === 2) {
        const [place, who, unit] = pick([
          ["도서관", "방문자", "명"],
          ["과학관", "관람객", "명"],
          ["박물관", "손님", "명"],
          ["미술관", "관람객", "명"]
        ]);
        return num(
          `${place}에 오전에는 ${j(who, "이가")} ${a}${unit} 왔고, 오후에는 오전보다 ${b}${unit} 더 많이 왔어요. 하루 동안 ${place}에 온 사람은 모두 몇 ${unit}일까요?`,
          ans,
          `오후에 온 사람은 ${a} + ${b} = ${second}${j(unit, "이에요")}. 하루 동안 모두 ${a} + ${second} = ${com(ans)}${unit} 왔어요.`
        );
      }
      const [item, verb, unit] = pick([
        ["동화책", "읽었어요", "쪽"],
        ["줄넘기", "넘었어요", "번"],
        ["귤", "땄어요", "개"],
        ["방울토마토", "수확했어요", "개"]
      ]);
      return num(
        `토요일에 ${j(item, "을를")} ${a}${unit} ${verb}. 일요일에는 토요일보다 ${b}${unit} 더 많이 ${verb}. 이틀 동안 모두 몇 ${unit}일까요?`,
        ans,
        `일요일은 ${a} + ${b} = ${second}${j(unit, "이에요")}. 이틀 동안 합하면 ${a} + ${second} = ${com(ans)}${j(unit, "이에요")}.`
      );
    },

    /* 3학년 · 세 자리 수의 뺄셈 (어려운 문제) */
    "g3-sub3"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 어떤 수 구하기: a − □ = c 또는 □ + b = c
      if (kind === 0) {
        let big, small;
        do {
          big = R(412, 985);
          small = R(126, big - 125);
        } while ((big % 10) >= (small % 10) && Math.floor(big / 10) % 10 >= Math.floor(small / 10) % 10);
        const ans = big - small;
        if (pick([true, false])) {
          return num(
            `□ 안에 알맞은 수를 구해 보세요.${eq(`${big} − ${B} = ${small}`)}`,
            ans,
            `${big} − □ = ${small}이므로 □ = ${big} − ${small} = ${j(ans, "이에요")}.`
          );
        }
        return num(
          `□ 안에 알맞은 수를 구해 보세요.${eq(`${B} + ${small} = ${big}`)}`,
          ans,
          `□ + ${small} = ${big}이므로 □ = ${big} − ${small} = ${j(ans, "이에요")}.`
        );
      }

      // 2) 뺄셈식의 빈칸 숫자 구하기
      if (kind === 1) {
        let a, b;
        do {
          a = R(412, 985);
          b = R(125, a - 124);
        } while ((a % 10) >= (b % 10) && Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10);
        const diff = a - b;
        const hideFirst = pick([true, false]);
        const pos = pick([0, 1, 2]);
        const target = hideFirst ? a : b;
        const ans = Number(String(target)[pos]);
        const aStr = hideFirst ? mask3(a, pos) : String(a);
        const bStr = hideFirst ? String(b) : mask3(b, pos);
        const why = hideFirst
          ? `${diff} + ${b} = ${a}이므로 ${PLACES[pos]} 숫자는 ${j(ans, "이에요")}.`
          : `${a} − ${diff} = ${b}이므로 ${PLACES[pos]} 숫자는 ${j(ans, "이에요")}.`;
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} − ${bStr} = ${diff}`)}`,
          ans,
          why
        );
      }

      // 3) 잘못 계산한 식에서 바르게 계산한 값 구하기 (정답 100 이상)
      if (kind === 2) {
        const a = R(115, 295);
        const ans = R(115, 395);
        const orig = ans + a;
        const wrongSum = orig + a;
        return num(
          `어떤 수에서 ${j(a, "을를")} 빼야 할 것을 잘못하여 더했더니 ${j(wrongSum, "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${wrongSum} − ${a} = ${j(orig, "이에요")}. 바르게 계산하면 ${orig} − ${a} = ${j(ans, "이에요")}.`
        );
      }

      // 4) 숫자 카드 3장으로 만든 가장 큰 수와 가장 작은 수의 차
      if (kind === 3) {
        const cards = pick3Digits();
        const sorted = [...cards].sort((x, y) => x - y);
        const small = sorted[0] * 100 + sorted[1] * 10 + sorted[2];
        const big = sorted[2] * 100 + sorted[1] * 10 + sorted[0];
        const ans = big - small;
        return num(
          `숫자 카드 ${cardRow(cards)} 세 장을 한 번씩 모두 써서 만들 수 있는 가장 큰 세 자리 수와 가장 작은 세 자리 수의 차를 구해 보세요.`,
          ans,
          `가장 큰 수는 ${big}, 가장 작은 수는 ${j(small, "이에요")}. 두 수의 차는 ${big} − ${small} = ${j(ans, "이에요")}.`
        );
      }

      // 5) 두 단계 문장제 (정답은 항상 0보다 큰 자연수)
      if (pick([true, false])) {
        // a − b − c 형
        const a = R(560, 980);
        const b = R(125, 330);
        const c = R(115, Math.min(330, a - b - 55));
        const mid = a - b;
        const ans = mid - c;
        const [place, item, unit] = pick([
          ["과일 가게", "사과", "개"],
          ["빵집", "단팥빵", "개"],
          ["문구점", "공책", "권"],
          ["꽃집", "장미", "송이"]
        ]);
        return num(
          `${place}에 ${j(item, "이가")} ${a}${unit} 있었어요. 오전에 ${b}${unit} 팔고, 오후에 ${c}${unit} 더 팔았어요. 남은 ${j(item, "은는")} 몇 ${unit}일까요?`,
          ans,
          `오전에 팔고 남은 것은 ${a} − ${b} = ${mid}${j(unit, "이에요")}. 오후에 또 팔았으므로 ${mid} − ${c} = ${ans}${unit} 남아요.`
        );
      }
      // a + b − c 형
      const a = R(225, 520);
      const b = R(125, 350);
      const total = a + b;
      const c = R(145, total - 65);
      const ans = total - c;
      const [item, unit, gotVerb, usedVerb] = pick([
        ["색종이", "장", "더 샀어요", "썼어요"],
        ["구슬", "개", "더 받았어요", "동생에게 주었어요"],
        ["스티커", "장", "더 모았어요", "공책에 붙였어요"],
        ["연필", "자루", "더 샀어요", "친구들에게 나누어 주었어요"]
      ]);
      return num(
        `${j(item, "이가")} ${a}${unit} 있었는데 ${b}${j(unit, "을를")} ${gotVerb}. 그중에서 ${c}${j(unit, "을를")} ${usedVerb}. 남은 ${j(item, "은는")} 몇 ${unit}일까요?`,
        ans,
        `모두 ${a} + ${b} = ${total}${j(unit, "이가")} 되었어요. 그중에서 ${c}${j(unit, "을를")} 빼면 ${total} − ${c} = ${ans}${unit} 남아요.`
      );
    },

    /* 3학년 · 나눗셈 (어려운 문제) */
    "g3-div"() {
      const kind = pick([0, 1, 2, 3]);

      // 1) □ ÷ b = q 또는 a ÷ □ = q
      if (kind === 0) {
        const b = R(2, 9);
        const q = R(2, 9);
        const a = b * q;
        if (pick([true, false])) {
          return num(
            `□ 안에 알맞은 수를 구해 보세요.${eq(`${B} ÷ ${b} = ${q}`)}`,
            a,
            `□ ÷ ${b} = ${q}이므로 □ = ${b} × ${q} = ${j(a, "이에요")}.`
          );
        }
        return num(
          `□ 안에 알맞은 수를 구해 보세요.${eq(`${a} ÷ ${B} = ${q}`)}`,
          b,
          `${a} ÷ □ = ${q}이므로 □ = ${a} ÷ ${q} = ${j(b, "이에요")}.`
        );
      }

      // 2) 몫이 같은 두 나눗셈 (예: 24 ÷ 4 = 36 ÷ □)
      if (kind === 1) {
        const q = R(2, 9);
        const [d1, d2] = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
        const a = q * d1;
        const b = q * d2;
        return num(
          `두 나눗셈의 몫이 같도록 □ 안에 알맞은 수를 써 보세요.${eq(`${a} ÷ ${d1} = ${b} ÷ ${B}`)}`,
          d2,
          `${a} ÷ ${d1} = ${j(q, "이에요")}. ${b} ÷ □ = ${j(q, "이가")} 되려면 □ = ${b} ÷ ${q} = ${j(d2, "이에요")}.`
        );
      }

      // 3) 두 단계 문장제
      if (kind === 2) {
        if (pick([true, false])) {
          // 한 상자에 a개씩 b상자 → c명에게 똑같이 나누기
          const [a, b, c, ans] = pick(DIV_TWO_STEP);
          const total = a * b;
          const [item, unit, pack] = pick([
            ["연필", "자루", "상자"],
            ["초콜릿", "개", "상자"],
            ["사탕", "개", "봉지"],
            ["귤", "개", "바구니"],
            ["지우개", "개", "묶음"]
          ]);
          return num(
            `한 ${pack}에 ${a}${unit}씩 들어 있는 ${j(item, "이가")} ${b}${pack} 있어요. 이 ${j(item, "을를")} ${c}명에게 똑같이 나누어 주면 한 사람당 몇 ${unit}씩 받을 수 있을까요?`,
            ans,
            `전체 ${j(item, "은는")} ${a} × ${b} = ${total}${j(unit, "이에요")}. ${c}명에게 똑같이 나누면 ${total} ÷ ${c} = ${ans}${unit}씩 받아요.`
          );
        }
        // 전체에서 k개를 먹거나 쓰고 나머지를 c명에게 똑같이 나누기
        const c = R(2, 9);
        const ans = R(2, 9);
        const rem = c * ans;
        const k = R(3, 18);
        const total = rem + k;
        const [item, unit, act] = pick([
          ["쿠키", "개", "먹었어요"],
          ["딸기", "개", "먹었어요"],
          ["사탕", "개", "먼저 먹었어요"],
          ["스티커", "장", "동생에게 주었어요"],
          ["색연필", "자루", "친구에게 주었어요"]
        ]);
        return num(
          `${j(item, "이가")} ${total}${unit} 있었어요. 그중에서 ${k}${j(unit, "을를")} ${act}. 남은 ${j(item, "을를")} ${c}명에게 똑같이 나누어 주면 한 사람당 몇 ${unit}씩 받을 수 있을까요?`,
          ans,
          `남은 ${j(item, "은는")} ${total} − ${k} = ${rem}${j(unit, "이에요")}. ${c}명에게 똑같이 나누면 ${rem} ÷ ${c} = ${ans}${unit}씩 받아요.`
        );
      }

      // 4) 잘못 나눈 식에서 바르게 계산한 몫 구하기
      const [a, b, q, ans] = pick(DIV_MISTAKE);
      const orig = b * q;
      return num(
        `어떤 수를 ${j(a, "으로")} 나누어야 할 것을 잘못하여 ${j(b, "으로")} 나누었더니 몫이 ${j(q, "이가")} 되었어요. 바르게 계산한 몫은 얼마일까요?`,
        ans,
        `어떤 수는 ${b} × ${q} = ${j(orig, "이에요")}. 바르게 나누면 ${orig} ÷ ${a} = ${j(ans, "이에요")}.`
      );
    }
  };
})();
