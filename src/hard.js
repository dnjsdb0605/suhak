/* 1you 수학교실 — 어려운 문제 만들기
   문제 하나 = { q: 문제(HTML), type, ans, why, choices? } (gen.js와 같은 모양)
   도우미는 window.SUHAK_GEN.util에서 가져와요. */
(() => {
  const { R, pick, shuffle, gcd, com, dec, F, M, j, B, eq, num, frac } = window.SUHAK_GEN.util;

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
    },

    /* 3학년 · (두 자리)×(한 자리) (어려운 문제) */
    "g3-m21"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 곱셈식의 빈칸 숫자 구하기
      if (kind === 0) {
        let a, b;
        do {
          a = R(23, 98);
          b = R(3, 9);
        } while ((a % 10) * b < 10);
        const prod = a * b;
        const slot = pick([0, 1, 2]);
        const ans = slot === 0 ? Math.floor(a / 10) : slot === 1 ? a % 10 : b;
        const aStr = slot < 2 ? mask3(a, slot) : String(a);
        const bStr = slot === 2 ? B : String(b);
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} × ${bStr} = ${prod}`)}`,
          ans,
          `□에 ${j(ans, "을를")} 넣으면 ${a} × ${b} = ${j(prod, "이가")} 되어 맞아요.`
        );
      }

      // 2) 잘못 계산한 것 (곱해야 할 것을 더함)
      if (kind === 1) {
        let orig, b;
        do {
          orig = R(14, 96);
          b = R(3, 9);
        } while ((orig % 10) * b < 10);
        const wrongSum = orig + b;
        const ans = orig * b;
        return num(
          `어떤 수에 ${j(b, "을를")} 곱해야 할 것을 잘못하여 더했더니 ${j(wrongSum, "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${wrongSum} − ${b} = ${j(orig, "이에요")}. 바르게 계산하면 ${orig} × ${b} = ${j(com(ans), "이에요")}.`
        );
      }

      // 3) 숫자 카드 3장(2~9)으로 가장 큰 곱 또는 가장 작은 곱
      if (kind === 2) {
        const cards = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const sorted = [...cards].sort((x, y) => x - y);
        const wantMax = pick([true, false]);
        const two = wantMax ? sorted[1] * 10 + sorted[0] : sorted[1] * 10 + sorted[2];
        const one = wantMax ? sorted[2] : sorted[0];
        const ans = two * one;
        const label = wantMax ? "가장 큰 곱" : "가장 작은 곱";
        const side = wantMax ? "가장 큰" : "가장 작은";
        return num(
          `숫자 카드 ${cardRow(cards)} 세 장을 한 번씩 모두 써서 (두 자리 수) × (한 자리 수)를 만들려고 해요. 만들 수 있는 ${j(label, "은는")} 얼마일까요?`,
          ans,
          `${side} 수 ${j(one, "을를")} 한 자리 수에 놓고, 남은 카드로 ${side} 두 자리 수 ${j(two, "을를")} 만들어요. ${two} × ${one} = ${j(com(ans), "이에요")}.`
        );
      }

      // 4) 조건에 맞는 수: a × □ < N
      if (kind === 3) {
        const a = R(14, 89);
        const ans = R(3, 8);
        const lo = a * ans;
        const hi = a * (ans + 1);
        const N = R(lo + 1, hi);
        const hiCmp = hi === N ? `${j(N, "과와")} 같아요` : `${N}보다 커요`;
        return num(
          `□ 안에 들어갈 수 있는 자연수 중 가장 큰 수를 구해 보세요.${eq(`${a} × ${B} &lt; ${N}`)}`,
          ans,
          `${a} × ${ans} = ${j(lo, "은는")} ${N}보다 작고, ${a} × ${ans + 1} = ${j(hi, "은는")} ${hiCmp}. 가장 큰 수는 ${j(ans, "이에요")}.`
        );
      }

      // 5) 두 단계 이야기
      const a = R(14, 48);
      const b = R(3, 8);
      const total = a * b;
      if (pick([true, false])) {
        const c = R(12, Math.min(total - 15, Math.floor(total * 0.7)));
        const ans = total - c;
        const [item, unit, pack, usedVerb] = pick([
          ["색연필", "자루", "상자", "친구들에게 나누어 주었어요"],
          ["사탕", "개", "봉지", "친구들에게 나누어 주었어요"],
          ["쿠키", "개", "상자", "나누어 주었어요"],
          ["공책", "권", "묶음", "팔았어요"]
        ]);
        return num(
          `한 ${pack}에 ${a}${unit}씩 들어 있는 ${j(item, "이가")} ${b}${pack} 있었어요. 그중에서 ${c}${j(unit, "을를")} ${usedVerb}. 남은 ${j(item, "은는")} 몇 ${unit}일까요?`,
          ans,
          `처음에 있던 ${j(item, "은는")} ${a} × ${b} = ${total}${j(unit, "이에요")}. ${c}${j(unit, "을를")} 빼면 ${total} − ${c} = ${ans}${unit} 남아요.`
        );
      }
      const c = R(5, a - 2);
      const ans = total + c;
      const [item, unit, pack] = pick([
        ["연필", "자루", "상자"],
        ["귤", "개", "봉지"],
        ["초콜릿", "개", "상자"],
        ["색종이", "장", "묶음"]
      ]);
      return num(
        `한 ${pack}에 ${a}${unit}씩 들어 있는 ${j(item, "이가")} ${b}${pack} 있고, 낱개로 ${c}${unit} 더 있어요. ${j(item, "은는")} 모두 몇 ${unit}일까요?`,
        ans,
        `${b}${pack}에 들어 있는 것은 ${a} × ${b} = ${total}${j(unit, "이에요")}. 낱개 ${c}${j(unit, "을를")} 더하면 ${total} + ${c} = ${com(ans)}${j(unit, "이에요")}.`
      );
    },

    /* 3학년 · (세 자리)×(한 자리) (어려운 문제) */
    "g3-m31"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 곱셈식의 빈칸 숫자 구하기
      if (kind === 0) {
        let a, b;
        do {
          a = R(124, 896);
          b = R(3, 9);
        } while ((a % 10) * b < 10 && (Math.floor(a / 10) % 10) * b < 10);
        const prod = a * b;
        const slot = pick([0, 1, 2, 3]);
        const ans = slot < 3 ? Number(String(a)[slot]) : b;
        const aStr = slot < 3 ? mask3(a, slot) : String(a);
        const bStr = slot === 3 ? B : String(b);
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} × ${bStr} = ${prod}`)}`,
          ans,
          `□에 ${j(ans, "을를")} 넣으면 ${a} × ${b} = ${j(com(prod), "이가")} 되어 맞아요.`
        );
      }

      // 2) 잘못 계산한 것 (곱해야 할 것을 뺌)
      if (kind === 1) {
        const orig = R(124, 789);
        const b = R(3, 9);
        const diff = orig - b;
        const ans = orig * b;
        return num(
          `어떤 수에 ${j(b, "을를")} 곱해야 할 것을 잘못하여 뺐더니 ${j(diff, "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${diff} + ${b} = ${j(orig, "이에요")}. 바르게 계산하면 ${orig} × ${b} = ${j(com(ans), "이에요")}.`
        );
      }

      // 3) 숫자 카드 4장(2~9)으로 가장 큰 곱 또는 가장 작은 곱
      if (kind === 2) {
        const cards = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const sorted = [...cards].sort((x, y) => x - y);
        const wantMax = pick([true, false]);
        const three = wantMax
          ? sorted[2] * 100 + sorted[1] * 10 + sorted[0]
          : sorted[1] * 100 + sorted[2] * 10 + sorted[3];
        const one = wantMax ? sorted[3] : sorted[0];
        const ans = three * one;
        const label = wantMax ? "가장 큰 곱" : "가장 작은 곱";
        const side = wantMax ? "가장 큰" : "가장 작은";
        return num(
          `숫자 카드 ${cardRow(cards)} 네 장을 한 번씩 모두 써서 (세 자리 수) × (한 자리 수)를 만들려고 해요. 만들 수 있는 ${j(label, "은는")} 얼마일까요?`,
          ans,
          `${side} 수 ${j(one, "을를")} 한 자리 수에 놓고, 남은 카드로 ${side} 세 자리 수 ${j(three, "을를")} 만들어요. ${three} × ${one} = ${j(com(ans), "이에요")}.`
        );
      }

      // 4) 두 곱의 차
      if (kind === 3) {
        let a, b, c, d, p1, p2;
        do {
          a = R(125, 680);
          b = R(2, 9);
          c = R(125, 680);
          d = R(2, 9);
          p1 = a * b;
          p2 = c * d;
        } while (a === c || Math.abs(p1 - p2) < 50);
        const big = Math.max(p1, p2);
        const small = Math.min(p1, p2);
        const ans = big - small;
        return num(
          `${a} × ${j(b, "과와")} ${c} × ${d} 가운데 큰 곱에서 작은 곱을 뺀 값을 구해 보세요.`,
          ans,
          `${a} × ${b} = ${com(p1)}, ${c} × ${d} = ${j(com(p2), "이에요")}. 큰 곱에서 작은 곱을 빼면 ${com(big)} − ${com(small)} = ${j(com(ans), "이에요")}.`
        );
      }

      // 5) 두 단계 이야기 (거스름돈)
      const [item, unit, minP, maxP] = pick([
        ["지우개", "개", 350, 750],
        ["연필", "자루", 450, 850],
        ["볼펜", "자루", 550, 950],
        ["공책", "권", 650, 950],
        ["젤리", "봉지", 550, 950],
        ["초코우유", "개", 650, 950],
        ["빵", "개", 650, 950],
        ["스티커", "장", 450, 850]
      ]);
      const price = R(minP / 10, maxP / 10) * 10;
      const pay = pick([5000, 10000]);
      const maxB = Math.min(pay === 5000 ? 7 : 9, Math.floor((pay - 100) / price));
      const b = R(pay === 5000 ? 3 : 4, maxB);
      const cost = price * b;
      const ans = pay - cost;
      return num(
        `한 ${unit}에 ${price}원인 ${j(item, "을를")} ${b}${unit} 사고 ${com(pay)}원을 냈어요. 거스름돈은 몇 원일까요?`,
        ans,
        `물건값은 ${price} × ${b} = ${com(cost)}원이에요. 거스름돈은 ${com(pay)} − ${com(cost)} = ${com(ans)}원이에요.`
      );
    },

    /* 3학년 · (두 자리)×(두 자리) (어려운 문제) */
    "g3-m22"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 곱셈식의 빈칸 숫자 구하기
      if (kind === 0) {
        let a, b;
        do {
          a = R(13, 89);
          b = R(13, 89);
        } while (a % 10 === 0 || b % 10 === 0 || a === b);
        const prod = a * b;
        const slot = pick([0, 1, 2, 3]);
        const ans = slot === 0 ? Math.floor(a / 10) : slot === 1 ? a % 10 : slot === 2 ? Math.floor(b / 10) : b % 10;
        const aStr = slot < 2 ? mask3(a, slot) : String(a);
        const bStr = slot >= 2 ? mask3(b, slot - 2) : String(b);
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} × ${bStr} = ${prod}`)}`,
          ans,
          `□에 ${j(ans, "을를")} 넣으면 ${a} × ${b} = ${j(com(prod), "이가")} 되어 맞아요.`
        );
      }

      // 2) 잘못 계산한 것 (곱해야 할 것을 더함)
      if (kind === 1) {
        let orig, b;
        do {
          orig = R(14, 89);
          b = R(12, 79);
        } while (orig % 10 === 0 || b % 10 === 0);
        const wrongSum = orig + b;
        const ans = orig * b;
        return num(
          `어떤 수에 ${j(b, "을를")} 곱해야 할 것을 잘못하여 더했더니 ${j(wrongSum, "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${wrongSum} − ${b} = ${j(orig, "이에요")}. 바르게 계산하면 ${orig} × ${b} = ${j(com(ans), "이에요")}.`
        );
      }

      // 3) 숫자 카드 3장(1~9) 중 2장을 골라 만든 가장 큰 두 자리 수와 가장 작은 두 자리 수의 곱
      if (kind === 2) {
        const cards = pick3Digits();
        const sorted = [...cards].sort((x, y) => x - y);
        const big = sorted[2] * 10 + sorted[1];
        const small = sorted[0] * 10 + sorted[1];
        const ans = big * small;
        return num(
          `숫자 카드 ${cardRow(cards)} 세 장 중에서 두 장을 골라 만들 수 있는 가장 큰 두 자리 수와 가장 작은 두 자리 수의 곱을 구해 보세요.`,
          ans,
          `가장 큰 두 자리 수는 ${big}, 가장 작은 두 자리 수는 ${j(small, "이에요")}. 두 수의 곱은 ${big} × ${small} = ${j(com(ans), "이에요")}.`
        );
      }

      // 4) 조건에 맞는 수: 몇십 × □ > N
      if (kind === 3) {
        const tens = R(2, 9) * 10;
        const ans = R(12, 60);
        const lo = tens * (ans - 1);
        const hi = tens * ans;
        const N = R(lo, hi - 1);
        const loCmp = lo === N ? `${j(com(N), "과와")} 같고` : `${com(N)}보다 작고`;
        return num(
          `□ 안에 들어갈 수 있는 두 자리 수 중 가장 작은 수를 구해 보세요.${eq(`${tens} × ${B} &gt; ${N}`)}`,
          ans,
          `${tens} × ${ans - 1} = ${j(com(lo), "은는")} ${loCmp}, ${tens} × ${ans} = ${j(com(hi), "은는")} ${com(N)}보다 커요. 가장 작은 수는 ${j(ans, "이에요")}.`
        );
      }

      // 5) 두 단계 이야기
      const form = pick([0, 1, 2]);
      if (form === 0) {
        // 책 전체 쪽수 (500쪽 이하)
        const a = R(12, 28);
        const b = R(11, Math.min(18, Math.floor(420 / a)));
        const read = a * b;
        const c = R(15, Math.min(75, 500 - read));
        const ans = read + c;
        const book = pick(["동화책", "위인전", "과학책", "역사책"]);
        return num(
          `하루에 ${a}쪽씩 ${b}일 동안 ${j(book, "을를")} 읽었더니 ${c}쪽이 남았어요. 이 ${j(book, "은는")} 모두 몇 쪽일까요?`,
          ans,
          `${b}일 동안 읽은 쪽수는 ${a} × ${b} = ${read}쪽이에요. 남은 ${c}쪽을 더하면 ${read} + ${c} = ${ans}쪽이에요.`
        );
      }
      if (form === 1) {
        // 버스 (한 대 45명 이하)
        const a = R(24, 45);
        const b = R(11, 18);
        const riding = a * b;
        const c = R(8, 35);
        const ans = riding + c;
        const place = pick(["현장 체험 학습", "수학여행", "박물관 견학", "과학관 견학"]);
        return num(
          `${j(place, "을를")} 가려고 한 대에 ${a}명씩 탄 버스 ${b}대가 도착했고, 뒤에 ${c}명이 더 왔어요. 모두 몇 명일까요?`,
          ans,
          `버스에 탄 사람은 ${a} × ${b} = ${riding}명이에요. 더 온 ${c}명을 합하면 ${riding} + ${c} = ${com(ans)}명이에요.`
        );
      }
      // a개씩 b줄에서 c개 빼기
      const a = R(12, 32);
      const b = R(11, 24);
      const total = a * b;
      const c = R(15, Math.min(120, total - 30));
      const ans = total - c;
      const [item, unit, act] = pick([
        ["강당 의자", "개", "치웠어요"],
        ["화분", "개", "다른 곳으로 옮겼어요"],
        ["사과", "개", "상자에 따로 담았어요"],
        ["타일", "장", "떼어 냈어요"]
      ]);
      return num(
        `${j(item, "이가")} 한 줄에 ${a}${unit}씩 ${b}줄 놓여 있었어요. 그중에서 ${c}${j(unit, "을를")} ${act}. 남은 ${j(item, "은는")} 몇 ${unit}일까요?`,
        ans,
        `처음에 놓여 있던 것은 ${a} × ${b} = ${total}${j(unit, "이에요")}. ${c}${j(unit, "을를")} 빼면 ${total} − ${c} = ${ans}${unit} 남아요.`
      );
    },

    /* 3학년 · (두 자리)÷(한 자리) (어려운 문제) */
    "g3-d21"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) □ ÷ b = q ⋯ r 에서 □ 구하기 (□는 두 자리 수)
      if (kind === 0) {
        const b = R(3, 9);
        const r = R(1, b - 1);
        const minQ = Math.max(2, Math.ceil((10 - r) / b));
        const maxQ = Math.floor((99 - r) / b);
        const q = R(minQ, maxQ);
        const ans = b * q + r;
        return num(
          `□ 안에 알맞은 수를 구해 보세요.${eq(`${B} ÷ ${b} = ${q} ⋯ ${r}`)}`,
          ans,
          `□ = ${b} × ${q} + ${r} = ${b * q} + ${r} = ${j(ans, "이에요")}.`
        );
      }

      // 2) □ ÷ b = q ⋯ △ 에서 나머지 △가 가장 클 때 □ 구하기 (□는 두 자리 수)
      if (kind === 1) {
        const b = R(3, 9);
        const maxR = b - 1;
        const minQ = Math.max(2, Math.ceil((10 - maxR) / b));
        const maxQ = Math.floor((99 - maxR) / b);
        const q = R(minQ, maxQ);
        const ans = b * q + maxR;
        return num(
          `나머지 △가 가장 클 때 □ 안에 알맞은 수를 구해 보세요.${eq(`${B} ÷ ${b} = ${q} ⋯ △`)}`,
          ans,
          `나머지는 나누는 수 ${b}보다 작아야 하므로 가장 큰 나머지는 ${j(maxR, "이에요")}. □ = ${b} × ${q} + ${maxR} = ${b * q} + ${maxR} = ${j(ans, "이에요")}.`
        );
      }

      // 3) 잘못 나눈 식에서 바르게 계산한 몫과 나머지 구하기
      if (kind === 2) {
        const [a, b] = shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
        const minN = Math.max(10, a * 2, b * 2);
        const cands = [];
        for (let n = minN; n <= 99; n++) {
          if (n % b !== 0) cands.push(n);
        }
        const orig = pick(cands);
        const q = Math.floor(orig / b);
        const r = orig % b;
        const ansQ = Math.floor(orig / a);
        const ansR = orig % a;
        const ansText = ansR === 0
          ? `${orig} ÷ ${a} = ${ansQ}이므로 몫은 ${ansQ}, 나머지는 0이에요.`
          : `${orig} ÷ ${a} = ${ansQ} ⋯ ${ansR}이므로 몫은 ${ansQ}, 나머지는 ${j(ansR, "이에요")}.`;
        return {
          q: `어떤 두 자리 수를 ${j(a, "으로")} 나누어야 할 것을 잘못하여 ${j(b, "으로")} 나누었더니 몫이 ${q}, 나머지가 ${j(r, "이가")} 되었어요. 바르게 계산한 몫과 나머지를 구해 보세요.`,
          type: "qr",
          ans: [ansQ, ansR],
          why: `어떤 수는 ${b} × ${q} + ${r} = ${j(orig, "이에요")}. 바르게 나누면 ${ansText}`
        };
      }

      // 4) 숫자 카드 3장(2~9) 중 2장으로 가장 큰 두 자리 수 ÷ 남은 한 장의 수
      if (kind === 3) {
        const cards = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const sorted = [...cards].sort((x, y) => x - y);
        const big = sorted[2] * 10 + sorted[1];
        const div = sorted[0];
        const q = Math.floor(big / div);
        const r = big % div;
        const divText = r === 0
          ? `${big} ÷ ${div} = ${q}이므로 몫은 ${q}, 나머지는 0이에요.`
          : `${big} ÷ ${div} = ${q} ⋯ ${r}이므로 몫은 ${q}, 나머지는 ${j(r, "이에요")}.`;
        return {
          q: `숫자 카드 ${cardRow(cards)} 세 장 중에서 두 장으로 가장 큰 두 자리 수를 만들고, 남은 한 장의 수로 나누었을 때의 몫과 나머지를 구해 보세요.`,
          type: "qr",
          ans: [q, r],
          why: `가장 큰 두 자리 수는 ${big}, 남은 수는 ${j(div, "이에요")}. ${divText}`
        };
      }

      // 5) 이야기 문제 두 모양
      const b = R(4, 9);
      const q = R(3, Math.floor(92 / b));
      const r = R(1, b - 1);
      const a = b * q + r;
      if (pick([true, false])) {
        // 모두 담으려면 봉지/상자 등이 적어도 몇 개 필요한지 (몫 + 1)
        const ans = q + 1;
        const [item, unit, pack, packUnit, v1, v2] = pick([
          ["사탕", "개", "봉지", "개", "담을", "담으려면"],
          ["귤", "개", "바구니", "개", "담을", "담으려면"],
          ["컵케이크", "개", "상자", "개", "담을", "담으려면"],
          ["구슬", "개", "주머니", "개", "넣을", "넣으려면"],
          ["도넛", "개", "접시", "개", "놓을", "놓으려면"]
        ]);
        return num(
          `${item} ${a}${j(unit, "을를")} 한 ${pack}에 ${b}${unit}씩 ${v1} 때 모두 ${v2} ${j(pack, "은는")} 적어도 몇 ${packUnit} 필요할까요?`,
          ans,
          `${a} ÷ ${b} = ${q} ⋯ ${j(r, "이에요")}. 남은 ${r}${unit}도 마저 ${v2} ${pack} 1${j(packUnit, "이가")} 더 필요하므로 ${q} + 1 = ${ans}${j(packUnit, "이에요")}.`
        );
      }
      // 남김없이 똑같이 나누어 주려면 적어도 몇 개 더 있어야 하는지 (b - r)
      const ans = b - r;
      const [item, unit] = pick([
        ["색종이", "장"],
        ["연필", "자루"],
        ["스티커", "장"],
        ["사탕", "개"],
        ["공책", "권"]
      ]);
      return num(
        `${item} ${a}${j(unit, "을를")} ${b}명에게 똑같이 나누어 주려는데 몇 ${unit} 남아요. ${j(item, "은는")} 적어도 몇 ${unit} 더 있어야 남는 것 없이 모두에게 똑같이 나누어 줄 수 있을까요?`,
        ans,
        `${a} ÷ ${b} = ${q} ⋯ ${r}이므로 ${r}${j(unit, "이가")} 남아요. ${b}명에게 1${unit}씩 더 나누어 주려면 ${b} − ${r} = ${ans}${unit} 더 있어야 해요.`
      );
    },

    /* 3학년 · 소수 0.1 (어려운 문제) */
    "g3-dec"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 1이 a개, 0.1이 b개인 수 (b는 11~29 중 10의 배수 제외)
      if (kind === 0) {
        const a = R(1, 6);
        const b = pick([11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29]);
        const tens = Math.floor(b / 10);
        const ones = b % 10;
        const whole = a + tens;
        const ans = +(whole + ones / 10).toFixed(1);
        return {
          q: `1이 ${a}개, 0.1이 ${b}개인 수를 소수로 나타내 보세요.`,
          type: "dec",
          ans,
          why: `0.1이 ${b}개면 1이 ${tens}개와 0.1이 ${ones}개예요. 1이 모두 ${a} + ${tens} = ${whole}개이고 0.1이 ${ones}개이므로 ${j(dec(ans), "이에요")}.`
        };
      }

      // 2) w.□ > w.d 또는 w.□ < w.d 에서 1~9 중 들어갈 수 있는 숫자 개수
      if (kind === 1) {
        const w = R(1, 8);
        const isGt = pick([true, false]);
        if (isGt) {
          const d = R(1, 8);
          const ans = 9 - d;
          const list = Array.from({ length: ans }, (_, i) => d + 1 + i).join(", ");
          return num(
            `1부터 9까지의 숫자 중에서 □ 안에 들어갈 수 있는 숫자는 모두 몇 개일까요?${eq(`${w}.${B} &gt; ${w}.${d}`)}`,
            ans,
            `자연수 부분이 ${j(w, "으로")} 같으므로 소수 첫째 자리 숫자가 ${d}보다 커야 해요. ${j(list, "으로")} 모두 ${ans}개예요.`
          );
        }
        const d = R(2, 9);
        const ans = d - 1;
        const list = Array.from({ length: ans }, (_, i) => i + 1).join(", ");
        return num(
          `1부터 9까지의 숫자 중에서 □ 안에 들어갈 수 있는 숫자는 모두 몇 개일까요?${eq(`${w}.${B} &lt; ${w}.${d}`)}`,
          ans,
          `자연수 부분이 ${j(w, "으로")} 같으므로 소수 첫째 자리 숫자가 ${d}보다 작아야 해요. ${j(list, "으로")} 모두 ${ans}개예요.`
        );
      }

      // 3) 숫자 카드 3장(1~9) 중 2장으로 ■.▲ 모양의 가장 큰 수 또는 가장 작은 수
      if (kind === 2) {
        const cards = pick3Digits();
        const sorted = [...cards].sort((x, y) => x - y);
        const wantMax = pick([true, false]);
        const w = wantMax ? sorted[2] : sorted[0];
        const t = sorted[1];
        const ans = +(w + t / 10).toFixed(1);
        const label = wantMax ? "가장 큰 소수" : "가장 작은 소수";
        const side = wantMax ? "가장 큰" : "가장 작은";
        return {
          q: `숫자 카드 ${cardRow(cards)} 세 장 중에서 두 장을 골라 ■.▲ 모양의 소수를 만들려고 해요. 만들 수 있는 ${j(label, "은는")} 얼마일까요?`,
          type: "dec",
          ans,
          why: `자연수 자리에 ${side} 수 ${j(w, "을를")} 놓고, 소수 첫째 자리에 남은 카드 중 ${side} 수 ${j(t, "을를")} 놓으면 ${j(dec(ans), "이에요")}.`
        };
      }

      // 4) 길이 이야기 문제 (mm로 계산한 뒤 cm 소수로 답, 받아올림·받아내림 있음)
      if (kind === 3) {
        const [obj1, obj2] = pick([
          ["연필", "색연필"],
          ["빨간 테이프", "파란 테이프"],
          ["노란 리본", "초록 리본"],
          ["나무 막대", "플라스틱 막대"],
          ["빨간 종이띠", "파란 종이띠"]
        ]);
        if (pick([true, false])) {
          // 더 긴 모양 (mm끼리 받아올림)
          const a = R(4, 14);
          const b = R(3, 9);
          const validC = [];
          for (let c = 3; c <= 19; c++) {
            if (b + c >= 10 && (b + c) % 10 !== 0) validC.push(c);
          }
          const c = pick(validC);
          const totalMm = a * 10 + b;
          const ansMm = totalMm + c;
          const ans = +(ansMm / 10).toFixed(1);
          return {
            q: `길이가 ${a} cm ${b} mm인 ${obj1}보다 ${c} mm 더 긴 ${j(obj2, "은는")} 몇 cm인지 소수로 나타내 보세요.`,
            type: "dec",
            ans,
            why: `${a} cm ${b} mm = ${totalMm} mm예요. ${totalMm} + ${c} = ${ansMm} mm이므로 소수로 나타내면 ${dec(ans)} cm예요.`
          };
        }
        // 더 짧은 모양 (mm끼리 받아내림)
        const a = R(5, 15);
        const b = R(1, 7);
        const validC = [];
        for (let c = b + 1; c <= 19; c++) {
          if ((a * 10 + b - c) % 10 !== 0) validC.push(c);
        }
        const c = pick(validC);
        const totalMm = a * 10 + b;
        const ansMm = totalMm - c;
        const ans = +(ansMm / 10).toFixed(1);
        return {
          q: `길이가 ${a} cm ${b} mm인 ${obj1}보다 ${c} mm 더 짧은 ${j(obj2, "은는")} 몇 cm인지 소수로 나타내 보세요.`,
          type: "dec",
          ans,
          why: `${a} cm ${b} mm = ${totalMm} mm예요. ${totalMm} − ${c} = ${ansMm} mm이므로 소수로 나타내면 ${dec(ans)} cm예요.`
        };
      }

      // 5) 나타내는 방법이 다른 세 수 중 가장 큰 수 또는 가장 작은 수 고르기
      const baseW = R(1, 7);
      const pool = [];
      for (let d = 1; d <= 9; d++) pool.push(baseW * 10 + d);
      for (let d = 1; d <= 4; d++) pool.push((baseW + 1) * 10 + d);
      const vals = shuffle(pool).slice(0, 3);
      const fmts = shuffle([
        t => ({ label: `0.1이 ${t}개인 수`, note: `0.1이 ${t}개인 수는 ${dec(t / 10)}` }),
        t => ({ label: `${dec(t / 10)}`, note: "" }),
        t => {
          const w = Math.floor(t / 10), d = t % 10;
          return pick([true, false])
            ? { label: `${j(w, "과와")} 0.${d}만큼인 수`, note: `${j(w, "과와")} 0.${d}만큼인 수는 ${dec(t / 10)}` }
            : { label: `1이 ${w}개, 0.1이 ${d}개인 수`, note: `1이 ${w}개, 0.1이 ${d}개인 수는 ${dec(t / 10)}` };
        }
      ]);
      const items = vals.map((t, i) => ({ t, ...fmts[i](t) }));
      const wantMax = pick([true, false]);
      const ordered = [...items].sort((x, y) => (wantMax ? y.t - x.t : x.t - y.t));
      const best = ordered[0];
      const choices = shuffle(items.map(x => x.label));
      const notes = items.filter(x => x.note).map(x => x.note);
      const cmp = wantMax
        ? `${dec(ordered[0].t / 10)} &gt; ${dec(ordered[1].t / 10)} &gt; ${dec(ordered[2].t / 10)}`
        : `${dec(ordered[0].t / 10)} &lt; ${dec(ordered[1].t / 10)} &lt; ${dec(ordered[2].t / 10)}`;
      return {
        q: `다음 세 수 중에서 ${wantMax ? "가장 큰 수" : "가장 작은 수"}는 어느 것일까요?`,
        type: "choice",
        ans: best.label,
        choices,
        why: `${j(notes.join(", "), "이에요")}. ${cmp}이므로 ${wantMax ? "가장 큰 수" : "가장 작은 수"}는 ${j(best.label, "이에요")}.`
      };
    },

    /* 3학년 · 분수 알아보기 (어려운 문제) */
    "g3-frac"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 막대 그림 SVG를 보고 m/d만큼 색칠하려면 몇 칸 더 색칠해야 하는지
      if (kind === 0) {
        const d = R(4, 10);
        const n = R(1, d - 2);
        const m = R(n + 1, d - 1);
        const ans = m - n;
        const col = pick(["#6FA8F8", "#59C173", "#FFD15C", "#F27B72"]);
        const cw = 200 / d;
        let cells = "";
        for (let i = 0; i < d; i++) {
          const x0 = +(10 + i * cw).toFixed(2), w = +(10 + (i + 1) * cw - x0).toFixed(2);
          cells += `<rect x="${x0}" y="12" width="${w}" height="48" fill="${i < n ? col : "#fff"}" stroke="#1B2433" stroke-width="2.2"/>`;
        }
        const svg = `<svg viewBox="0 0 220 72" width="220" height="72" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="똑같이 나눈 막대 그림">${cells}<rect x="10" y="12" width="200" height="48" fill="none" stroke="#1B2433" stroke-width="2.6"/></svg>`;
        return num(
          `${svg}전체의 ${F(m, d)}만큼 색칠하려면 몇 칸을 더 색칠해야 할까요?`,
          ans,
          `전체를 똑같이 ${d}칸으로 나눈 것 중 ${F(m, d)}만큼은 ${m}칸이에요. 이미 ${n}칸이 색칠되어 있으므로 ${m} − ${n} = ${ans}칸을 더 색칠해야 해요.`
        );
      }

      // 2) □ 안에 들어갈 수 있는 자연수의 개수 (같은 분모 / 단위분수)
      if (kind === 1) {
        const ans = R(1, 5);
        if (pick([true, false])) {
          // a/d < □/d < b/d
          const d = R(ans + 3, 12);
          const a = R(1, d - ans - 2);
          const b = a + ans + 1;
          const list = Array.from({ length: ans }, (_, i) => a + 1 + i).join(", ");
          return num(
            `□ 안에 들어갈 수 있는 자연수는 모두 몇 개일까요?${eq(`${F(a, d)} &lt; ${F(B, d)} &lt; ${F(b, d)}`)}`,
            ans,
            `분모가 ${j(d, "으로")} 같으므로 분자 □는 ${a}보다 크고 ${b}보다 작아야 해요. 들어갈 수 있는 자연수는 ${j(list, "으로")} 모두 ${ans}개예요.`
          );
        }
        // 1/a < 1/□ < 1/b (a > b)
        const b = R(2, 10 - ans);
        const a = b + ans + 1;
        const list = Array.from({ length: ans }, (_, i) => b + 1 + i).join(", ");
        return num(
          `□ 안에 들어갈 수 있는 자연수는 모두 몇 개일까요?${eq(`${F(1, a)} &lt; ${F(1, B)} &lt; ${F(1, b)}`)}`,
          ans,
          `단위분수는 분모가 작을수록 더 크므로 □는 ${b}보다 크고 ${a}보다 작아야 해요. 들어갈 수 있는 자연수는 ${j(list, "으로")} 모두 ${ans}개예요.`
        );
      }

      // 3) 부분을 보고 전체 구하기
      if (kind === 2) {
        const pairs = [];
        for (let d = 3; d <= 8; d++) {
          for (let n = 1; n <= 3; n++) {
            if (n < d && gcd(n, d) === 1) pairs.push([n, d]);
          }
        }
        const [n, d] = pick(pairs);
        const unitLen = R(2, Math.floor(60 / d));
        const k = unitLen * n;
        const ans = unitLen * d;
        const item = pick(["색 테이프", "리본", "끈", "철사", "종이띠"]);
        const why = n === 1
          ? `전체의 ${F(1, d)}만큼이 ${k} cm이므로 전체는 ${k} × ${d} = ${ans} cm예요.`
          : `${F(n, d)}만큼이 ${k} cm이므로 ${F(1, d)}만큼은 ${k} ÷ ${n} = ${unitLen} cm예요. 전체는 ${unitLen} × ${d} = ${ans} cm예요.`;
        return num(
          `${item}의 ${F(n, d)}만큼이 ${k} cm예요. ${item} 전체의 길이는 몇 cm일까요?`,
          ans,
          why
        );
      }

      // 4) 전체의 분수만큼 쓰고 남은 수
      if (kind === 3) {
        const pairs = [];
        for (let d = 3; d <= 8; d++) {
          for (let n = 1; n < d; n++) {
            if (gcd(n, d) === 1) pairs.push([n, d]);
          }
        }
        const [n, d] = pick(pairs);
        const unitCnt = R(2, Math.floor(60 / d));
        const total = unitCnt * d;
        const used = unitCnt * n;
        const ans = total - used;
        const [item, unit, act] = pick([
          ["사탕", "개", "동생에게 주었어요"],
          ["구슬", "개", "친구에게 주었어요"],
          ["색종이", "장", "종이접기에 썼어요"],
          ["스티커", "장", "공책에 붙였어요"],
          ["귤", "개", "먹었어요"],
          ["연필", "자루", "친구들에게 나누어 주었어요"]
        ]);
        const why = n === 1
          ? `${total}${unit}의 ${j(F(1, d), "은는")} ${total} ÷ ${d} = ${used}${j(unit, "이에요")}. 남은 ${j(item, "은는")} ${total} − ${used} = ${ans}${j(unit, "이에요")}.`
          : `${total}${unit}의 ${j(F(1, d), "은는")} ${total} ÷ ${d} = ${unitCnt}${unit}이므로 ${j(F(n, d), "은는")} ${unitCnt} × ${n} = ${used}${j(unit, "이에요")}. 남은 ${j(item, "은는")} ${total} − ${used} = ${ans}${j(unit, "이에요")}.`;
        return num(
          `${item} ${total}${unit}의 ${j(F(n, d), "을를")} ${act}. 남은 ${j(item, "은는")} 몇 ${unit}일까요?`,
          ans,
          why
        );
      }

      // 5) 똑같이 d조각으로 나눈 음식에서 두 사람이 먹고 남은 부분을 분수로
      const d = R(6, 12);
      const a = R(1, d - 2);
      const b = R(1, d - a - 1);
      const rem = d - a - b;
      const food = pick(["피자", "케이크", "와플", "사과 파이"]);
      const [p1, p2] = pick([
        ["민지", "지호"],
        ["서연이", "준서"],
        ["하윤이", "도윤이"],
        ["수아", "시우"],
        ["유진이", "태윤이"]
      ]);
      return {
        q: `${j(food, "을를")} 똑같이 ${d}조각으로 나누었어요. ${j(p1, "이가")} ${a}조각, ${j(p2, "이가")} ${b}조각을 먹었다면 남은 부분은 전체의 얼마인지 분수로 나타내 보세요.`,
        type: "frac",
        ans: [rem, d],
        noReduce: true,
        why: `먹은 조각은 모두 ${a} + ${b} = ${a + b}조각이에요. 남은 조각은 ${d} − ${a + b} = ${rem}조각이므로 전체의 ${j(F(rem, d), "이에요")}.`
      };
    },

    /* 3학년 · mm·km·초 (어려운 문제) */
    "g3-unit"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 두 구간 거리의 합 이야기 문제 (m끼리 더하면 1000 m 넘음)
      if (kind === 0) {
        const km1 = R(1, 4);
        const m1 = R(10, 19) * 50; // 500 ~ 950 m
        const minM2Step = Math.max(3, Math.ceil((1050 - m1) / 50));
        const m2 = R(minM2Step, 19) * 50; // m1 + m2 >= 1050 m
        const d1 = km1 * 1000 + m1;
        const ans = d1 + m2;
        const [p1, p2, p3] = pick([
          ["집", "도서관", "학교"],
          ["집", "공원", "문구점"],
          ["학교", "우체국", "역"],
          ["놀이터", "빵집", "시장"],
          ["집", "병원", "할머니 댁"]
        ]);
        return num(
          `${p1}에서 ${p2}까지 ${km1} km ${m1} m, ${p2}에서 ${p3}까지 ${m2} m예요. ${p1}에서 ${j(p2, "을를")} 지나 ${p3}까지 거리는 모두 몇 m일까요?`,
          ans,
          `${km1} km ${m1} m = ${com(d1)} m예요. ${com(d1)} + ${m2} = ${com(ans)} m예요.`
        );
      }

      // 2) 끝난 시각 구하기 (초 받아올림 있음, 분은 60 미만, 보기 4개)
      if (kind === 1) {
        const hr = R(1, 11);
        const s1 = R(25, 55);
        const s2 = R(Math.max(15, 65 - s1), 55);
        const sSum = s1 + s2; // 65 ~ 110
        const ansS = sSum - 60; // 5 ~ 50
        const m1 = R(5, 35);
        const m2 = R(6, 57 - m1);
        const ansM = m1 + m2 + 1; // 12 ~ 58
        const fmt = (h, m, s) => `${h}시 ${m}분 ${s}초`;
        const ans = fmt(hr, ansM, ansS);
        const diffS = Math.abs(s1 - s2);
        const candPairs = [
          [ansM - 1, ansS],
          [ansM + 1, ansS],
          [ansM, diffS],
          [ansM - 1, diffS],
          [ansM, (ansS + 10) % 60],
          [ansM - 1, (ansS + 10) % 60]
        ];
        const wrongs = [];
        for (const [wm, ws] of candPairs) {
          if (wm < 0 || wm > 59 || ws < 0 || ws > 59) continue;
          const lbl = fmt(hr, wm, ws);
          if (lbl !== ans && !wrongs.includes(lbl)) wrongs.push(lbl);
          if (wrongs.length === 3) break;
        }
        const choices = shuffle([ans, ...wrongs]);
        const act = pick(["줄넘기 연습", "그림 그리기", "독서", "수학 공부", "피아노 연습", "블록 놀이"]);
        return {
          q: `${hr}시 ${m1}분 ${s1}초에 ${j(act, "을를")} 시작해서 ${m2}분 ${s2}초 동안 했어요. 끝난 시각은 언제일까요?`,
          type: "choice",
          ans,
          choices,
          why: `${s1}초 + ${s2}초 = ${sSum}초 = 1분 ${ansS}초예요. ${m1}분 + ${m2}분 + 1분 = ${ansM}분이므로 끝난 시각은 ${ans}예요.`
        };
      }

      // 3) 걸린 시간을 초로 (같은 시, 초 받아내림 있음, 60 < ans < 300)
      if (kind === 2) {
        const hr = R(1, 11);
        const dm = pick([2, 3, 4, 5]);
        const m1 = R(5, 50);
        const m2 = m1 + dm;
        const s1 = R(20, 55);
        const s2 = R(5, s1 - 5);
        const ansM = dm - 1;
        const ansS = 60 + s2 - s1;
        const ans = ansM * 60 + ansS;
        const act = pick(["달리기", "퍼즐 맞추기", "양치질과 세수", "줄넘기", "책 정리"]);
        return num(
          `${hr}시 ${m1}분 ${s1}초부터 ${hr}시 ${m2}분 ${s2}초까지 ${j(act, "을를")} 했어요. 걸린 시간은 모두 몇 초일까요?`,
          ans,
          `${s2}초에서 ${s1}초를 뺄 수 없어 1분(60초)을 받아내리면 걸린 시간은 ${ansM}분 ${ansS}초예요. ${ansM}분 = ${ansM * 60}초이므로 ${ansM * 60} + ${ansS} = ${ans}초예요.`
        );
      }

      // 4) 나타내는 방법이 다른 세 길이 비교
      if (kind === 3) {
        const wantMax = pick([true, false]);
        let items, unitName;
        if (pick([true, false])) {
          // cm / mm 비교
          unitName = "mm";
          const baseCm = R(3, 12);
          const mm1 = R(1, 9);
          const v1 = baseCm * 10 + mm1;
          const cm2 = pick([baseCm, baseCm + 1]);
          const v2 = cm2 * 10;
          const v3Pool = [];
          for (let v = baseCm * 10 - 9; v <= (baseCm + 1) * 10 + 5; v++) {
            if (v > 0 && v !== v1 && v !== v2 && v % 10 !== 0) v3Pool.push(v);
          }
          const v3 = pick(v3Pool);
          items = [
            { v: v1, label: `${baseCm} cm ${mm1} mm`, note: `${baseCm} cm ${mm1} mm = ${v1} mm` },
            { v: v2, label: `${cm2} cm`, note: `${cm2} cm = ${v2} mm` },
            { v: v3, label: `${v3} mm`, note: "" }
          ];
        } else {
          // km / m 비교
          unitName = "m";
          const baseKm = R(1, 7);
          const m1 = pick([50, 80, 90, 150, 200, 350, 400, 600, 750]);
          const v1 = baseKm * 1000 + m1;
          const km2 = pick([baseKm, baseKm + 1]);
          const v2 = km2 * 1000;
          const v3Pool = [
            baseKm * 1000 - 200,
            baseKm * 1000 + 250,
            baseKm * 1000 + 300,
            baseKm * 1000 + 500,
            baseKm * 1000 + 800,
            baseKm * 1000 + 900
          ].filter(v => v > 0 && v !== v1 && v !== v2);
          const v3 = pick(v3Pool);
          items = [
            { v: v1, label: `${baseKm} km ${m1} m`, note: `${baseKm} km ${m1} m = ${v1} m` },
            { v: v2, label: `${km2} km`, note: `${km2} km = ${v2} m` },
            { v: v3, label: `${v3} m`, note: "" }
          ];
        }
        const ordered = [...items].sort((x, y) => (wantMax ? y.v - x.v : x.v - y.v));
        const best = ordered[0];
        const choices = shuffle(items.map(x => x.label));
        const notes = items.filter(x => x.note).map(x => x.note).join(", ");
        const cmp = wantMax
          ? `${ordered[0].v} ${unitName} &gt; ${ordered[1].v} ${unitName} &gt; ${ordered[2].v} ${unitName}`
          : `${ordered[0].v} ${unitName} &lt; ${ordered[1].v} ${unitName} &lt; ${ordered[2].v} ${unitName}`;
        return {
          q: `다음 세 길이 중에서 ${wantMax ? "가장 긴 것" : "가장 짧은 것"}은 어느 것일까요?`,
          type: "choice",
          ans: best.label,
          choices,
          why: `${notes}예요. ${cmp}이므로 ${wantMax ? "가장 긴 것" : "가장 짧은 것"}은 ${best.label}예요.`
        };
      }

      // 5) 잘못 바꾼 것 바로잡기
      const name = pick(["민지", "지호", "서연이", "준서", "하윤이", "도윤이", "수아", "시우"]);
      if (pick([true, false])) {
        const km = R(1, 8);
        const mt = R(1, 9) * 10;
        const wrong = Number(`${km}${mt}`);
        const ans = km * 1000 + mt;
        return num(
          `${j(name, "은는")} ${km} km ${mt} m를 ${wrong} m라고 잘못 바꾸었어요. 바르게 고치면 몇 m일까요?`,
          ans,
          `1 km = 1000 m이므로 ${km} km는 ${com(km * 1000)} m예요. ${com(km * 1000)} + ${mt} = ${com(ans)} m예요.`
        );
      }
      const min = R(2, 6);
      const sec = R(10, 55);
      const wrong = min * 100 + sec;
      const ans = min * 60 + sec;
      return num(
        `${j(name, "은는")} ${min}분 ${sec}초를 ${wrong}초라고 잘못 바꾸었어요. 바르게 고치면 몇 초일까요?`,
        ans,
        `1분 = 60초이므로 ${min}분은 ${min * 60}초예요. ${min * 60} + ${sec} = ${ans}초예요.`
      );
    },

    /* 3학년 · 원 (어려운 문제) */
    "g3-circle"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const svgWrap = (vw, vh, label, inner) =>
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${label}">${inner}</svg>`;

      // 1) 같은 원 3~5개가 서로 중심을 지나도록 겹쳐 한 줄로 그린 그림
      if (kind === 0) {
        const cnt = pick([3, 4, 5]);
        const r = R(3, 15);
        const ans = r * (cnt + 1);
        const rPx = cnt === 3 ? 46 : cnt === 4 ? 39 : 34;
        const span = (cnt + 1) * rPx;
        const startX = +((260 - span) / 2).toFixed(1);
        const cy = rPx + 34;
        let inner = "";
        for (let i = 0; i < cnt; i++) {
          const cx = +(startX + (i + 1) * rPx).toFixed(1);
          inner += `<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#EEF4FF" fill-opacity="0.55" stroke="#1B2433" stroke-width="2"/>`;
        }
        const cx0 = +(startX + rPx).toFixed(1);
        inner += `<line x1="${startX}" y1="${cy}" x2="${cx0}" y2="${cy}" stroke="#EA4335" stroke-width="2.6" stroke-linecap="round"/>`;
        for (let i = 0; i < cnt; i++) {
          const cx = +(startX + (i + 1) * rPx).toFixed(1);
          inner += `<circle cx="${cx}" cy="${cy}" r="3" fill="#1B2433"/>`;
        }
        // 반지름 라벨을 첫 번째 원 위쪽 바깥(선과 안 겹치게)에 빨간 치수선으로 표시
        const ryTop = 22;
        const rMid = +(startX + rPx / 2).toFixed(1);
        inner += `<line x1="${startX}" y1="${ryTop}" x2="${cx0}" y2="${ryTop}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${startX}" y1="${ryTop - 4}" x2="${startX}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${cx0}" y1="${ryTop - 4}" x2="${cx0}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<text x="${rMid}" y="14" font-size="12" font-weight="800" fill="#EA4335" text-anchor="middle">${r} cm</text>`;
        const by = +(cy + rPx + 14).toFixed(1);
        inner += `<line x1="${startX}" y1="${by}" x2="${+(startX + span).toFixed(1)}" y2="${by}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${startX}" y1="${by - 5}" x2="${startX}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${+(startX + span).toFixed(1)}" y1="${by - 5}" x2="${+(startX + span).toFixed(1)}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<text x="130" y="${+(by + 18).toFixed(1)}" font-size="13.5" font-weight="800" fill="#2B6CE4" text-anchor="middle">□ cm</text>`;
        const vh = Math.ceil(by + 26);
        const svg = svgWrap(260, vh, "서로 중심을 지나도록 겹쳐 그린 원 그림", inner);
        return num(
          `${svg}크기가 같은 원 ${cnt}개를 서로 원의 중심을 지나도록 겹쳐서 한 줄로 그렸어요. 원 한 개의 반지름이 ${r} cm일 때, 양 끝까지의 전체 길이(□)는 몇 cm일까요?`,
          ans,
          `원 ${cnt}개가 서로 중심을 지나도록 겹쳐 있으므로 전체 길이는 반지름이 ${cnt} + 1 = ${cnt + 1}번 이어진 길이예요. ${r} × ${cnt + 1} = ${ans} cm예요.`
        );
      }

      // 2) 직사각형 안에 크기가 같은 원 2~4개가 꼭 맞게 들어 있는 그림
      if (kind === 1) {
        const cnt = pick([2, 3, 4]);
        const r = R(2, 12);
        const d = r * 2;
        const w = d * cnt;
        const ans = (w + d) * 2;
        const rPx = cnt === 2 ? 44 : cnt === 3 ? 35 : 28;
        const rectW = cnt * 2 * rPx;
        const rectH = 2 * rPx;
        const rx = +((260 - rectW) / 2).toFixed(1);
        const ry = 14;
        const cy = +(ry + rPx).toFixed(1);
        let inner = `<rect x="${rx}" y="${ry}" width="${rectW}" height="${rectH}" fill="#FFFDF5" stroke="#1B2433" stroke-width="2.4"/>`;
        for (let i = 0; i < cnt; i++) {
          const cx = +(rx + rPx + i * 2 * rPx).toFixed(1);
          inner += `<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2"/>`;
        }
        const cx0 = +(rx + rPx).toFixed(1);
        inner += `<line x1="${rx}" y1="${cy}" x2="${cx0}" y2="${cy}" stroke="#EA4335" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="${cx0}" cy="${cy}" r="3" fill="#1B2433"/>`;
        const by = +(ry + rectH + 13).toFixed(1);
        const rMid = +(rx + rPx / 2).toFixed(1);
        inner += `<line x1="${rx}" y1="${by}" x2="${cx0}" y2="${by}" stroke="#EA4335" stroke-width="1.7"/>` +
          `<line x1="${rx}" y1="${by - 5}" x2="${rx}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.7"/>` +
          `<line x1="${cx0}" y1="${by - 5}" x2="${cx0}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.7"/>` +
          `<text x="${rMid}" y="${+(by + 17).toFixed(1)}" font-size="12.5" font-weight="800" fill="#EA4335" text-anchor="middle">${r} cm</text>`;
        const vh = Math.ceil(by + 25);
        const svg = svgWrap(260, vh, "직사각형 안에 크기가 같은 원이 꼭 맞게 들어 있는 그림", inner);
        return num(
          `${svg}직사각형 안에 크기가 같은 원 ${cnt}개가 꼭 맞게 한 줄로 들어 있어요. 원 한 개의 반지름이 ${r} cm일 때, 직사각형의 네 변의 길이의 합은 몇 cm일까요?`,
          ans,
          `직사각형의 세로는 원의 지름과 같아 ${r} × 2 = ${d} cm이고, 가로는 ${d} × ${cnt} = ${w} cm예요. 네 변의 길이의 합은 ${w} + ${d} + ${w} + ${d} = ${ans} cm예요.`
        );
      }

      // 3) 큰 원 안에 크기가 같은 작은 원 2개가 지름 위에 꼭 맞게 나란히 들어 있는 그림
      if (kind === 2) {
        const rSmall = R(3, 22);
        const dSmall = rSmall * 2;
        const dBig = rSmall * 4;
        const givenBig = pick([true, false]);
        const cx = 120, Rpx = 64, rPx = 32, cy = Rpx + 34;
        const rx1 = cx + rPx;
        const rx2 = cx + Rpx;
        let inner = `<circle cx="${cx}" cy="${cy}" r="${Rpx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2"/>` +
          `<circle cx="${cx - rPx}" cy="${cy}" r="${rPx}" fill="#FFF8E1" stroke="#1B2433" stroke-width="2"/>` +
          `<circle cx="${cx + rPx}" cy="${cy}" r="${rPx}" fill="#FFF8E1" stroke="#1B2433" stroke-width="2"/>` +
          `<line x1="${rx1}" y1="${cy}" x2="${rx2}" y2="${cy}" stroke="#EA4335" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="${rx1}" cy="${cy}" r="3" fill="#1B2433"/>`;
        // 작은 원 반지름 치수선 (큰 원 위쪽 바깥, 빨간 반지름 선과 같은 가로 위치)
        const ryTop = 22;
        const rMid = +((rx1 + rx2) / 2).toFixed(1);
        const rLabel = givenBig ? "□ cm" : `${rSmall} cm`;
        inner += `<line x1="${rx1}" y1="${ryTop}" x2="${rx2}" y2="${ryTop}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${rx1}" y1="${ryTop - 4}" x2="${rx1}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${rx2}" y1="${ryTop - 4}" x2="${rx2}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<text x="${rMid}" y="14" font-size="12" font-weight="800" fill="#EA4335" text-anchor="middle">${rLabel}</text>`;
        // 큰 원 지름 치수선 (아래쪽 바깥)
        const by = cy + Rpx + 14;
        const dLabel = givenBig ? `${dBig} cm` : "□ cm";
        inner += `<line x1="${cx - Rpx}" y1="${by}" x2="${cx + Rpx}" y2="${by}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${cx - Rpx}" y1="${by - 5}" x2="${cx - Rpx}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${cx + Rpx}" y1="${by - 5}" x2="${cx + Rpx}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<text x="${cx}" y="${by + 18}" font-size="13.5" font-weight="800" fill="#2B6CE4" text-anchor="middle">${dLabel}</text>`;
        const svg = svgWrap(240, by + 26, "큰 원 안에 작은 원 2개가 나란히 들어 있는 그림", inner);
        if (givenBig) {
          return num(
            `${svg}큰 원 안에 크기가 같은 작은 원 2개가 큰 원의 지름 위에 꼭 맞게 나란히 들어 있어요. 큰 원의 지름이 ${dBig} cm일 때, 작은 원 한 개의 반지름(□)은 몇 cm일까요?`,
            rSmall,
            `작은 원 한 개의 지름은 큰 원의 지름의 반이므로 ${dBig} ÷ 2 = ${dSmall} cm예요. 작은 원의 반지름은 ${dSmall} ÷ 2 = ${rSmall} cm예요.`
          );
        }
        return num(
          `${svg}큰 원 안에 크기가 같은 작은 원 2개가 큰 원의 지름 위에 꼭 맞게 나란히 들어 있어요. 작은 원 한 개의 반지름이 ${rSmall} cm일 때, 큰 원의 지름(□)은 몇 cm일까요?`,
          dBig,
          `작은 원 한 개의 지름은 ${rSmall} × 2 = ${dSmall} cm예요. 큰 원의 지름은 작은 원 2개의 지름과 같으므로 ${dSmall} × 2 = ${dBig} cm예요.`
        );
      }

      // 4) 서로 다른 두 원이 맞닿은 그림 (중심 사이 거리 + 한 원 반지름 → 다른 원 지름)
      if (kind === 3) {
        const r1 = R(4, 18);
        const r2Pool = [];
        for (let x = 4; x <= 18; x++) if (Math.abs(x - r1) >= 2 && x * 2 !== r1) r2Pool.push(x);
        const r2 = pick(r2Pool);
        const dist = r1 + r2;
        const ans = r2 * 2;
        const rPx1 = r1 > r2 ? 46 : 34;
        const rPx2 = r1 > r2 ? 34 : 46;
        const totalW = 2 * (rPx1 + rPx2);
        const startX = +((260 - totalW) / 2).toFixed(1);
        const cx1 = +(startX + rPx1).toFixed(1);
        const cx2 = +(startX + 2 * rPx1 + rPx2).toFixed(1);
        const cy = Math.max(rPx1, rPx2) + 34;
        let inner = `<circle cx="${cx1}" cy="${cy}" r="${rPx1}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.1"/>` +
          `<circle cx="${cx2}" cy="${cy}" r="${rPx2}" fill="#FFF8E1" stroke="#1B2433" stroke-width="2.1"/>` +
          `<text x="${cx1}" y="${+(cy - rPx1 / 2).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">가</text>` +
          `<text x="${cx2}" y="${+(cy - rPx2 / 2).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">나</text>` +
          `<line x1="${cx1}" y1="${cy}" x2="${cx2}" y2="${cy}" stroke="#2B6CE4" stroke-width="2" stroke-dasharray="4 3"/>` +
          `<line x1="${startX}" y1="${cy}" x2="${cx1}" y2="${cy}" stroke="#EA4335" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="${cx1}" cy="${cy}" r="3.2" fill="#1B2433"/>` +
          `<circle cx="${cx2}" cy="${cy}" r="3.2" fill="#1B2433"/>`;
        // 가의 반지름 치수선 (원 가 위쪽 바깥, 빨간 반지름 선과 같은 가로 위치)
        const ryTop = cy - rPx1 - 12;
        const rMid = +(startX + rPx1 / 2).toFixed(1);
        inner += `<line x1="${startX}" y1="${ryTop}" x2="${cx1}" y2="${ryTop}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${startX}" y1="${ryTop - 4}" x2="${startX}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<line x1="${cx1}" y1="${ryTop - 4}" x2="${cx1}" y2="${ryTop + 4}" stroke="#EA4335" stroke-width="1.6"/>` +
          `<text x="${rMid}" y="${ryTop - 8}" font-size="12" font-weight="800" fill="#EA4335" text-anchor="middle">${r1} cm</text>`;
        // 중심 사이 거리 치수선 (아래쪽 바깥)
        const by = cy + Math.max(rPx1, rPx2) + 14;
        inner += `<line x1="${cx1}" y1="${cy + 4}" x2="${cx1}" y2="${by}" stroke="#2B6CE4" stroke-width="1.2" stroke-dasharray="3 3"/>` +
          `<line x1="${cx2}" y1="${cy + 4}" x2="${cx2}" y2="${by}" stroke="#2B6CE4" stroke-width="1.2" stroke-dasharray="3 3"/>` +
          `<line x1="${cx1}" y1="${by}" x2="${cx2}" y2="${by}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${cx1}" y1="${by - 5}" x2="${cx1}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${cx2}" y1="${by - 5}" x2="${cx2}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<text x="${+((cx1 + cx2) / 2).toFixed(1)}" y="${by + 18}" font-size="13" font-weight="800" fill="#2B6CE4" text-anchor="middle">${dist} cm</text>`;
        const svg = svgWrap(260, by + 26, "크기가 다른 두 원 가, 나가 맞닿아 있는 그림", inner);
        return num(
          `${svg}두 원 가, 나가 맞닿아 있어요. 원 가의 반지름이 ${r1} cm이고 두 원의 중심 사이의 거리가 ${dist} cm일 때, 원 나의 지름은 몇 cm일까요?`,
          ans,
          `원 나의 반지름은 ${dist} − ${r1} = ${r2} cm예요. 지름은 반지름의 2배이므로 ${r2} × 2 = ${ans} cm예요.`
        );
      }

      // 5) 크기가 같은 원 3개가 서로 맞닿아 있고 세 중심을 이은 삼각형 그림
      const r = R(3, 18);
      const d = r * 2;
      const ans = d * 3;
      const givenR = pick([true, false]);
      const rPx = 36;
      const hTri = +(2 * rPx * Math.sqrt(3) / 2).toFixed(1);
      const cx0 = 120, cy0 = 48;
      const cx1 = cx0 - rPx, cy1 = +(cy0 + hTri).toFixed(1);
      const cx2 = cx0 + rPx, cy2 = cy1;
      let inner = `<circle cx="${cx0}" cy="${cy0}" r="${rPx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2"/>` +
        `<circle cx="${cx1}" cy="${cy1}" r="${rPx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2"/>` +
        `<circle cx="${cx2}" cy="${cy2}" r="${rPx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2"/>` +
        `<polygon points="${cx0},${cy0} ${cx1},${cy1} ${cx2},${cy2}" fill="#2B6CE4" fill-opacity="0.14" stroke="#2B6CE4" stroke-width="2.5" stroke-linejoin="round"/>`;
      const by = +(cy1 + rPx + 12).toFixed(1);
      const vh = Math.ceil(by + 25);
      if (givenR) {
        inner += `<line x1="${cx2}" y1="${cy2}" x2="${cx2 + rPx}" y2="${cy2}" stroke="#EA4335" stroke-width="2.6" stroke-linecap="round"/>` +
          `<line x1="${cx2}" y1="${by}" x2="${cx2 + rPx}" y2="${by}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${cx2}" y1="${by - 5}" x2="${cx2}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${cx2 + rPx}" y1="${by - 5}" x2="${cx2 + rPx}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<text x="${cx2 + rPx / 2}" y="${+(by + 17).toFixed(1)}" font-size="12.5" font-weight="800" fill="#EA4335" text-anchor="middle">${r} cm</text>`;
      } else {
        inner += `<line x1="${cx1 - rPx}" y1="${by}" x2="${cx1 + rPx}" y2="${by}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${cx1 - rPx}" y1="${by - 5}" x2="${cx1 - rPx}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${cx1 + rPx}" y1="${by - 5}" x2="${cx1 + rPx}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<text x="${cx1}" y="${+(by + 17).toFixed(1)}" font-size="12.5" font-weight="800" fill="#EA4335" text-anchor="middle">${d} cm</text>`;
      }
      inner += `<circle cx="${cx0}" cy="${cy0}" r="3.2" fill="#1B2433"/>` +
        `<circle cx="${cx1}" cy="${cy1}" r="3.2" fill="#1B2433"/>` +
        `<circle cx="${cx2}" cy="${cy2}" r="3.2" fill="#1B2433"/>`;
      const svg = svgWrap(240, vh, "크기가 같은 원 3개가 맞닿아 있고 세 중심을 이은 삼각형 그림", inner);
      if (givenR) {
        return num(
          `${svg}크기가 같은 원 3개가 서로 맞닿아 있고, 세 원의 중심을 이어 삼각형을 그렸어요. 원 한 개의 반지름이 ${r} cm일 때, 삼각형의 세 변의 길이의 합은 몇 cm일까요?`,
          ans,
          `삼각형의 한 변은 원의 반지름 2개를 이은 길이이므로 ${r} × 2 = ${d} cm예요. 세 변의 길이가 모두 같으므로 ${d} × 3 = ${ans} cm예요.`
        );
      }
      return num(
        `${svg}크기가 같은 원 3개가 서로 맞닿아 있고, 세 원의 중심을 이어 삼각형을 그렸어요. 원 한 개의 지름이 ${d} cm일 때, 삼각형의 세 변의 길이의 합은 몇 cm일까요?`,
        ans,
        `삼각형의 한 변의 길이는 원의 반지름 2개, 즉 지름과 같아 ${d} cm예요. 세 변의 길이의 합은 ${d} × 3 = ${ans} cm예요.`
      );
    },

    /* 3학년 · 직각과 직각삼각형·직사각형·정사각형 (어려운 문제) */
    "g3-right"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const svgWrap = (vw, vh, label, inner) =>
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${label}">${inner}</svg>`;

      // 1) 둘레가 같은 정사각형 한 변의 길이 (네 변의 합 36 이하, 가로+세로 짝수, 가로≠세로)
      if (kind === 0) {
        const ans = R(4, 9);
        const perim = ans * 4;
        const half = ans * 2;
        const h = R(2, ans - 1);
        const w = half - h;
        return num(
          `가로가 ${w} cm, 세로가 ${h} cm인 직사각형이 있어요. 이 직사각형과 네 변의 길이의 합이 같은 정사각형의 한 변의 길이는 몇 cm일까요?`,
          ans,
          `직사각형의 네 변의 길이의 합은 ${w} + ${h} + ${w} + ${h} = ${perim} cm예요. 정사각형은 네 변의 길이가 모두 같으므로 한 변은 ${perim} ÷ 4 = ${ans} cm예요.`
        );
      }

      // 2) 직사각형의 네 변의 길이의 합과 가로를 주고 세로(□) 구하기
      if (kind === 1) {
        const h = R(3, 9);
        const w = R(h + 2, 16);
        const perim = (w + h) * 2;
        const sc = Math.min(154 / w, 74 / h);
        const rw = +(w * sc).toFixed(1);
        const rh = +(h * sc).toFixed(1);
        const rx = +((240 - rw - 42) / 2).toFixed(1);
        const ry = 16;
        const m = 8;
        const inner =
          `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.3"/>` +
          `<path d="M ${rx + m} ${ry} V ${ry + m} H ${rx} M ${rx + rw - m} ${ry} V ${ry + m} H ${rx + rw} M ${rx + m} ${ry + rh} V ${ry + rh - m} H ${rx} M ${rx + rw - m} ${ry + rh} V ${ry + rh - m} H ${rx + rw}" fill="none" stroke="#4A566B" stroke-width="1.3"/>` +
          `<text x="${+(rx + rw / 2).toFixed(1)}" y="${+(ry + rh + 19).toFixed(1)}" font-size="13.5" font-weight="800" fill="#2B6CE4" text-anchor="middle">${w} cm</text>` +
          `<text x="${+(rx + rw + 10).toFixed(1)}" y="${+(ry + rh / 2).toFixed(1)}" font-size="13.5" font-weight="800" fill="#EA4335" text-anchor="start" dominant-baseline="central">□ cm</text>`;
        const vh = Math.ceil(ry + rh + 28);
        const svg = svgWrap(240, vh, "가로 길이가 적혀 있고 세로가 네모로 표시된 직사각형 그림", inner);
        return num(
          `${svg}네 변의 길이의 합이 ${perim} cm인 직사각형이 있어요. 가로가 ${w} cm일 때, 세로(□)는 몇 cm일까요?`,
          h,
          `가로 두 변의 합은 ${w} + ${w} = ${w * 2} cm이므로 세로 두 변의 합은 ${perim} − ${w * 2} = ${h * 2} cm예요. 세로 한 변은 ${h * 2} ÷ 2 = ${h} cm예요.`
        );
      }

      // 3) 똑같은 정사각형 2~5개를 한 줄로 이어 붙여 만든 직사각형의 네 변의 길이의 합
      if (kind === 2) {
        const cnt = pick([2, 3, 4, 5]);
        const s = R(2, 9);
        const w = s * cnt;
        const ans = (w + s) * 2;
        const cell = cnt === 2 ? 64 : cnt === 3 ? 56 : cnt === 4 ? 48 : 40;
        const totalW = cnt * cell;
        const rx = +((260 - totalW) / 2).toFixed(1);
        const ry = 16;
        let inner = `<rect x="${rx}" y="${ry}" width="${totalW}" height="${cell}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4"/>`;
        for (let i = 1; i < cnt; i++) {
          const x = +(rx + i * cell).toFixed(1);
          inner += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry + cell}" stroke="#4A566B" stroke-width="1.6"/>`;
        }
        const by = ry + cell + 12;
        const xEnd = +(rx + cell).toFixed(1);
        inner += `<line x1="${rx}" y1="${by}" x2="${xEnd}" y2="${by}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${rx}" y1="${by - 5}" x2="${rx}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<line x1="${xEnd}" y1="${by - 5}" x2="${xEnd}" y2="${by + 5}" stroke="#EA4335" stroke-width="1.8"/>` +
          `<text x="${+(rx + cell / 2).toFixed(1)}" y="${by + 17}" font-size="12.5" font-weight="800" fill="#EA4335" text-anchor="middle">${s} cm</text>`;
        const vh = by + 26;
        const svg = svgWrap(260, vh, "똑같은 정사각형 여러 개를 한 줄로 이어 붙여 만든 직사각형 그림", inner);
        return num(
          `${svg}한 변이 ${s} cm인 똑같은 정사각형 ${cnt}개를 한 줄로 겹치지 않게 이어 붙여 직사각형을 만들었어요. 만든 직사각형의 네 변의 길이의 합은 몇 cm일까요?`,
          ans,
          `이어 붙인 안쪽 선은 더하지 않고 바깥쪽 네 변만 더해요. 직사각형의 가로는 ${s} × ${cnt} = ${w} cm, 세로는 ${s} cm이므로 네 변의 길이의 합은 ${w} + ${s} + ${w} + ${s} = ${ans} cm예요.`
        );
      }

      // 4) 크고 작은 사각형 세기 SVG (정사각형 격자 또는 한 줄 직사각형)
      if (kind === 3) {
        if (pick([true, false])) {
          // 정사각형 격자: 2×2, 2×3, 3×3, 2×4
          const [rows, cols] = pick([[2, 2], [2, 3], [3, 3], [2, 4]]);
          const c1 = rows * cols;
          const c4 = (rows - 1) * (cols - 1);
          const c9 = rows >= 3 && cols >= 3 ? (rows - 2) * (cols - 2) : 0;
          const ans = c1 + c4 + c9;
          const cell = cols === 4 || rows === 3 ? 44 : 50;
          const gw = cols * cell;
          const gh = rows * cell;
          const gx = +((240 - gw) / 2).toFixed(1);
          const gy = 14;
          let inner = `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4"/>`;
          for (let c = 1; c < cols; c++) {
            const x = +(gx + c * cell).toFixed(1);
            inner += `<line x1="${x}" y1="${gy}" x2="${x}" y2="${gy + gh}" stroke="#1B2433" stroke-width="1.8"/>`;
          }
          for (let r = 1; r < rows; r++) {
            const y = +(gy + r * cell).toFixed(1);
            inner += `<line x1="${gx}" y1="${y}" x2="${gx + gw}" y2="${y}" stroke="#1B2433" stroke-width="1.8"/>`;
          }
          const svg = svgWrap(240, gh + 28, "크기가 같은 정사각형 칸으로 나눈 격자 그림", inner);
          const why = c9 > 0
            ? `1칸짜리 정사각형 ${c1}개, 4칸짜리 정사각형 ${c4}개, 9칸짜리 정사각형 ${c9}개예요. 모두 ${c1} + ${c4} + ${c9} = ${ans}개예요.`
            : `1칸짜리 정사각형 ${c1}개, 4칸짜리 정사각형 ${c4}개예요. 모두 ${c1} + ${c4} = ${ans}개예요.`;
          return num(
            `${svg}크기가 같은 정사각형 칸으로 나눈 그림에서 찾을 수 있는 크고 작은 정사각형은 모두 몇 개일까요?`,
            ans,
            why
          );
        }
        // 한 줄로 3~5칸 나눈 직사각형 (각 칸은 세로가 더 긴 직사각형)
        const n = pick([3, 4, 5]);
        const ans = (n * (n + 1)) / 2;
        const cellW = n === 5 ? 38 : n === 4 ? 44 : 50;
        const cellH = 74;
        const gw = n * cellW;
        const gx = +((240 - gw) / 2).toFixed(1);
        const gy = 14;
        let inner = `<rect x="${gx}" y="${gy}" width="${gw}" height="${cellH}" fill="#FFF8E1" stroke="#1B2433" stroke-width="2.4"/>`;
        for (let i = 1; i < n; i++) {
          const x = +(gx + i * cellW).toFixed(1);
          inner += `<line x1="${x}" y1="${gy}" x2="${x}" y2="${gy + cellH}" stroke="#1B2433" stroke-width="1.8"/>`;
        }
        const svg = svgWrap(240, cellH + 28, "한 줄로 여러 칸 나눈 직사각형 그림", inner);
        const parts = Array.from({ length: n }, (_, i) => `${i + 1}칸짜리 ${n - i}개`).join(", ");
        const sumExpr = Array.from({ length: n }, (_, i) => n - i).join(" + ");
        return num(
          `${svg}직사각형을 한 줄로 ${n}칸으로 나눈 그림에서 찾을 수 있는 크고 작은 직사각형은 모두 몇 개일까요?`,
          ans,
          `${parts}예요. 모두 ${sumExpr} = ${ans}개예요.`
        );
      }

      // 5) 직사각형 종이에서 가장 큰 정사각형을 잘라 내고 남은 직사각형의 네 변의 길이의 합
      const h = R(4, 12);
      const remPool = [];
      for (let x = Math.max(2, Math.ceil(h * 0.35)); x <= Math.min(14, Math.floor(h * 1.6)); x++) {
        if (x !== h) remPool.push(x);
      }
      const remW = pick(remPool);
      const w = h + remW;
      const ans = (remW + h) * 2;
      const sc = Math.min(180 / w, 84 / h);
      const rw = +(w * sc).toFixed(1);
      const rh = +(h * sc).toFixed(1);
      const sqW = rh;
      const rx = +((260 - rw + 36) / 2).toFixed(1);
      const ry = 14;
      const cutX = +(rx + sqW).toFixed(1);
      const by = +(ry + rh + 13).toFixed(1);
      const inner =
        `<rect x="${rx}" y="${ry}" width="${sqW}" height="${rh}" fill="#EEF4FF"/>` +
        `<rect x="${cutX}" y="${ry}" width="${+(rw - sqW).toFixed(1)}" height="${rh}" fill="#FFF8E1"/>` +
        `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="none" stroke="#1B2433" stroke-width="2.3"/>` +
        `<line x1="${cutX}" y1="${ry}" x2="${cutX}" y2="${+(ry + rh).toFixed(1)}" stroke="#EA4335" stroke-width="2.2" stroke-dasharray="5 4"/>` +
        `<text x="${+(rx - 8).toFixed(1)}" y="${+(ry + rh / 2).toFixed(1)}" font-size="13" font-weight="800" fill="#2B6CE4" text-anchor="end" dominant-baseline="central">${h} cm</text>` +
        `<line x1="${rx}" y1="${by}" x2="${+(rx + rw).toFixed(1)}" y2="${by}" stroke="#2B6CE4" stroke-width="1.8"/>` +
        `<line x1="${rx}" y1="${by - 5}" x2="${rx}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
        `<line x1="${+(rx + rw).toFixed(1)}" y1="${by - 5}" x2="${+(rx + rw).toFixed(1)}" y2="${by + 5}" stroke="#2B6CE4" stroke-width="1.8"/>` +
        `<text x="${+(rx + rw / 2).toFixed(1)}" y="${+(by + 17).toFixed(1)}" font-size="13" font-weight="800" fill="#2B6CE4" text-anchor="middle">${w} cm</text>`;
      const vh = Math.ceil(by + 25);
      const svg = svgWrap(260, vh, "직사각형 종이에서 한쪽 끝에 가장 큰 정사각형을 점선으로 표시한 그림", inner);
      return num(
        `${svg}가로가 ${w} cm, 세로가 ${h} cm인 직사각형 모양 종이에서 가장 큰 정사각형을 한쪽 끝에 붙여 점선을 따라 잘라 냈어요. 남은 직사각형의 네 변의 길이의 합은 몇 cm일까요?`,
        ans,
        `잘라 낸 가장 큰 정사각형의 한 변은 세로와 같은 ${h} cm이므로 남은 직사각형의 가로는 ${w} − ${h} = ${remW} cm, 세로는 ${h} cm예요. 네 변의 길이의 합은 ${remW} + ${h} + ${remW} + ${h} = ${ans} cm예요.`
      );
    },

    /* 3학년 · 들이와 무게 (어려운 문제) */
    "g3-weight"() {
      const kind = pick([0, 1, 2, 3, 4]);
      // 단위(L/mL는 받침 없음, kg/g은 ㅁ받침)에 알맞은 조사 붙이기
      const uj = (val, u, t) => {
        const has = u === "kg" || u === "g";
        const P = {
          은는: has ? "은" : "는",
          이가: has ? "이" : "가",
          을를: has ? "을" : "를",
          과와: has ? "과" : "와",
          으로: has ? "으로" : "로",
          이에요: has ? "이에요" : "예요",
          이라고: has ? "이라고" : "라고"
        };
        return (val === "" ? u : `${val} ${u}`) + P[t];
      };

      // 1) 처음 양 구하기 (받아올림 있음, 들이/무게 혼합)
      if (kind === 0) {
        const isVol = pick([true, false]);
        const bigU = isVol ? "L" : "kg";
        const smallU = isVol ? "mL" : "g";
        const a1 = R(1, 3), a2 = R(1, 3);
        const b1 = R(3, 9) * 100;
        const b2 = R(11 - b1 / 100, 9) * 100;
        const ans = (a1 + a2) * 1000 + b1 + b2;
        const bigSum = a1 + a2 + Math.floor((b1 + b2) / 1000);
        const smallRem = (b1 + b2) % 1000;
        const sc = isVol
          ? pick([
              { box: "물통", item: "물", act: "덜어 냈더니", past: "덜어 낸", exist: "있던" },
              { box: "주전자", item: "보리차", act: "따라 냈더니", past: "따라 낸", exist: "들어 있던" },
              { box: "큰 병", item: "주스", act: "덜어 냈더니", past: "덜어 낸", exist: "들어 있던" }
            ])
          : pick([
              { box: "쌀통", item: "쌀", act: "덜어 냈더니", past: "덜어 낸", exist: "있던" },
              { box: "자루", item: "밀가루", act: "덜어 냈더니", past: "덜어 낸", exist: "들어 있던" },
              { box: "상자", item: "설탕", act: "덜어 냈더니", past: "덜어 낸", exist: "들어 있던" }
            ]);
        return num(
          `${sc.box}에서 ${j(sc.item, "을를")} ${a1} ${bigU} ${b1} ${smallU} ${sc.act} ${uj(`${a2} ${bigU} ${b2}`, smallU, "이가")} 남았어요. 처음 ${sc.box}에 ${sc.exist} ${j(sc.item, "은는")} 모두 몇 ${smallU}일까요?`,
          ans,
          `${sc.past} 양과 남은 양을 더하면 ${a1} ${bigU} ${b1} ${smallU} + ${a2} ${bigU} ${b2} ${smallU} = ${uj(`${bigSum} ${bigU} ${smallRem}`, smallU, "이에요")}. ${uj("", smallU, "으로")} 바꾸면 ${uj(com(ans), smallU, "이에요")}.`
        );
      }

      // 2) 빈 그릇 무게 빼기 (한 개 무게 g)
      if (kind === 1) {
        const pool = [];
        for (let n = 2; n <= 6; n++) {
          for (let each = 200; each <= 500; each += 100) {
            for (let empty = 200; empty <= 600; empty += 100) {
              const total = n * each + empty;
              if (total > 1000 && total % 1000 !== 0) pool.push([n, each, empty, total]);
            }
          }
        }
        const [n, each, empty, total] = pick(pool);
        const kg = Math.floor(total / 1000);
        const remG = total % 1000;
        const fruitW = n * each;
        const fruitHund = fruitW / 100;
        const eachHund = each / 100;
        const sc = pick([
          { item: "사과", box: "바구니" },
          { item: "배", box: "바구니" },
          { item: "오렌지", box: "상자" },
          { item: "참외", box: "바구니" },
          { item: "감자", box: "상자" }
        ]);
        return num(
          `무게가 똑같은 ${sc.item} ${n}개를 담은 ${sc.box}의 무게는 ${kg} kg ${remG} g이고, 빈 ${sc.box}의 무게는 ${empty} g이에요. ${sc.item} 한 개의 무게는 몇 g일까요?`,
          each,
          `빈 ${sc.box}의 무게를 빼면 ${sc.item} ${n}개의 무게는 ${com(total)} − ${empty} = ${com(fruitW)} g이에요. ${com(fruitW)} g은 100 g이 ${fruitHund}개이므로 한 개는 ${fruitHund} ÷ ${n} = ${eachHund}개, 곧 ${each} g이에요.`
        );
      }

      // 3) 두 단계 이야기 (받아내림으로 마시고 더 붓기)
      if (kind === 2) {
        const a = R(1, 4);
        const b = R(1, 7) * 100;
        const c = R(b / 100 + 1, 9) * 100;
        const d = pick([100, 200, 300, 400, 500, 600, 700, 800, 900].filter(x => x !== c));
        const start = a * 1000 + b;
        const after = start - c;
        const ans = after + d;
        const drink = pick(["물", "주스", "우유", "보리차"]);
        return num(
          `${j(drink, "이가")} ${a} L ${b} mL 있었는데 ${c} mL를 마시고 ${d} mL를 더 부었어요. 지금은 모두 몇 mL일까요?`,
          ans,
          `${a} L ${b} mL = ${com(start)} mL에서 ${c} mL를 마시면 ${com(start)} − ${c} = ${com(after)} mL예요. 여기에 ${d} mL를 더 부으면 ${com(after)} + ${d} = ${com(ans)} mL예요.`
        );
      }

      // 4) 잘못 바꾼 것 바로잡기 (작은 단위 10~90, 10 단위)
      if (kind === 3) {
        const isVol = pick([true, false]);
        const bigU = isVol ? "L" : "kg";
        const smallU = isVol ? "mL" : "g";
        const name = pick(["민지", "지호", "서연", "현우", "유진", "도윤"]);
        const a = R(1, 9);
        const b = R(1, 9) * 10;
        const wrong = a * 100 + b;
        const ans = a * 1000 + b;
        return num(
          `${j(name, "은는")} ${uj(`${a} ${bigU} ${b}`, smallU, "을를")} ${uj(wrong, smallU, "이라고")} 잘못 바꾸었어요. 바르게 고치면 몇 ${smallU}일까요?`,
          ans,
          `1 ${bigU} = 1,000 ${smallU}이므로 ${a} ${bigU} = ${uj(com(a * 1000), smallU, "이에요")}. 여기에 ${uj(b, smallU, "을를")} 더하면 ${com(a * 1000)} + ${b} = ${uj(com(ans), smallU, "이에요")}.`
        );
      }

      // 5) 나타내는 방법이 다른 세 양 비교 (choice)
      const isVol = pick([true, false]);
      const bigU = isVol ? "L" : "kg";
      const smallU = isVol ? "mL" : "g";
      const wantMax = pick([true, false]);
      const base = R(1, 6);
      const s1 = pick([40, 50, 80, 90, 150, 200, 350, 400, 600, 750, 850]);
      const v1 = base * 1000 + s1;
      const b2 = pick([base, base + 1]);
      const v2 = b2 * 1000;
      const v3Pool = [
        base * 1000 - 200,
        base * 1000 + 100,
        base * 1000 + 300,
        base * 1000 + 500,
        base * 1000 + 800,
        base * 1000 + 900,
        (base + 1) * 1000 + 200
      ].filter(v => v > 0 && v !== v1 && v !== v2 && v % 1000 !== 0);
      const v3 = pick(v3Pool);
      const items = [
        { v: v1, label: `${base} ${bigU} ${s1} ${smallU}`, note: `${base} ${bigU} ${s1} ${smallU} = ${com(v1)} ${smallU}` },
        { v: v2, label: `${b2} ${bigU}`, note: `${b2} ${bigU} = ${com(v2)} ${smallU}` },
        { v: v3, label: `${com(v3)} ${smallU}`, note: "" }
      ];
      const ordered = [...items].sort((x, y) => (wantMax ? y.v - x.v : x.v - y.v));
      const best = ordered[0];
      const choices = shuffle(items.map(x => x.label));
      const kindWord = isVol ? "들이" : "무게";
      const askWord = isVol
        ? (wantMax ? "가장 많은 것" : "가장 적은 것")
        : (wantMax ? "가장 무거운 것" : "가장 가벼운 것");
      const notes = items.filter(x => x.note).map(x => x.note).join(", ");
      const cmp = wantMax
        ? `${com(ordered[0].v)} ${smallU} &gt; ${com(ordered[1].v)} ${smallU} &gt; ${com(ordered[2].v)} ${smallU}`
        : `${com(ordered[0].v)} ${smallU} &lt; ${com(ordered[1].v)} ${smallU} &lt; ${com(ordered[2].v)} ${smallU}`;
      const endCop = isVol ? "예요" : "이에요";
      return {
        q: `다음 세 ${kindWord} 중에서 ${askWord}은 어느 것일까요?`,
        type: "choice",
        ans: best.label,
        choices,
        why: `${notes}${endCop}. ${cmp}이므로 ${askWord}은 ${best.label}${endCop}.`
      };
    },

    /* 4학년 · 큰 수 (어려운 문제) */
    "g4-big"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 숫자 카드 6장(0 꼭 포함)으로 가장 큰 / 가장 작은 여섯 자리 수
      if (kind === 0) {
        const nonZero = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
        const cards = shuffle([0, ...nonZero]);
        const asc = [...nonZero].sort((a, b) => a - b);
        const desc = [...asc].reverse();
        const big = Number([...desc, 0].join(""));
        const small = Number([asc[0], 0, ...asc.slice(1)].join(""));
        const wantBig = pick([true, false]);
        if (wantBig) {
          return num(
            `숫자 카드 ${cardRow(cards)} 여섯 장을 한 번씩만 모두 써서 만들 수 있는 가장 큰 여섯 자리 수는 얼마일까요?`,
            big,
            `가장 큰 여섯 자리 수는 큰 숫자부터 차례대로 놓아야 하므로 ${j(com(big), "이에요")}.`
          );
        }
        return num(
          `숫자 카드 ${cardRow(cards)} 여섯 장을 한 번씩만 모두 써서 만들 수 있는 가장 작은 여섯 자리 수는 얼마일까요?`,
          small,
          `0은 맨 앞에 올 수 없으므로 0 다음으로 작은 숫자 ${j(asc[0], "을를")} 맨 앞에 놓고, 그다음에 0과 나머지 숫자를 작은 순서대로 놓아 ${j(com(small), "을를")} 만들어요.`
        );
      }

      // 2) 거꾸로 뛰어 세기 (□만의 □ 구하기)
      if (kind === 1) {
        const step = pick([10, 100, 1000]);
        const times = R(3, 6);
        const delta = step * times;
        const maxAns = Math.floor((9999 - delta) / 10);
        const ans = R(101, maxAns) * 10;
        const end = ans + delta;
        const stepStr = `${com(step)}만`;
        const deltaStr = `${com(delta)}만`;
        const endStr = `${com(end)}만`;
        const ansStr = `${com(ans)}만`;
        return num(
          `어떤 수에서 ${stepStr}씩 커지게 ${times}번 뛰어 세었더니 ${endStr}이 되었어요. 어떤 수는 몇만일까요? (□만의 □에 들어갈 수를 써요.)`,
          ans,
          `${stepStr}씩 ${times}번 뛰어 세면 ${deltaStr}만큼 커지므로 거꾸로 빼면 ${endStr} − ${deltaStr} = ${ansStr}이에요. 따라서 □ 안에 들어갈 수는 ${j(com(ans), "이에요")}.`
        );
      }

      // 3) 같은 숫자가 나타내는 값 비교 (여덟 자리 수, ㉠과 ㉡)
      if (kind === 2) {
        const P8 = ["천만의 자리", "백만의 자리", "십만의 자리", "만의 자리", "천의 자리", "백의 자리", "십의 자리", "일의 자리"];
        const d = R(1, 9);
        const diff = pick([1, 2, 3, 4]);
        const i1 = R(0, 7 - diff);
        const i2 = i1 + diff;
        const others = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== d)).slice(0, 6);
        if (i1 !== 0 && others[0] === 0) [others[0], others[1]] = [others[1], others[0]];
        const digs = [];
        let oi = 0;
        for (let idx = 0; idx < 8; idx++) {
          digs.push(idx === i1 || idx === i2 ? d : others[oi++]);
        }
        const mark = (ch, tag) =>
          `<span style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.15">` +
          `<span style="border-bottom:3px solid #2B6CE4;color:#2B6CE4;padding:0 1px">${ch}</span>` +
          `<span style="font-size:.52em;font-weight:800;color:#2B6CE4;margin-top:3px">${tag}</span>` +
          `</span>`;
        let html = "";
        for (let idx = 0; idx < 8; idx++) {
          if (idx === 2 || idx === 5) html += `<span style="line-height:1.15">,</span>`;
          if (idx === i1) html += mark(digs[idx], "㉠");
          else if (idx === i2) html += mark(digs[idx], "㉡");
          else html += `<span style="line-height:1.15">${digs[idx]}</span>`;
        }
        const numBox = eq(`<span style="display:inline-flex;align-items:flex-start;justify-content:center">${html}</span>`);
        const v1 = d * (10 ** (7 - i1));
        const v2 = d * (10 ** (7 - i2));
        const ans = 10 ** diff;
        return num(
          `다음 수에서 ㉠이 나타내는 값은 ㉡이 나타내는 값의 몇 배일까요?${numBox}`,
          ans,
          `㉠은 ${P8[i1]} 숫자이므로 ${j(com(v1), "을를")}, ㉡은 ${P8[i2]} 숫자이므로 ${j(com(v2), "을를")} 나타내요. 왼쪽으로 ${diff}자리 올라가므로 ${com(ans)}배예요.`
        );
      }

      // 4) □ 안에 들어갈 수 있는 숫자의 개수 (일곱 자리 수 크기 비교)
      if (kind === 3) {
        const pos = pick([1, 2]); // 1: 십만의 자리, 2: 만의 자리
        const tailLen = 6 - pos;  // 5 또는 4
        const powPos = 10 ** tailLen;
        const d0 = R(1, 9);
        const d1 = R(0, 9);
        const prefixNum = pos === 1 ? d0 : d0 * 10 + d1;
        const refD = R(1, 8);
        const lo = powPos / 10 + 20;
        const hi = powPos - 100;
        let t1 = R(lo, hi), t2 = R(lo, hi);
        while (t1 === t2) t2 = R(lo, hi);
        const tailGt = pick([true, false]);
        const tailA = tailGt ? Math.max(t1, t2) : Math.min(t1, t2);
        const tailB = tailGt ? Math.min(t1, t2) : Math.max(t1, t2);
        const isGt = pick([true, false]);
        const numB = prefixNum * powPos * 10 + refD * powPos + tailB;
        const ok = d => {
          const numA = prefixNum * powPos * 10 + d * powPos + tailA;
          return isGt ? numA > numB : numA < numB;
        };
        const valid = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(ok);
        const ans = valid.length;
        const sTail = String(tailA);
        const maskedA = pos === 1
          ? `${d0},${B}${sTail.slice(0, 2)},${sTail.slice(2)}`
          : `${d0},${d1}${B}${sTail[0]},${sTail.slice(1)}`;
        const sym = isGt ? "&gt;" : "&lt;";
        const tailCmp = tailA > tailB ? `${com(tailA)} &gt; ${com(tailB)}` : `${com(tailA)} &lt; ${com(tailB)}`;
        const refOk = ok(refD);
        const validStr = valid.length > 1
          ? `${valid.slice(0, -1).join(", ")}, ${j(valid[valid.length - 1], "으로")}`
          : j(valid[0], "으로");
        return num(
          `0부터 9까지의 숫자 중에서 □ 안에 들어갈 수 있는 숫자는 모두 몇 개일까요?${eq(`${maskedA} ${sym} ${com(numB)}`)}`,
          ans,
          `□에 ${j(refD, "을를")} ${refOk ? "넣어도" : "넣으면"} 뒷자리가 ${tailCmp}이므로 조건에 ${refOk ? "맞아요" : "맞지 않아요"}. 따라서 들어갈 수 있는 숫자는 ${validStr} 모두 ${ans}개예요.`
        );
      }

      // 5) 지폐/수표로 바꾸기 (만 원짜리 지폐 100~999장 / 10만 원짜리 수표 11~99장)
      const isTenMan = pick([true, false]);
      if (!isTenMan) {
        const ans = R(102, 998);
        const rem = R(1, 9) * 1000;
        const total = ans * 10000 + rem;
        return num(
          `은행에 저금한 돈 ${com(total)}원을 만 원짜리 지폐로만 찾으려고 해요. 만 원짜리 지폐는 최대 몇 장까지 찾을 수 있을까요?`,
          ans,
          `${com(total)}원은 10,000원이 ${ans}장이고 ${com(rem)}원이 남아요. 남는 ${com(rem)}원은 만 원짜리 지폐로 바꿀 수 없으므로 최대 ${ans}장까지 찾을 수 있어요.`
        );
      }
      const ans = R(11, 99);
      const rem = R(1, 9) * 10000 + R(0, 9) * 1000;
      const total = ans * 100000 + rem;
      return num(
        `은행에 저금한 돈 ${com(total)}원을 10만 원짜리 수표로만 찾으려고 해요. 10만 원짜리 수표는 최대 몇 장까지 찾을 수 있을까요?`,
        ans,
        `${com(total)}원은 100,000원이 ${ans}장이고 ${com(rem)}원이 남아요. 남는 ${com(rem)}원은 10만 원짜리 수표로 바꿀 수 없으므로 최대 ${ans}장까지 찾을 수 있어요.`
      );
    },

    /* 3학년 · 그림그래프 (어려운 문제) */
    "g3-pict"() {
      const themes = [
        {
          title: "마을별 사과 생산량", head: "마을", col2: "사과 수", unit: "상자", icon: "apple",
          items: ["가 마을", "나 마을", "다 마을", "라 마을"],
          sumIs: t => `세 마을의 사과 생산량은 모두 ${j(t + "상자", "이에요")}.`,
          askOne: x => `${x}의 사과 생산량은 몇 상자일까요?`,
          cmp: (a, b, d, more) => `${j(a, "은는")} ${b}보다 사과를 ${d}상자 더 ${more ? "많이" : "적게"} 생산했어요.`,
          askSum3: "세 마을의 사과 생산량은 모두 몇 상자일까요?",
          askMaxMin: "사과 생산량이 가장 많은 마을과 가장 적은 마을의 차는 몇 상자일까요?",
          askRange: (lo, hi) => `사과 생산량이 ${lo}상자보다 많고 ${hi}상자보다 적은 마을은 어디일까요?`,
          wrongRead: (nm, x, w) => `${j(nm, "은는")} 그림의 크기를 생각하지 않고 ${x}의 사과 생산량을 ${w}상자라고 잘못 읽었어요. 바르게 읽으면 몇 상자일까요?`
        },
        {
          title: "반별 빌린 책 수", head: "반", col2: "책 수", unit: "권", icon: "book",
          items: ["1반", "2반", "3반", "4반"],
          sumIs: t => `세 반에서 빌린 책은 모두 ${j(t + "권", "이에요")}.`,
          askOne: x => `${x}에서 빌린 책은 몇 권일까요?`,
          cmp: (a, b, d, more) => `${j(a, "은는")} ${b}보다 책을 ${d}권 더 ${more ? "많이" : "적게"} 빌렸어요.`,
          askSum3: "세 반에서 빌린 책은 모두 몇 권일까요?",
          askMaxMin: "빌린 책이 가장 많은 반과 가장 적은 반의 차는 몇 권일까요?",
          askRange: (lo, hi) => `빌린 책이 ${lo}권보다 많고 ${hi}권보다 적은 반은 어느 반일까요?`,
          wrongRead: (nm, x, w) => `${j(nm, "은는")} 그림의 크기를 생각하지 않고 ${x}에서 빌린 책을 ${w}권이라고 잘못 읽었어요. 바르게 읽으면 몇 권일까요?`
        },
        {
          title: "농장별 우유 양", head: "농장", col2: "우유 양", unit: "병", icon: "milk",
          items: ["가 농장", "나 농장", "다 농장", "라 농장"],
          sumIs: t => `세 농장의 우유 양은 모두 ${j(t + "병", "이에요")}.`,
          askOne: x => `${x}의 우유 양은 몇 병일까요?`,
          cmp: (a, b, d, more) => `${j(a, "은는")} ${b}보다 우유가 ${d}병 더 ${more ? "많아요" : "적어요"}.`,
          askSum3: "세 농장의 우유 양은 모두 몇 병일까요?",
          askMaxMin: "우유 양이 가장 많은 농장과 가장 적은 농장의 차는 몇 병일까요?",
          askRange: (lo, hi) => `우유 양이 ${lo}병보다 많고 ${hi}병보다 적은 농장은 어디일까요?`,
          wrongRead: (nm, x, w) => `${j(nm, "은는")} 그림의 크기를 생각하지 않고 ${x}의 우유 양을 ${w}병이라고 잘못 읽었어요. 바르게 읽으면 몇 병일까요?`
        },
        {
          title: "공원별 심은 나무 수", head: "공원", col2: "나무 수", unit: "그루", icon: "tree",
          items: ["가 공원", "나 공원", "다 공원", "라 공원"],
          sumIs: t => `세 공원에 심은 나무는 모두 ${j(t + "그루", "이에요")}.`,
          askOne: x => `${x}에 심은 나무는 몇 그루일까요?`,
          cmp: (a, b, d, more) => `${j(a, "은는")} ${b}보다 나무를 ${d}그루 더 ${more ? "많이" : "적게"} 심었어요.`,
          askSum3: "세 공원에 심은 나무는 모두 몇 그루일까요?",
          askMaxMin: "심은 나무가 가장 많은 공원과 가장 적은 공원의 차는 몇 그루일까요?",
          askRange: (lo, hi) => `심은 나무가 ${lo}그루보다 많고 ${hi}그루보다 적은 공원은 어디일까요?`,
          wrongRead: (nm, x, w) => `${j(nm, "은는")} 그림의 크기를 생각하지 않고 ${x}에 심은 나무를 ${w}그루라고 잘못 읽었어요. 바르게 읽으면 몇 그루일까요?`
        },
        {
          title: "모둠별 받은 별 수", head: "모둠", col2: "별 수", unit: "개", icon: "star",
          items: ["1모둠", "2모둠", "3모둠", "4모둠"],
          sumIs: t => `세 모둠이 받은 별은 모두 ${j(t + "개", "이에요")}.`,
          askOne: x => `${j(x, "이가")} 받은 별은 몇 개일까요?`,
          cmp: (a, b, d, more) => `${j(a, "은는")} ${b}보다 별을 ${d}개 더 ${more ? "많이" : "적게"} 받았어요.`,
          askSum3: "세 모둠이 받은 별은 모두 몇 개일까요?",
          askMaxMin: "받은 별이 가장 많은 모둠과 가장 적은 모둠의 차는 몇 개일까요?",
          askRange: (lo, hi) => `받은 별이 ${lo}개보다 많고 ${hi}개보다 적은 모둠은 어느 모둠일까요?`,
          wrongRead: (nm, x, w) => `${j(nm, "은는")} 그림의 크기를 생각하지 않고 ${j(x, "이가")} 받은 별을 ${w}개라고 잘못 읽었어요. 바르게 읽으면 몇 개일까요?`
        }
      ];

      const iconBody = {
        apple: '<path d="M14 7 C14 4 16 3 18 3" fill="none" stroke="#6D4C2F" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="18.5" cy="6" rx="3.2" ry="1.8" transform="rotate(-22 18.5 6)" fill="#34A853"/><path d="M14 8 C10 6 5 9 5.5 15 C6 21 10 25 14 23.5 C18 25 22 21 22.5 15 C23 9 18 6 14 8 Z" fill="#EA4335" stroke="#B71C1C" stroke-width="1.6"/><ellipse cx="10" cy="13.5" rx="1.6" ry="3" transform="rotate(-15 10 13.5)" fill="#FF8A80" opacity="0.75"/>',
        book: '<rect x="4" y="4" width="20" height="20" rx="3" fill="#4285F4" stroke="#1A56C4" stroke-width="1.6"/><rect x="4" y="4" width="5" height="20" rx="1.5" fill="#1A56C4"/><rect x="11.5" y="8" width="9.5" height="4.5" rx="1" fill="#fff"/><line x1="11.5" y1="16" x2="21" y2="16" stroke="#D2E3FC" stroke-width="1.8" stroke-linecap="round"/><line x1="11.5" y1="19.5" x2="18.5" y2="19.5" stroke="#D2E3FC" stroke-width="1.8" stroke-linecap="round"/>',
        milk: '<rect x="10" y="3" width="8" height="3.2" rx="1" fill="#4285F4" stroke="#1A56C4" stroke-width="1.3"/><path d="M10.5 6.2 L17.5 6.2 L20.5 11.5 L20.5 23.5 A2 2 0 0 1 18.5 25.5 L9.5 25.5 A2 2 0 0 1 7.5 23.5 L7.5 11.5 Z" fill="#FFFFFF" stroke="#1B2433" stroke-width="1.7" stroke-linejoin="round"/><rect x="8.3" y="14" width="11.4" height="6.2" fill="#4285F4"/>',
        tree: '<rect x="11.8" y="17.5" width="4.4" height="7.5" rx="1" fill="#8D5524" stroke="#5D3A1A" stroke-width="1.3"/><circle cx="14" cy="11.5" r="7.2" fill="#34A853" stroke="#1E7E34" stroke-width="1.6"/><circle cx="9.2" cy="14" r="4.5" fill="#34A853" stroke="#1E7E34" stroke-width="1.4"/><circle cx="18.8" cy="14" r="4.5" fill="#34A853" stroke="#1E7E34" stroke-width="1.4"/><circle cx="14" cy="12" r="6" fill="#34A853"/>',
        star: '<polygon points="14,3 17.3,10 25,10.9 19.3,16.1 20.8,23.8 14,20 7.2,23.8 8.7,16.1 3,10.9 10.7,10" fill="#FBBC05" stroke="#C58600" stroke-width="1.7" stroke-linejoin="round"/>'
      };
      const iconG = (kind, x, y, size) => `<g transform="translate(${x} ${y}) scale(${+(size / 28).toFixed(4)})">${iconBody[kind]}</g>`;

      const drawPict = (th, items, vals, blankIdx = -1) => {
        const vw = 300, tx = 2, tw = 296, leftW = 68, rightX = tx + leftW, headY = 24, headH = 26;
        const bigSize = 24, bigStep = 26, smallSize = 12, smallStep = 14, padX = 8, maxIconW = tw - leftW - padX * 2;
        let curY = headY + headH;
        let rowsSVG = "";
        items.forEach((name, i) => {
          const isBlank = i === blankIdx;
          let rowH = 34;
          let cellSVG = "";
          if (isBlank) {
            cellSVG = `<text x="${rightX + (tw - leftW) / 2}" y="${curY + rowH / 2}" font-size="22" font-weight="900" fill="#8B95A5" text-anchor="middle" dominant-baseline="central">?</text>`;
          } else {
            const tens = Math.floor(vals[i] / 10), ones = vals[i] % 10;
            const bigW = tens * bigSize + (tens - 1) * (bigStep - bigSize);
            const smallW = ones > 0 ? ones * smallSize + (ones - 1) * (smallStep - smallSize) : 0;
            const twoLine = ones > 0 && bigW + 8 + smallW > maxIconW;
            rowH = twoLine ? 48 : 34;
            const bigY = curY + 5;
            for (let b = 0; b < tens; b++) {
              cellSVG += iconG(th.icon, rightX + padX + b * bigStep, bigY, bigSize);
            }
            const smallStartX = twoLine ? rightX + padX : rightX + padX + bigW + 8;
            const smallY = twoLine ? curY + 32 : curY + (rowH - smallSize) / 2;
            for (let s = 0; s < ones; s++) {
              cellSVG += iconG(th.icon, smallStartX + s * smallStep, smallY, smallSize);
            }
          }
          rowsSVG += `<rect x="${tx}" y="${curY}" width="${leftW}" height="${rowH}" fill="#F2F5FA"/>`;
          rowsSVG += `<rect x="${rightX}" y="${curY}" width="${tw - leftW}" height="${rowH}" fill="#fff"/>`;
          rowsSVG += `<line x1="${tx}" y1="${curY}" x2="${tx + tw}" y2="${curY}" stroke="#CDD5E1" stroke-width="1.5"/>`;
          rowsSVG += `<text x="${tx + leftW / 2}" y="${curY + rowH / 2}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${name}</text>`;
          rowsSVG += cellSVG;
          curY += rowH;
        });
        const legY = curY + 6;
        const vh = legY + 30;
        const svgInner =
          `<text x="${vw / 2}" y="15" font-size="13.5" font-weight="800" fill="#556072" text-anchor="middle">&lt;${th.title}&gt;</text>` +
          `<rect x="${tx}" y="${headY}" width="${tw}" height="${headH}" fill="#E3EDFE"/>` +
          `<text x="${tx + leftW / 2}" y="${headY + headH / 2}" font-size="12.5" font-weight="800" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">${th.head}</text>` +
          `<text x="${rightX + (tw - leftW) / 2}" y="${headY + headH / 2}" font-size="12.5" font-weight="800" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">${th.col2}</text>` +
          rowsSVG +
          `<line x1="${rightX}" y1="${headY}" x2="${rightX}" y2="${curY}" stroke="#CDD5E1" stroke-width="1.5"/>` +
          `<rect x="${tx}" y="${headY}" width="${tw}" height="${curY - headY}" fill="none" stroke="#CDD5E1" stroke-width="1.5"/>` +
          iconG(th.icon, 28, legY + 2, bigSize) +
          `<text x="56" y="${legY + 14}" font-size="12.5" font-weight="800" fill="#556072" dominant-baseline="central">큰 그림 10${th.unit}</text>` +
          iconG(th.icon, 164, legY + 8, smallSize) +
          `<text x="180" y="${legY + 14}" font-size="12.5" font-weight="800" fill="#556072" dominant-baseline="central">작은 그림 1${th.unit}</text>`;
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:300px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${th.title} 그림그래프">${svgInner}</svg>`;
      };

      const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
      const allVals = range(11, 49);
      const th = pick(themes);
      const u = th.unit;
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 합계로 모르는 칸 구하기 (3개 중 1칸 '?')
      if (kind === 0) {
        const items = th.items.slice(0, 3);
        const vals = shuffle([...allVals]).slice(0, 3);
        const blankIdx = R(0, 2);
        const total = vals[0] + vals[1] + vals[2];
        const ans = vals[blankIdx];
        const known = [0, 1, 2].filter(i => i !== blankIdx);
        const knownSum = vals[known[0]] + vals[known[1]];
        const graph = drawPict(th, items, vals, blankIdx);
        return num(
          `${graph}${th.sumIs(total)} ${th.askOne(items[blankIdx])}`,
          ans,
          `${j(items[known[0]], "은는")} ${vals[known[0]]}${u}, ${j(items[known[1]], "은는")} ${j(vals[known[1]] + u, "이에요")}. 전체 ${total}${u}에서 ${j(knownSum + u, "을를")} 빼면 ${total} − ${knownSum} = ${j(ans + u, "이에요")}.`
        );
      }

      // 2) 두 단계 비교 (3개 중 1칸 '?', 더 많음/적음 혼합 → 전체 합)
      if (kind === 1) {
        const items = th.items.slice(0, 3);
        const more = pick([true, false]);
        const d = R(3, 18);
        const refVal = more ? R(11, 49 - d) : R(11 + d, 49);
        const blankVal = more ? refVal + d : refVal - d;
        const otherVal = pick(allVals.filter(v => v !== refVal && v !== blankVal));
        const blankIdx = R(0, 2);
        const refIdx = pick([0, 1, 2].filter(i => i !== blankIdx));
        const otherIdx = [0, 1, 2].find(i => i !== blankIdx && i !== refIdx);
        const vals = [0, 0, 0];
        vals[blankIdx] = blankVal;
        vals[refIdx] = refVal;
        vals[otherIdx] = otherVal;
        const total = vals[0] + vals[1] + vals[2];
        const graph = drawPict(th, items, vals, blankIdx);
        return num(
          `${graph}${th.cmp(items[blankIdx], items[refIdx], d, more)} ${th.askSum3}`,
          total,
          `${j(items[refIdx], "은는")} ${refVal}${u}이므로 ${j(items[blankIdx], "은는")} ${refVal} ${more ? "+" : "−"} ${d} = ${j(blankVal + u, "이에요")}. 모두 더하면 ${vals[0]} + ${vals[1]} + ${vals[2]} = ${j(total + u, "이에요")}.`
        );
      }

      // 3) 가장 많은 것과 가장 적은 것의 차 (4개 모두 표시)
      if (kind === 2) {
        const items = th.items.slice(0, 4);
        const vals = shuffle([...allVals]).slice(0, 4);
        const maxVal = Math.max(...vals);
        const minVal = Math.min(...vals);
        const maxName = items[vals.indexOf(maxVal)];
        const minName = items[vals.indexOf(minVal)];
        const diff = maxVal - minVal;
        const graph = drawPict(th, items, vals);
        return num(
          `${graph}${th.askMaxMin}`,
          diff,
          `가장 많은 ${j(maxName, "은는")} ${maxVal}${u}, 가장 적은 ${j(minName, "은는")} ${j(minVal + u, "이에요")}. 차는 ${maxVal} − ${minVal} = ${j(diff + u, "이에요")}.`
        );
      }

      // 4) 조건에 맞는 것 찾기 (4개 모두 표시, choice)
      if (kind === 3) {
        const items = th.items.slice(0, 4);
        const lo = pick([15, 20, 25, 30]);
        const hi = pick([lo + 10, lo + 15].filter(x => x <= 45));
        const lowPool = shuffle(range(11, lo - 1));
        const highPool = shuffle(range(hi + 1, 49));
        const mid = R(lo + 1, hi - 1);
        const twoLow = pick([true, false]);
        const picked = twoLow
          ? [lowPool[0], lowPool[1], mid, highPool[0]]
          : [lowPool[0], mid, highPool[0], highPool[1]];
        const vals = shuffle(picked);
        const ansIdx = vals.indexOf(mid);
        const ans = items[ansIdx];
        const graph = drawPict(th, items, vals);
        const summary = items.map((nm, i) => `${nm} ${i === 3 ? j(vals[i] + u, "이에요") : vals[i] + u}`).join(", ");
        return {
          q: `${graph}${th.askRange(lo, hi)}`,
          type: "choice",
          ans,
          choices: shuffle([...items]),
          why: `${summary}. ${lo}${u}보다 많고 ${hi}${u}보다 적은 ${j(th.head, "은는")} ${j(ans, "이에요")}.`
        };
      }

      // 5) 잘못 읽은 것 바로잡기 (3개 모두 표시, 일의 자리 ≠ 0)
      const items = th.items.slice(0, 3);
      const tIdx = R(0, 2);
      const targetVal = pick(allVals.filter(v => v % 10 !== 0));
      const rest = shuffle(allVals.filter(v => v !== targetVal)).slice(0, 2);
      const vals = [0, 0, 0];
      let ri = 0;
      for (let i = 0; i < 3; i++) vals[i] = i === tIdx ? targetVal : rest[ri++];
      const tens = Math.floor(targetVal / 10);
      const ones = targetVal % 10;
      const wrong = tens + ones;
      const name = pick(["민지", "지호", "서연", "현우", "유진", "도윤"]);
      const graph = drawPict(th, items, vals);
      return num(
        `${graph}${th.wrongRead(name, items[tIdx], wrong)}`,
        targetVal,
        `${items[tIdx]}의 큰 그림 ${tens}개는 ${tens * 10}${u}, 작은 그림 ${ones}개는 ${j(ones + u, "이에요")}. 바르게 읽으면 ${tens * 10} + ${ones} = ${j(targetVal + u, "이에요")}.`
      );
    },

    /* 4학년 · (세 자리)×(두 자리) (어려운 문제) */
    "g4-m32"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 어떤 세 자리 수에 두 자리 수를 곱해야 할 것을 잘못하여 더한 경우
      if (kind === 0) {
        let a, b;
        do { a = R(112, 898); } while (a % 10 === 0);
        do { b = R(12, 89); } while (b % 10 === 0);
        const s = a + b;
        const ans = a * b;
        return num(
          `어떤 수에 ${j(b, "을를")} 곱해야 할 것을 잘못하여 더했더니 ${j(com(s), "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${com(s)} − ${b} = ${j(a, "이에요")}. 바르게 계산하면 ${a} × ${b} = ${j(com(ans), "이에요")}.`
        );
      }

      // 2) 세 자리 수의 십의 자리를 □로 가린 곱셈식
      if (kind === 1) {
        const h = R(1, 9);
        const t = R(0, 9);
        const o = R(1, 9);
        let b;
        do { b = R(12, 89); } while (b % 10 === 0);
        const a = h * 100 + t * 10 + o;
        const prod = a * b;
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${mask3(a, 1)} × ${b} = ${com(prod)}`)}`,
          t,
          `${com(prod)} ÷ ${b} = ${j(a, "이에요")}. 따라서 세 자리 수 ${a}의 십의 자리 숫자는 ${j(t, "이에요")}.`
        );
      }

      // 3) 숫자 카드 5장(1~9) 중 3장으로 가장 큰 세 자리 수 × 남은 2장으로 가장 작은 두 자리 수
      if (kind === 2) {
        const cards = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
        const desc = [...cards].sort((x, y) => y - x);
        const big3 = desc[0] * 100 + desc[1] * 10 + desc[2];
        const small2 = desc[4] * 10 + desc[3];
        const ans = big3 * small2;
        return num(
          `숫자 카드 ${cardRow(cards)} 다섯 장 중에서 세 장으로 가장 큰 세 자리 수를 만들고, 남은 두 장으로 가장 작은 두 자리 수를 만들었어요. 두 수를 곱한 값은 얼마일까요?`,
          ans,
          `가장 큰 세 자리 수는 ${big3}이고, 남은 두 장으로 만든 가장 작은 두 자리 수는 ${j(small2, "이에요")}. 두 수를 곱하면 ${big3} × ${small2} = ${j(com(ans), "이에요")}.`
        );
      }

      // 4) a × □ < N 에서 □ 안에 들어갈 수 있는 가장 큰 자연수 (k: 12~98)
      if (kind === 3) {
        let a;
        do { a = R(105, 495); } while (a % 10 === 0);
        const k = R(12, 98);
        const low = a * k;
        const high = a * (k + 1);
        const n = R(low + 1, high);
        const cmpWhy = n < high
          ? `${a} × ${k} = ${com(low)} &lt; ${com(n)}이고, ${a} × ${k + 1} = ${com(high)} &gt; ${j(com(n), "이에요")}. 따라서 □ 안에 들어갈 수 있는 가장 큰 자연수는 ${j(k, "이에요")}.`
          : `${a} × ${k} = ${com(low)} &lt; ${com(n)}이고, ${a} × ${k + 1} = ${j(com(high), "으로")} ${j(com(n), "과와")} 같아요. 따라서 ${com(n)}보다 작아지는 가장 큰 자연수는 ${j(k, "이에요")}.`;
        return num(
          `□ 안에 들어갈 수 있는 가장 큰 자연수는 얼마일까요?${eq(`${a} × ${B} &lt; ${com(n)}`)}`,
          k,
          cmpWhy
        );
      }

      // 5) 두 단계 이야기 문제 두 모양
      if (pick([true, false])) {
        const a = R(115, 385);
        const b = R(12, 48);
        const total = a * b;
        const sold = R(Math.max(200, Math.floor(total * 0.2)), Math.floor(total * 0.75));
        const ans = total - sold;
        const item = pick(["쿠키", "도넛", "떡", "초콜릿"]);
        return num(
          `한 상자에 ${j(item, "을를")} ${a}개씩 ${b}상자 만들어 그중에서 ${com(sold)}개를 팔았어요. 남은 ${j(item, "은는")} 모두 몇 개일까요?`,
          ans,
          `만든 ${j(item, "은는")} 모두 ${a} × ${b} = ${com(total)}개예요. ${com(sold)}개를 팔았으므로 남은 ${j(item, "은는")} ${com(total)} − ${com(sold)} = ${com(ans)}개예요.`
        );
      }

      // 학용품 사고 만 원짜리 여러 장 냈을 때 거스름돈 (< 10,000원)
      const prices = [];
      for (let x = 12; x <= 98; x++) if (x % 10 !== 0) prices.push(x * 10);
      let price, cnt, cost;
      do {
        price = pick(prices);
        cnt = R(12, 48);
        cost = price * cnt;
      } while (cost <= 10000 || cost % 10000 === 0);
      const bills = Math.ceil(cost / 10000);
      const paid = bills * 10000;
      const ans = paid - cost;
      const item = pick(["지우개", "풀", "수첩", "자", "샤프심"]);
      return num(
        `한 개에 ${price}원인 ${item} ${cnt}개를 사고 만 원짜리 지폐 ${bills}장을 냈어요. 거스름돈은 얼마일까요?`,
        ans,
        `${item} 값은 ${price} × ${cnt} = ${com(cost)}원이에요. 만 원짜리 ${bills}장은 ${com(paid)}원이므로 거스름돈은 ${com(paid)} − ${com(cost)} = ${com(ans)}원이에요.`
      );
    },

    /* 4학년 · (세 자리)÷(두 자리) (어려운 문제) */
    "g4-d32"() {
      const kind = pick([0, 1, 2, 3, 4]);

      // 1) 어떤 세 자리 수를 a로 나누어야 할 것을 잘못하여 b로 나눈 경우 (type qr)
      if (kind === 0) {
        const b = R(12, 79);
        const minQ = Math.max(2, Math.ceil(100 / b));
        const maxQ = Math.floor(998 / b);
        const q = R(minQ, maxQ);
        const r = R(1, Math.min(b - 1, 999 - b * q));
        const orig = b * q + r;
        const aPool = [];
        for (let x = 11; x <= 99; x++) {
          if (x !== b && Math.floor(orig / x) >= 2) aPool.push(x);
        }
        const a = pick(aPool);
        const ansQ = Math.floor(orig / a);
        const ansR = orig % a;
        const ansText = ansR === 0
          ? `${orig} ÷ ${a} = ${ansQ}이므로 몫은 ${ansQ}, 나머지는 0이에요.`
          : `${orig} ÷ ${a} = ${ansQ} ⋯ ${ansR}이므로 몫은 ${ansQ}, 나머지는 ${j(ansR, "이에요")}.`;
        return {
          q: `어떤 세 자리 수를 ${j(a, "으로")} 나누어야 할 것을 잘못하여 ${j(b, "으로")} 나누었더니 몫이 ${q}, 나머지가 ${j(r, "이가")} 되었어요. 바르게 계산한 몫과 나머지를 구해 보세요.`,
          type: "qr",
          ans: [ansQ, ansR],
          why: `어떤 수는 ${b} × ${q} + ${r} = ${j(orig, "이에요")}. 바르게 나누면 ${ansText}`
        };
      }

      // 2) □ ÷ b = q ⋯ △ 에서 나머지 △가 가장 클 때 □ (세 자리 수)
      if (kind === 1) {
        const b = R(12, 89);
        const r = b - 1;
        const minQ = Math.max(2, Math.ceil((100 - r) / b));
        const maxQ = Math.floor((999 - r) / b);
        const q = R(minQ, maxQ);
        const ans = b * q + r;
        return num(
          `나머지 △가 가장 큰 수일 때, □ 안에 알맞은 수를 구해 보세요.${eq(`${B} ÷ ${b} = ${q} ⋯ △`)}`,
          ans,
          `나머지는 나누는 수 ${b}보다 작아야 하므로 가장 큰 나머지는 ${j(r, "이에요")}. 따라서 □ = ${b} × ${q} + ${r} = ${j(ans, "이에요")}.`
        );
      }

      // 3) 숫자 카드 5장(1~9) 중 3장으로 가장 큰 세 자리 수 ÷ 남은 2장으로 가장 작은 두 자리 수 (type qr)
      if (kind === 2) {
        const cards = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
        const desc = [...cards].sort((x, y) => y - x);
        const big3 = desc[0] * 100 + desc[1] * 10 + desc[2];
        const small2 = desc[4] * 10 + desc[3];
        const q = Math.floor(big3 / small2);
        const r = big3 % small2;
        const divText = r === 0
          ? `${big3} ÷ ${small2} = ${q}이므로 몫은 ${q}, 나머지는 0이에요.`
          : `${big3} ÷ ${small2} = ${q} ⋯ ${r}이므로 몫은 ${q}, 나머지는 ${j(r, "이에요")}.`;
        return {
          q: `숫자 카드 ${cardRow(cards)} 다섯 장 중에서 세 장으로 가장 큰 세 자리 수를 만들고, 남은 두 장으로 가장 작은 두 자리 수를 만들었어요. 가장 큰 세 자리 수를 가장 작은 두 자리 수로 나눈 몫과 나머지를 구해 보세요.`,
          type: "qr",
          ans: [q, r],
          why: `가장 큰 세 자리 수는 ${big3}, 남은 두 장으로 만든 가장 작은 두 자리 수는 ${j(small2, "이에요")}. ${divText}`
        };
      }

      // 4) b로 나누었을 때 나머지가 r인 수 중에서 가장 큰 세 자리 수
      if (kind === 3) {
        const b = R(12, 89);
        const r = R(1, b - 1);
        const q999 = Math.floor(999 / b);
        const r999 = 999 % b;
        const q = Math.floor((999 - r) / b);
        const ans = b * q + r;
        const div999 = r999 === 0 ? `999 ÷ ${b} = ${q999}` : `999 ÷ ${b} = ${q999} ⋯ ${r999}`;
        const why = r <= r999
          ? `${div999}이므로 몫이 ${q999}이고 나머지가 ${r}인 수는 ${b} × ${q999} + ${r} = ${j(ans, "이에요")}.`
          : `${j(div999, "이에요")}. 몫이 ${q999}이고 나머지가 ${r}이면 ${j(com(b * q999 + r), "으로")} 네 자리 수가 되므로, 몫이 ${q}인 ${b} × ${q} + ${r} = ${j(ans, "이에요")}.`;
        return num(
          `${j(b, "으로")} 나누었을 때 나머지가 ${r}인 수 중에서 가장 큰 세 자리 수는 얼마일까요?`,
          ans,
          why
        );
      }

      // 5) 이야기 문제 두 모양 (버스 몫+1 / 물건 더 필요한 수 b-r, 모두 나머지 ≠ 0)
      if (pick([true, false])) {
        const b = R(18, 45);
        const minQ = Math.max(4, Math.ceil(120 / b));
        const maxQ = Math.floor(950 / b);
        const q = R(minQ, maxQ);
        const r = R(1, b - 1);
        const a = b * q + r;
        const ans = q + 1;
        return num(
          `버스 한 대에 ${b}명씩 탈 수 있어요. 학생 ${a}명이 모두 버스에 타려면 버스는 적어도 몇 대 필요할까요?`,
          ans,
          `${a} ÷ ${b} = ${q} ⋯ ${r}이므로 ${q}대에 타고도 ${r}명이 남아요. 남은 ${r}명도 타야 하므로 버스는 적어도 ${q} + 1 = ${ans}대 필요해요.`
        );
      }

      const b = R(12, 48);
      const minQ = Math.max(4, Math.ceil(120 / b));
      const maxQ = Math.floor(940 / b);
      const q = R(minQ, maxQ);
      const r = R(1, b - 1);
      const a = b * q + r;
      const ans = b - r;
      const item = pick(["사탕", "초콜릿", "지우개", "구슬", "딱지"]);
      return num(
        `${item} ${a}개를 학생 ${b}명에게 남김없이 똑같이 나누어 주려고 해요. ${j(item, "은는")} 적어도 몇 개 더 있어야 할까요?`,
        ans,
        `${a} ÷ ${b} = ${q} ⋯ ${r}이므로 똑같이 나누어 주고 ${r}개가 남아요. ${b}명에게 한 개씩 더 나누어 주려면 ${b} − ${r} = ${ans}개 더 있어야 해요.`
      );
    },

    /* 4학년 · 분모가 같은 분수의 덧셈 (어려운 문제) */
    "g4-fadd"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const d = R(5, 12);
      const nw = s => `<span style="white-space:nowrap">${s}</span>`;
      const MN = (w, n, den) => nw(M(w, n, den));
      const fAns = (q, n, den, why) => ({ ...frac(q, n, den, why), noReduce: true });
      const fmtAns = (n, den, unit = "") => {
        const u = unit ? ` ${unit}` : "";
        if (n % den === 0) return `${F(n, den)} = ${unit ? nw(`${n / den}${u}`) : n / den}`;
        if (n > den) return `${F(n, den)} = ${nw(`${M(Math.floor(n / den), n % den, den)}${u}`)}`;
        return unit ? nw(`${F(n, den)}${u}`) : F(n, den);
      };
      const fmtAnsJ = (n, den, t) => {
        if (n % den === 0) return `${F(n, den)} = ${j(n / den, t)}`;
        if (n > den) return `${F(n, den)} = ${j(MN(Math.floor(n / den), n % den, den), t)}`;
        return j(F(n, den), t);
      };

      // 1) 어떤 수에 a/d를 더해야 할 것을 잘못하여 뺐더니 b/d가 된 경우
      if (kind === 0) {
        const a = R(2, d - 1);
        const b = R(1, d - 1);
        const orig = b + a;
        const ansN = b + a + a;
        return fAns(
          `어떤 수에 ${j(F(a, d), "을를")} 더해야 할 것을 잘못하여 뺐더니 ${j(F(b, d), "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ansN,
          d,
          `어떤 수는 ${F(b, d)} + ${F(a, d)} = ${fmtAnsJ(orig, d, "이에요")}. 바르게 계산하면 ${F(orig, d)} + ${F(a, d)} = ${fmtAnsJ(ansN, d, "이에요")}.`
        );
      }

      // 2) a/d + □/d < 1과 c/d 에서 □ 안에 들어갈 수 있는 가장 큰 자연수 (답 2 이상)
      if (kind === 1) {
        const c = R(1, d - 1);
        const rhs = d + c;
        const maxA = Math.min(d - 1, rhs - 3);
        const a = R(1, maxA);
        const ans = rhs - a - 1;
        return num(
          `□ 안에 들어갈 수 있는 가장 큰 자연수는 얼마일까요?${eq(`${F(a, d)} + ${F(B, d)} &lt; ${MN(1, c, d)}`)}`,
          ans,
          `${j(MN(1, c, d), "을를")} 가분수로 바꾸면 ${j(F(rhs, d), "이에요")}. 분자끼리 견주면 ${a} + □ &lt; ${rhs}이므로 □ &lt; ${j(rhs - a, "이가")} 되어 가장 큰 자연수는 ${j(ans, "이에요")}.`
        );
      }

      // 3) 분모가 d인 두 진분수의 합이 1과 c/d, 차가 e/d일 때 큰 진분수
      if (kind === 2) {
        const pairs = [];
        for (let x = 2; x <= d - 1; x++) {
          for (let y = 1; y < x; y++) {
            if (x + y > d) pairs.push([x, y]);
          }
        }
        const [x, y] = pick(pairs);
        const sumN = x + y;
        const c = sumN - d;
        const e = x - y;
        return fAns(
          `분모가 ${d}인 두 진분수가 있어요. 두 분수의 합이 ${MN(1, c, d)}이고 차가 ${j(F(e, d), "이에요")}. 두 진분수 중에서 큰 수는 얼마일까요?`,
          x,
          d,
          `합 ${MN(1, c, d)} = ${j(F(sumN, d), "이에요")}. 분자의 합이 ${sumN}이고 차가 ${e}인 두 수는 ${j(x, "과와")} ${y}이므로(${x} + ${y} = ${sumN}, ${x} − ${y} = ${e}) 큰 진분수는 ${j(F(x, d), "이에요")}.`
        );
      }

      // 4) 숫자 카드 3장(모두 d보다 작게)으로 만든 가장 큰 대분수 + 가장 작은 대분수
      if (kind === 3) {
        const maxCard = Math.min(d - 1, 9);
        const pool = Array.from({ length: maxCard }, (_, i) => i + 1);
        const cards = shuffle(pool).slice(0, 3);
        const [a, b, c] = [...cards].sort((x, y) => x - y);
        const ansN = (c + a) * d + 2 * b;
        return fAns(
          `숫자 카드 ${cardRow(cards)} 세 장 중에서 두 장을 자연수 부분과 분자에 놓아 분모가 ${d}인 대분수를 만들려고 해요. 만들 수 있는 가장 큰 대분수와 가장 작은 대분수의 합은 얼마일까요?`,
          ansN,
          d,
          `가장 큰 대분수는 ${MN(c, b, d)}, 가장 작은 대분수는 ${j(MN(a, b, d), "이에요")}. 두 수를 더하면 ${MN(c, b, d)} + ${MN(a, b, d)} = ${fmtAnsJ(ansN, d, "이에요")}.`
        );
      }

      // 5) 두 단계 이야기 문제 두 모양
      if (pick([true, false])) {
        const a = R(2, d - 1);
        const b = R(1, d - 1);
        const todayN = a + b;
        const ansN = a + todayN;
        const name = pick(["민지", "지호", "서연", "현우", "유진", "도윤"]);
        const drink = pick(["물", "우유", "주스", "보리차"]);
        return fAns(
          `${j(name, "은는")} 어제 ${j(drink, "을를")} ${nw(`${F(a, d)} L`)} 마시고, 오늘은 어제보다 ${nw(`${F(b, d)} L`)} 더 마셨어요. 이틀 동안 마신 ${j(drink, "은는")} 모두 몇 L일까요?`,
          ansN,
          d,
          `오늘 마신 양은 ${F(a, d)} + ${F(b, d)} = ${fmtAns(todayN, d, "L")}예요. 이틀 동안 마신 양은 ${F(a, d)} + ${F(todayN, d)} = ${fmtAns(ansN, d, "L")}예요.`
        );
      }

      // 세 변의 길이가 모두 대분수(cm)인 삼각형의 둘레
      let w1, w2, w3, n1, n2, n3, t1, t2, t3;
      do {
        w1 = R(1, 4); w2 = R(1, 4); w3 = R(1, 4);
        n1 = R(1, d - 1); n2 = R(1, d - 1); n3 = R(1, d - 1);
        t1 = w1 * d + n1;
        t2 = w2 * d + n2;
        t3 = w3 * d + n3;
      } while (Math.max(t1, t2, t3) * 2 >= t1 + t2 + t3);
      const ansN = t1 + t2 + t3;
      const wSum = w1 + w2 + w3;
      const nSum = n1 + n2 + n3;
      return fAns(
        `세 변의 길이가 각각 ${nw(`${M(w1, n1, d)} cm`)}, ${nw(`${M(w2, n2, d)} cm`)}, ${nw(`${M(w3, n3, d)} cm`)}인 삼각형이 있어요. 이 삼각형의 세 변의 길이의 합은 몇 cm일까요?`,
        ansN,
        d,
        `자연수끼리 더하면 ${w1} + ${w2} + ${w3} = ${wSum}, 분수끼리 더하면 ${F(n1, d)} + ${F(n2, d)} + ${F(n3, d)} = ${fmtAnsJ(nSum, d, "이에요")}. 모두 합하면 ${fmtAns(ansN, d, "cm")}예요.`
      );
    },

    /* 4학년 · 분모가 같은 분수의 뺄셈 (어려운 문제) */
    "g4-fsub"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const d = R(6, 12);
      const nw = s => `<span style="white-space:nowrap">${s}</span>`;
      const MN = (w, n, den) => nw(M(w, n, den));
      const fAns = (q, n, den, why) => ({ ...frac(q, n, den, why), noReduce: true });
      const fmtVal = (n, den, unit = "") => {
        const u = unit ? ` ${unit}` : "";
        if (n % den === 0) return unit ? nw(`${n / den}${u}`) : String(n / den);
        if (n > den) return nw(`${M(Math.floor(n / den), n % den, den)}${u}`);
        return unit ? nw(`${F(n, den)}${u}`) : F(n, den);
      };
      const fmtAns = (n, den, unit = "") => {
        const u = unit ? ` ${unit}` : "";
        if (n % den === 0) return `${F(n, den)} = ${unit ? nw(`${n / den}${u}`) : n / den}`;
        if (n > den) return `${F(n, den)} = ${nw(`${M(Math.floor(n / den), n % den, den)}${u}`)}`;
        return unit ? nw(`${F(n, den)}${u}`) : F(n, den);
      };
      const fmtAnsJ = (n, den, t) => {
        if (n % den === 0) return `${F(n, den)} = ${j(n / den, t)}`;
        if (n > den) return `${F(n, den)} = ${j(MN(Math.floor(n / den), n % den, den), t)}`;
        return j(F(n, den), t);
      };

      // 1) 어떤 수에서 a/d를 빼야 할 것을 잘못하여 더했더니 대분수가 된 경우
      if (kind === 0) {
        const a = R(2, d - 1);
        const pool = [];
        for (let w = 1; w <= 3; w++) {
          for (let c = 1; c <= d - 1; c++) {
            if (w * d + c > 2 * a) pool.push([w, c]);
          }
        }
        const [w, c] = pick(pool);
        const sumN = w * d + c;
        const origN = sumN - a;
        const ansN = origN - a;
        return fAns(
          `어떤 수에서 ${j(F(a, d), "을를")} 빼야 할 것을 잘못하여 더했더니 ${j(MN(w, c, d), "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ansN,
          d,
          `어떤 수는 ${MN(w, c, d)} − ${F(a, d)} = ${fmtAnsJ(origN, d, "이에요")}. 바르게 계산하면 ${F(origN, d)} − ${F(a, d)} = ${fmtAnsJ(ansN, d, "이에요")}.`
        );
      }

      // 2) (대분수 w와 a/d) − □/d > (대분수 또는 진분수), 받아내림(a < b), 답 2..d-1
      if (kind === 1) {
        const pairs = [];
        for (let a = 1; a <= d - 2; a++) {
          for (let b = a + 1; b <= d - 1; b++) {
            if (b - a <= d - 3) pairs.push([a, b]);
          }
        }
        const [a, b] = pick(pairs);
        const w2 = pick([0, 1, 2]);
        const w = w2 + 1;
        const leftN = w * d + a;
        const rightN = w2 * d + b;
        const ans = leftN - rightN - 1;
        const rhsDisp = w2 === 0 ? F(b, d) : MN(w2, b, d);
        const convWhy = w2 === 0
          ? `${j(MN(w, a, d), "을를")} 가분수로 바꾸면 ${j(F(leftN, d), "이에요")}.`
          : `${MN(w, a, d)} = ${F(leftN, d)}, ${rhsDisp} = ${j(F(rightN, d), "이에요")}.`;
        return num(
          `□ 안에 들어갈 수 있는 가장 큰 자연수는 얼마일까요?${eq(`${MN(w, a, d)} − ${F(B, d)} &gt; ${rhsDisp}`)}`,
          ans,
          `${convWhy} 분자끼리 견주면 ${leftN} − □ &gt; ${rightN}이므로 □ &lt; ${j(leftN - rightN, "이가")} 되어 가장 큰 자연수는 ${j(ans, "이에요")}.`
        );
      }

      // 3) 숫자 카드 4장(모두 d보다 작게, 1~9)으로 가장 큰 대분수 − 가장 작은 대분수
      if (kind === 2) {
        const maxCard = Math.min(d - 1, 9);
        const pool = Array.from({ length: maxCard }, (_, i) => i + 1);
        const cards = shuffle(pool).slice(0, 4);
        const [a, b, c, e] = [...cards].sort((x, y) => x - y);
        const ansN = (e - a) * d + (c - b);
        return fAns(
          `숫자 카드 ${cardRow(cards)} 네 장 중에서 두 장을 골라 자연수 부분과 분자에 놓아 분모가 ${d}인 대분수를 만들려고 해요. 만들 수 있는 가장 큰 대분수와 가장 작은 대분수의 차는 얼마일까요?`,
          ansN,
          d,
          `가장 큰 대분수는 ${MN(e, c, d)}, 가장 작은 대분수는 ${j(MN(a, b, d), "이에요")}. 두 수의 차는 ${MN(e, c, d)} − ${MN(a, b, d)} = ${fmtAnsJ(ansN, d, "이에요")}.`
        );
      }

      // 4) 색 테이프 두 장(대분수 m)을 겹치게 이어 붙인 경우 → 겹쳐진 부분의 길이
      if (kind === 3) {
        const w1 = R(1, 3), n1 = R(1, d - 1);
        const w2 = R(1, 3), n2 = R(1, d - 1);
        const t1 = w1 * d + n1;
        const t2 = w2 * d + n2;
        const sumN = t1 + t2;
        const maxOv = Math.min(t1 - 1, t2 - 1, d + 3);
        const ovPool = [];
        for (let ov = 1; ov <= maxOv; ov++) {
          const tot = sumN - ov;
          if (tot > d && tot % d !== 0) ovPool.push(ov);
        }
        const ovN = pick(ovPool);
        const totN = sumN - ovN;
        return fAns(
          `길이가 각각 ${nw(`${M(w1, n1, d)} m`)}, ${nw(`${M(w2, n2, d)} m`)}인 색 테이프 두 장을 겹치게 이어 붙였더니 전체 길이가 ${fmtVal(totN, d, "m")}가 되었어요. 겹쳐진 부분은 몇 m일까요?`,
          ovN,
          d,
          `두 색 테이프의 길이의 합은 ${MN(w1, n1, d)} + ${MN(w2, n2, d)} = ${fmtAns(sumN, d, "m")}예요. 겹쳐진 부분은 ${F(sumN, d)} − ${F(totN, d)} = ${fmtAns(ovN, d, "m")}예요.`
        );
      }

      // 5) 이야기 문제 두 모양
      if (pick([true, false])) {
        // (가) 물이 가득 든 물통에서 반만 마신 뒤 빈 물통 무게 (kg)
        const pool = [];
        for (let emptyN = 1; emptyN <= d + Math.floor(d / 2); emptyN++) {
          for (let halfN = Math.floor(emptyN / 2) + 1; halfN <= 2 * d - 1; halfN++) {
            const afterN = emptyN + halfN;
            const fullN = emptyN + 2 * halfN;
            if (2 * halfN > emptyN && afterN % d !== 0 && fullN > d && fullN % d !== 0 && fullN <= 4 * d) {
              pool.push([emptyN, halfN]);
            }
          }
        }
        const [emptyN, halfN] = pick(pool);
        const afterN = emptyN + halfN;
        const fullN = emptyN + 2 * halfN;
        return fAns(
          `물이 가득 든 물통의 무게는 ${fmtVal(fullN, d, "kg")}이고, 물을 반만 마신 뒤 다시 잰 무게는 ${fmtVal(afterN, d, "kg")}이에요. 빈 물통의 무게는 몇 kg일까요?`,
          emptyN,
          d,
          `마신 물(전체 물의 반)의 무게는 ${fmtVal(fullN, d)} − ${fmtVal(afterN, d)} = ${fmtAns(halfN, d, "kg")}이에요. 남은 물의 무게도 같으므로 빈 물통의 무게는 ${fmtVal(afterN, d)} − ${fmtVal(halfN, d)} = ${fmtAns(emptyN, d, "kg")}이에요.`
        );
      }

      // (나) 주스 자연수 L(2~5)에서 어제, 오늘(어제보다 b/d L 적게) 마시고 남은 주스
      const totalW = R(2, 5);
      const totalN = totalW * d;
      const pool = [];
      for (let yestN = 2; yestN < Math.min(totalN - 1, 3 * d); yestN++) {
        if (yestN % d === 0) continue;
        for (let b = 1; b <= Math.min(d - 1, yestN - 1); b++) {
          const todayN = yestN - b;
          if (todayN > 0 && yestN + todayN < totalN) pool.push([yestN, b]);
        }
      }
      const [yestN, b] = pick(pool);
      const todayN = yestN - b;
      const ansN = totalN - yestN - todayN;
      const drink = pick(["주스", "우유", "보리차", "물"]);
      return fAns(
        `${j(drink, "이가")} ${nw(`${totalW} L`)} 있었는데 어제 ${fmtVal(yestN, d, "L")}, 오늘은 어제보다 ${nw(`${F(b, d)} L`)} 적게 마셨어요. 남은 ${j(drink, "은는")} 몇 L일까요?`,
        ansN,
        d,
        `오늘 마신 양은 ${fmtVal(yestN, d)} − ${F(b, d)} = ${fmtAns(todayN, d, "L")}예요. 남은 양은 ${totalW} − ${fmtVal(yestN, d)} − ${fmtVal(todayN, d)} = ${fmtAns(ansN, d, "L")}예요.`
      );
    },

    /* 4학년 · 소수 두 자리 수의 덧셈 (어려운 문제) */
    "g4-dadd"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const nw = s => `<span style="white-space:nowrap">${s}</span>`;
      const d2 = n => dec(n / 100);
      const decQ = (q, ans100, why) => ({ q, type: "dec", ans: ans100 / 100, why });
      const DPLACES = ["일의 자리", "소수 첫째 자리", "소수 둘째 자리"];
      const maskDec = (n, pos) => {
        const arr = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
        arr[pos] = B;
        return `${arr[0]}.${arr[1]}${arr[2]}`;
      };

      // 1) 어떤 수에 a를 더해야 할 것을 잘못하여 뺐더니 b가 된 경우
      if (kind === 0) {
        let a, b;
        do { a = R(112, 589); } while (a % 10 === 0);
        do { b = R(112, 589); } while (b % 10 === 0);
        const orig = b + a;
        const ans = orig + a;
        return decQ(
          `어떤 수에 ${j(d2(a), "을를")} 더해야 할 것을 잘못하여 뺐더니 ${j(d2(b), "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${d2(b)} + ${d2(a)} = ${j(d2(orig), "이에요")}. 바르게 계산하면 ${d2(orig)} + ${d2(a)} = ${j(d2(ans), "이에요")}.`
        );
      }

      // 2) 덧셈식의 빈칸 숫자 (받아올림 있음)
      if (kind === 1) {
        let a, b, s;
        do {
          a = R(111, 789);
          b = R(111, 789);
          s = a + b;
        } while (
          a % 10 === 0 || b % 10 === 0 || s % 10 === 0 || s >= 1000 ||
          ((a % 10) + (b % 10) < 10 && (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) < 10)
        );
        const hideFirst = pick([true, false]);
        const pos = pick([0, 1, 2]);
        const target = hideFirst ? a : b;
        const known = hideFirst ? b : a;
        const ans = [Math.floor(target / 100), Math.floor(target / 10) % 10, target % 10][pos];
        const aStr = hideFirst ? maskDec(a, pos) : d2(a);
        const bStr = hideFirst ? d2(b) : maskDec(b, pos);
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} + ${bStr} = ${d2(s)}`)}`,
          ans,
          `${d2(s)} − ${d2(known)} = ${j(d2(target), "이에요")}. 따라서 ${DPLACES[pos]} 숫자는 ${j(ans, "이에요")}.`
        );
      }

      // 3) 숫자 카드 3장(1~9) + 소수점 카드로 만든 가장 큰 소수 두 자리 수 + 가장 작은 소수 두 자리 수
      if (kind === 2) {
        const cards = pick3Digits();
        const [a, b, c] = [...cards].sort((x, y) => x - y);
        const big = c * 100 + b * 10 + a;
        const small = a * 100 + b * 10 + c;
        const ans = big + small;
        return decQ(
          `숫자 카드 ${cardRow(cards)} 세 장과 소수점 카드 [.]을 한 번씩 모두 써서 소수 두 자리 수를 만들려고 해요. 만들 수 있는 가장 큰 수와 가장 작은 수의 합은 얼마일까요?`,
          ans,
          `가장 큰 소수 두 자리 수는 ${d2(big)}, 가장 작은 소수 두 자리 수는 ${j(d2(small), "이에요")}. 두 수를 더하면 ${d2(big)} + ${d2(small)} = ${j(d2(ans), "이에요")}.`
        );
      }

      // 4) 부등호: a + b0.□b2 < c 에서 □ 안에 들어갈 수 있는 가장 큰 한 자리 숫자 (답 1~8)
      if (kind === 3) {
        let a;
        do { a = R(111, 589); } while (a % 10 === 0);
        const b0 = R(1, 5);
        const b2 = R(1, 9);
        const k = R(1, 8);
        const bK = b0 * 100 + k * 10 + b2;
        const sumK = a + bK;
        const sumK1 = sumK + 10;
        const isEq = pick([true, false, false, false]);
        const c = isEq ? sumK1 : R(sumK + 1, sumK1 - 1);
        const maskedB = `${b0}.${B}${b2}`;
        const cmpWhy = c < sumK1
          ? `□에 ${j(k, "을를")} 넣으면 ${d2(a)} + ${d2(bK)} = ${d2(sumK)} &lt; ${d2(c)}이고, ${j(k + 1, "을를")} 넣으면 ${d2(sumK1)} &gt; ${j(d2(c), "이에요")}. 따라서 가장 큰 숫자는 ${j(k, "이에요")}.`
          : `□에 ${j(k, "을를")} 넣으면 ${d2(a)} + ${d2(bK)} = ${d2(sumK)} &lt; ${d2(c)}이고, ${j(k + 1, "을를")} 넣으면 ${j(d2(sumK1), "으로")} ${j(d2(c), "과와")} 같아요. 따라서 ${d2(c)}보다 작아지는 가장 큰 숫자는 ${j(k, "이에요")}.`;
        return num(
          `□ 안에 들어갈 수 있는 가장 큰 한 자리 숫자는 얼마일까요?${eq(`${d2(a)} + ${maskedB} &lt; ${d2(c)}`)}`,
          k,
          cmpWhy
        );
      }

      // 5) 이야기 두 모양
      if (pick([true, false])) {
        // (가) 어제 a km 걷고 오늘은 어제보다 ○○0 m 더 걸었을 때 이틀 동안 걸은 거리 (km)
        let a, moreM;
        do { a = R(115, 485); } while (a % 10 === 0);
        do { moreM = R(12, 98) * 10; } while (moreM % 100 === 0);
        const moreKm = moreM / 10; // 100배 한 km 값
        const today = a + moreKm;
        const ans = a + today;
        const name = pick(["민지", "지호", "서연", "현우", "유진", "도윤"]);
        return decQ(
          `${j(name, "은는")} 어제 ${nw(`${d2(a)} km`)}를 걸었고, 오늘은 어제보다 ${nw(`${moreM} m`)} 더 걸었어요. 이틀 동안 걸은 거리는 모두 몇 km일까요?`,
          ans,
          `${nw(`${moreM} m`)} = ${nw(`${d2(moreKm)} km`)}이므로 오늘 걸은 거리는 ${d2(a)} + ${d2(moreKm)} = ${nw(`${d2(today)} km`)}예요. 이틀 동안 걸은 거리는 ${d2(a)} + ${d2(today)} = ${nw(`${d2(ans)} km`)}예요.`
        );
      }

      // (나) 직사각형의 가로 a m, 세로는 가로보다 b m 더 길 때 네 변의 길이의 합 (덧셈만)
      let a, b;
      do { a = R(115, 585); } while (a % 10 === 0);
      do { b = R(35, 285); } while (b % 10 === 0);
      const h = a + b;
      const ans = a + h + a + h;
      return decQ(
        `가로가 ${nw(`${d2(a)} m`)}이고, 세로는 가로보다 ${nw(`${d2(b)} m`)} 더 긴 직사각형이 있어요. 이 직사각형의 네 변의 길이의 합은 몇 m일까요?`,
        ans,
        `세로는 ${d2(a)} + ${d2(b)} = ${nw(`${d2(h)} m`)}예요. 네 변의 길이의 합은 ${d2(a)} + ${d2(h)} + ${d2(a)} + ${d2(h)} = ${nw(`${d2(ans)} m`)}예요.`
      );
    },

    /* 4학년 · 소수 두 자리 수의 뺄셈 (어려운 문제) */
    "g4-dsub"() {
      const kind = pick([0, 1, 2, 3, 4]);
      const nw = s => `<span style="white-space:nowrap">${s}</span>`;
      const d2 = n => dec(n / 100);
      const decQ = (q, ans100, why) => ({ q, type: "dec", ans: ans100 / 100, why });
      const DPLACES = ["일의 자리", "소수 첫째 자리", "소수 둘째 자리"];
      const maskDec = (n, pos) => {
        const arr = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
        arr[pos] = B;
        return `${arr[0]}.${arr[1]}${arr[2]}`;
      };

      // 1) 어떤 수에서 a를 빼야 할 것을 잘못하여 더했더니 b가 된 경우 (답 > 0)
      if (kind === 0) {
        let a, b;
        do { a = R(112, 389); } while (a % 10 === 0);
        do { b = R(2 * a + 25, 989); } while (b % 10 === 0);
        const orig = b - a;
        const ans = orig - a;
        return decQ(
          `어떤 수에서 ${j(d2(a), "을를")} 빼야 할 것을 잘못하여 더했더니 ${j(d2(b), "이가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          ans,
          `어떤 수는 ${d2(b)} − ${d2(a)} = ${j(d2(orig), "이에요")}. 바르게 계산하면 ${d2(orig)} − ${d2(a)} = ${j(d2(ans), "이에요")}.`
        );
      }

      // 2) 뺄셈식의 빈칸 숫자 (받아내림 있음)
      if (kind === 1) {
        let a, b, diff;
        do {
          a = R(311, 989);
          b = R(112, a - 111);
          diff = a - b;
        } while (
          a % 10 === 0 || b % 10 === 0 || diff % 10 === 0 || diff < 100 ||
          ((a % 10) >= (b % 10) && (Math.floor(a / 10) % 10) >= (Math.floor(b / 10) % 10))
        );
        const hideFirst = pick([true, false]);
        const pos = pick([0, 1, 2]);
        const target = hideFirst ? a : b;
        const ans = [Math.floor(target / 100), Math.floor(target / 10) % 10, target % 10][pos];
        const aStr = hideFirst ? maskDec(a, pos) : d2(a);
        const bStr = hideFirst ? d2(b) : maskDec(b, pos);
        const why = hideFirst
          ? `빼지는 수는 ${d2(diff)} + ${d2(b)} = ${j(d2(a), "이에요")}. 따라서 ${DPLACES[pos]} 숫자는 ${j(ans, "이에요")}.`
          : `빼는 수는 ${d2(a)} − ${d2(diff)} = ${j(d2(b), "이에요")}. 따라서 ${DPLACES[pos]} 숫자는 ${j(ans, "이에요")}.`;
        return num(
          `□ 안에 알맞은 한 자리 숫자를 써 보세요.${eq(`${aStr} − ${bStr} = ${d2(diff)}`)}`,
          ans,
          why
        );
      }

      // 3) 숫자 카드 4장(1~9) 중 3장 + 소수점 카드로 가장 큰 수 − 가장 작은 수
      if (kind === 2) {
        const cards = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const [a, b, c, e] = [...cards].sort((x, y) => x - y);
        const big = e * 100 + c * 10 + b;
        const small = a * 100 + b * 10 + c;
        const ans = big - small;
        return decQ(
          `숫자 카드 ${cardRow(cards)} 네 장 중에서 세 장을 골라 소수점 카드 [.]과 함께 소수 두 자리 수를 만들려고 해요. 만들 수 있는 가장 큰 수와 가장 작은 수의 차는 얼마일까요?`,
          ans,
          `가장 큰 소수 두 자리 수는 ${d2(big)}, 가장 작은 소수 두 자리 수는 ${j(d2(small), "이에요")}. 두 수의 차는 ${d2(big)} − ${d2(small)} = ${j(d2(ans), "이에요")}.`
        );
      }

      // 4) 자릿값(1, 0.1, 0.01의 개수, 10 넘는 개수 포함)으로 나타낸 두 수의 차
      if (kind === 3) {
        const over10 = [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24];
        const b1 = R(1, 4);
        const a1 = R(b1 + 3, 8);
        const mode1 = pick([0, 1]);
        const a01 = mode1 === 0 ? pick(over10) : R(1, 9);
        const a001 = mode1 === 0 ? R(1, 9) : pick(over10);
        const mode2 = pick([0, 1]);
        const b01 = mode2 === 0 ? pick(over10) : R(1, 9);
        const b001 = mode2 === 0 ? R(1, 9) : pick(over10);
        const v1 = a1 * 100 + a01 * 10 + a001;
        const v2 = b1 * 100 + b01 * 10 + b001;
        const ans = v1 - v2;
        return decQ(
          `㉠과 ㉡의 차는 얼마일까요?<br>㉠ ${nw(`1이 ${a1}개`)}, ${nw(`0.1이 ${a01}개`)}, ${nw(`0.01이 ${a001}개인 수`)}<br>㉡ ${nw(`1이 ${b1}개`)}, ${nw(`0.1이 ${b01}개`)}, ${nw(`0.01이 ${b001}개인 수`)}`,
          ans,
          `㉠은 ${d2(v1)}, ㉡은 ${j(d2(v2), "이에요")}. 두 수의 차는 ${d2(v1)} − ${d2(v2)} = ${j(d2(ans), "이에요")}.`
        );
      }

      // 5) 이야기 두 모양
      if (pick([true, false])) {
        // (가) 철사 자연수 m(5~9)에서 어제 a m, 오늘은 어제보다 b m 적게 쓰고 남은 철사
        const totalW = R(5, 9);
        const total = totalW * 100;
        let a, b;
        do { a = R(135, Math.floor(total / 2) - 25); } while (a % 10 === 0);
        do { b = R(25, a - 45); } while (b % 10 === 0);
        const today = a - b;
        const ans = total - a - today;
        return decQ(
          `철사 ${nw(`${totalW} m`)} 중에서 어제 ${nw(`${d2(a)} m`)}를 쓰고, 오늘은 어제보다 ${nw(`${d2(b)} m`)} 적게 썼어요. 남은 철사는 몇 m일까요?`,
          ans,
          `오늘 쓴 철사는 ${d2(a)} − ${d2(b)} = ${nw(`${d2(today)} m`)}예요. 남은 철사는 ${totalW} − ${d2(a)} − ${d2(today)} = ${nw(`${d2(ans)} m`)}예요.`
        );
      }

      // (나) 사과와 배가 든 바구니 a kg, 사과 b kg, 빈 바구니 ○○0 g → 배의 무게 (kg)
      let emptyG, apple, pear, total;
      do { emptyG = R(15, 65) * 10; } while (emptyG % 100 === 0);
      const emptyKg = emptyG / 10; // 100배 한 kg 값
      do { apple = R(115, 345); } while (apple % 10 === 0);
      do {
        pear = R(115, 345);
        total = apple + pear + emptyKg;
      } while (pear % 10 === 0 || total % 10 === 0);
      return decQ(
        `사과와 배가 들어 있는 바구니의 무게는 ${nw(`${d2(total)} kg`)}이에요. 사과만의 무게가 ${nw(`${d2(apple)} kg`)}이고 빈 바구니의 무게가 ${nw(`${emptyG} g`)}일 때, 배의 무게는 몇 kg일까요?`,
        pear,
        `빈 바구니의 무게는 ${nw(`${emptyG} g`)} = ${nw(`${d2(emptyKg)} kg`)}이에요. 배의 무게는 ${d2(total)} − ${d2(apple)} − ${d2(emptyKg)} = ${nw(`${d2(pear)} kg`)}이에요.`
      );
    },

    /* 4학년 · 수 배열의 규칙 (어려운 문제) */
    "g4-seq"() {
      const seqBox = (items, fs = "clamp(16px,4.3vw,23px)") =>
        `<div class="eq" style="white-space:normal;line-height:1.55;font-size:${fs}">${items.map((x, i) => `<span style="white-space:nowrap">${x}${i < items.length - 1 ? "," : ""}</span>`).join(" ")}</div>`;
      const kind = R(0, 4);

      // 1) 잘못 쓴 수: 일정하게 커지거나 작아지는 수 6개 중 3번째나 4번째가 틀림 (크기 순서 유지)
      if (kind === 0) {
        const dir = pick([1, -1]);
        const big = pick([true, false]);
        const d = big
          ? pick([100, 120, 150, 200, 250, 300, 500])
          : pick([15, 20, 25, 30, 40, 50, 60, 75]);
        const start = big
          ? (dir === 1 ? R(10, 60) * 10 : d * 5 + R(10, 80) * 10)
          : (dir === 1 ? R(12, 180) : d * 5 + R(15, 200));
        const seq = Array.from({ length: 6 }, (_, i) => start + dir * d * i);
        const badIdx = pick([2, 3]);
        const errPool = (big ? [10, 20, 30, 50, 100] : [3, 5, 10, 15, 20]).filter(e => e < d);
        const err = pick(errPool) * pick([-1, 1]);
        const wrong = seq[badIdx] + err;
        const shown = seq.map((v, i) => (i === badIdx ? wrong : v));
        const ans = seq[badIdx];
        return num(
          `일정한 규칙으로 놓은 수 중에서 하나를 잘못 썼어요. 잘못 쓴 수를 바르게 고치면 얼마일까요?${seqBox(shown)}`,
          ans,
          `${d}씩 ${dir === 1 ? "커지는" : "작아지는"} 규칙이에요. ${badIdx + 1}번째 수 ${j(wrong, "은는")} 잘못 썼고, ${seq[badIdx - 1]} ${dir === 1 ? "+" : "−"} ${d} = ${j(ans, "이에요")}.`
        );
      }

      // 2) 몇 번째 수: 일정하게 커지는 수 4개 보여 주고 8~15번째 수 구하기
      if (kind === 1) {
        const d = pick([4, 5, 6, 7, 8, 9, 12, 15, 20, 25, 30, 50, 100, 150, 200]);
        const start = d < 20 ? R(3, 45) : d < 100 ? R(10, 120) : R(10, 90) * 10;
        const n = R(8, 15);
        const seq4 = [0, 1, 2, 3].map(i => start + i * d);
        const ans = start + d * (n - 1);
        return num(
          `일정한 규칙으로 수를 놓았어요. 이 규칙으로 계속 놓을 때 ${n}번째 수는 얼마일까요?${seqBox([...seq4, "…"])}`,
          ans,
          `${d}씩 커지는 규칙이에요. ${n}번째 수는 첫 번째 수 ${start}에 ${j(d, "을를")} ${n - 1}번 더한 수이므로 ${start} + ${d} × ${n - 1} = ${j(ans, "이에요")}.`
        );
      }

      // 3) 처음으로 넘는 수: 4개 보여 주고 3~7번 더 가서 처음으로 N보다 큰 수
      if (kind === 2) {
        const d = pick([6, 7, 8, 9, 12, 15, 18, 25, 30, 35, 40, 60, 75, 120, 150]);
        const start = d < 15 ? R(3, 30) : d < 50 ? R(10, 80) : R(20, 200);
        const k = R(3, 7);
        const seq4 = [0, 1, 2, 3].map(i => start + i * d);
        const rest = Array.from({ length: k }, (_, i) => start + (4 + i) * d);
        const prev = start + (2 + k) * d;
        const ans = start + (3 + k) * d;
        const pickRound = unit => {
          const cands = [];
          const first = Math.floor(prev / unit + 1) * unit;
          for (let v = first; v < ans; v += unit) cands.push(v);
          return cands.length ? pick(cands) : null;
        };
        const N = (d >= 100 && (pickRound(100) || pickRound(50)))
          || (d >= 25 && (pickRound(50) || pickRound(10)))
          || (d >= 12 && pickRound(10))
          || pickRound(10)
          || pickRound(5)
          || R(prev + 1, ans - 1);
        return num(
          `일정한 규칙으로 수를 놓았어요. 이 규칙으로 계속 놓을 때 처음으로 ${N}보다 큰 수는 얼마일까요?${seqBox([...seq4, "…"])}`,
          ans,
          `${d}씩 커지는 규칙이므로 ${seq4[3]}부터 이어 쓰면 ${rest.slice(0, -1).join(", ")}, ${j(ans, "이에요")}. 처음으로 ${N}보다 큰 수는 ${j(ans, "이에요")}.`
        );
      }

      // 4) 빈칸이 많은 수 배열표 (4×4, (0,0),(0,1),(1,0)만 공개, 오른쪽 2+ · 아래 2+ 칸에 ㉠)
      if (kind === 3) {
        const [dx, dy] = pick([
          [10, 100], [100, 10], [100, 1000], [1000, 100], [10, 1000], [1000, 10],
          [50, 200], [200, 50], [100, 500], [500, 100], [200, 1000], [1000, 200],
          [500, 1000], [1000, 500], [25, 100], [100, 25], [30, 200], [200, 30],
          [150, 500], [500, 150], [1000, 10000]
        ]);
        const span = 3 * dx + 3 * dy;
        let start;
        if (Math.max(dx, dy) >= 10000) {
          start = R(1, 5) * 10000 + R(1, 5) * 1000 + R(1, 9) * 100;
        } else if (Math.max(dx, dy) >= 1000) {
          start = Math.random() < 0.5
            ? R(1, 6) * 10000 + R(0, 9) * 1000 + R(0, 9) * 100
            : R(1, 5) * 1000 + R(1, 9) * 100 + R(0, 9) * 10;
        } else {
          start = Math.random() < 0.5
            ? R(1, 6) * 100 + R(0, 9) * 10
            : R(1, 7) * 1000 + R(0, 9) * 100 + R(0, 9) * 10;
        }
        if (start + span > 99999) start = Math.max(100, 99999 - span - R(1, 9) * 100);
        const val = (r, c) => start + r * dy + c * dx;
        const tr = pick([2, 3]), tc = pick([2, 3]);
        const ans = val(tr, tc);
        const tStyle = 'margin:10px auto;border-collapse:collapse;font-size:clamp(12px,3.5vw,17px);font-weight:800;width:min(100%,336px);table-layout:fixed;font-variant-numeric:tabular-nums';
        const tdBase = 'padding:7px 2px;border:1.5px solid #CDD5E1;text-align:center';
        const shownSet = new Set(["0,0", "0,1", "1,0"]);
        const rowsHTML = Array.from({ length: 4 }, (_, r) =>
          `<tr>` + Array.from({ length: 4 }, (_, c) => {
            if (r === tr && c === tc) {
              return `<td style="${tdBase};background:#FFF4D6;color:#4285F4;font-weight:900">㉠</td>`;
            }
            const bg = (r + c) % 2 ? "#F8FAFD" : "#fff";
            const txt = shownSet.has(`${r},${c}`) ? val(r, c) : "&nbsp;";
            return `<td style="${tdBase};background:${bg}">${txt}</td>`;
          }).join("") + `</tr>`
        ).join("");
        const tbl = `<table style="${tStyle}" aria-label="수 배열표">${rowsHTML}</table>`;
        return num(
          `오른쪽으로, 아래로 각각 일정하게 커지는 수 배열표예요. ㉠에 알맞은 수는 얼마일까요?${tbl}`,
          ans,
          `오른쪽으로 ${dx}씩, 아래로 ${dy}씩 커져요. 첫 칸 ${start}에서 오른쪽으로 ${tc}칸, 아래로 ${tr}칸 가면 ${start} + ${dx * tc} + ${dy * tr} = ${j(ans, "이에요")}.`
        );
      }

      // 5) 두 규칙이 섞인 배열: 홀수 번째 a씩 커지고, 짝수 번째 b씩 작아지는 수 8개 중 7·8번째가 □
      const stepPool = [3, 4, 5, 6, 7, 8, 9, 12, 15, 20, 25];
      const a = pick(stepPool);
      const b = pick(stepPool.filter(x => x !== a));
      const o0 = R(10, 60);
      let e0;
      do { e0 = 3 * b + R(15, 80); } while (e0 === o0);
      const seq = Array.from({ length: 8 }, (_, i) =>
        i % 2 === 0 ? o0 + (i / 2) * a : e0 - ((i - 1) / 2) * b
      );
      const pos = pick([6, 7]);
      const ans = seq[pos];
      const disp = seq.map((v, i) => (i === pos ? B : v));
      const why = pos === 6
        ? `홀수 번째 수는 ${seq[0]}, ${seq[2]}, ${seq[4]}…처럼 ${a}씩 커져요. 7번째 수는 ${seq[4]} + ${a} = ${j(ans, "이에요")}.`
        : `짝수 번째 수는 ${seq[1]}, ${seq[3]}, ${seq[5]}…처럼 ${b}씩 작아져요. 8번째 수는 ${seq[5]} − ${b} = ${j(ans, "이에요")}.`;
      return num(
        `홀수 번째 수와 짝수 번째 수의 규칙이 서로 달라요. □에 알맞은 수는 얼마일까요?${seqBox(disp)}`,
        ans,
        why
      );
    },

    /* 4학년 · 계산식의 규칙 (어려운 문제) */
    "g4-calc"() {
      const linesHTML = (rows, fs = "clamp(15px,4.4vw,23px)") =>
        `<div style="display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;margin:8px auto 6px;padding:10px 14px;background:#F8FAFD;border:1.5px solid #D8E1EE;border-radius:14px;max-width:100%;box-sizing:border-box;font-size:${fs};font-weight:900;line-height:1.35;font-variant-numeric:tabular-nums">${rows.map(r => `<div style="white-space:nowrap">${r}</div>`).join("")}</div>`;
      const ORD = ["첫째", "둘째", "셋째"];
      const tagRow = (label, expr) => `<span style="color:#5A677D;font-size:0.78em;margin-right:8px">${label}</span>${expr}`;
      const kind = R(0, 4);

      // 1) 몇 번째 식의 결과 (7~10번째, 덧셈/뺄셈, 두 수가 서로 다른 크기로 변함)
      if (kind === 0) {
        const n = R(7, 10);
        const isAdd = pick([true, false]);
        if (isAdd) {
          const bothUp = pick([true, true, false]);
          if (bothUp) {
            const [da, db] = pick([
              [100, 10], [10, 100], [100, 20], [20, 100], [200, 10],
              [100, 50], [50, 10], [200, 50], [1000, 100], [100, 1000]
            ]);
            const big = Math.max(da, db) >= 1000;
            const a0 = big ? R(1, 3) * 1000 + R(1, 5) * 100 : R(1, 5) * 100 + R(1, 5) * 10;
            const b0 = big ? R(1, 3) * 1000 + R(1, 5) * 100 : R(1, 4) * 100 + R(1, 5) * 10;
            const r0 = a0 + b0, dr = da + db;
            const ans = r0 + dr * (n - 1);
            const rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} + ${b0 + i * db} = ${r0 + i * dr}`));
            return num(
              `규칙에 따라 계산식을 계속 쓸 때, ${n}번째 식의 계산 결과는 얼마일까요?<div>${linesHTML(rows)}</div>`,
              ans,
              `앞의 수는 ${da}씩, 뒤의 수는 ${db}씩 커지므로 계산 결과는 ${dr}씩 커져요. ${n}번째 식의 결과는 ${r0} + ${dr} × ${n - 1} = ${j(ans, "이에요")}.`
            );
          }
          const [da, db] = pick([[100, 10], [100, 20], [200, 20], [200, 50], [50, 10]]);
          const a0 = R(1, 5) * 100 + R(0, 5) * 10;
          const b0 = db * n + R(2, 6) * 10;
          const r0 = a0 + b0, dr = da - db;
          const ans = r0 + dr * (n - 1);
          const rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} + ${b0 - i * db} = ${r0 + i * dr}`));
          return num(
            `규칙에 따라 계산식을 계속 쓸 때, ${n}번째 식의 계산 결과는 얼마일까요?<div>${linesHTML(rows)}</div>`,
            ans,
            `앞의 수는 ${da}씩 커지고 뒤의 수는 ${db}씩 작아지므로 계산 결과는 ${dr}씩 커져요. ${n}번째 식의 결과는 ${r0} + ${dr} × ${n - 1} = ${j(ans, "이에요")}.`
          );
        }
        // 뺄셈 (결과 항상 0보다 큼)
        if (pick([true, false])) {
          const [da, db] = pick([[100, 10], [100, 20], [100, 50], [200, 50], [200, 100], [50, 10], [1000, 100]]);
          const dr = da - db;
          const b0 = R(1, 4) * (db >= 100 ? 100 : 50);
          const r0 = R(2, 6) * (da >= 100 ? 100 : 50);
          const a0 = b0 + r0;
          const ans = r0 + dr * (n - 1);
          const rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} − ${b0 + i * db} = ${r0 + i * dr}`));
          return num(
            `규칙에 따라 계산식을 계속 쓸 때, ${n}번째 식의 계산 결과는 얼마일까요?<div>${linesHTML(rows)}</div>`,
            ans,
            `앞의 수는 ${da}씩, 빼는 수는 ${db}씩 커지므로 계산 결과는 ${dr}씩 커져요. ${n}번째 식의 결과는 ${r0} + ${dr} × ${n - 1} = ${j(ans, "이에요")}.`
          );
        }
        const [da, db] = pick([[10, 100], [20, 100], [50, 100], [50, 200], [10, 50]]);
        const dr = db - da;
        const b0 = R(1, 3) * 100;
        const ans = R(1, 5) * 50;
        const r0 = ans + dr * (n - 1);
        const a0 = b0 + r0;
        const rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} − ${b0 + i * db} = ${r0 - i * dr}`));
        return num(
          `규칙에 따라 계산식을 계속 쓸 때, ${n}번째 식의 계산 결과는 얼마일까요?<div>${linesHTML(rows)}</div>`,
          ans,
          `앞의 수는 ${da}씩, 빼는 수는 ${db}씩 커지므로 계산 결과는 ${dr}씩 작아져요. ${n}번째 식의 결과는 ${r0} − ${dr} × ${n - 1} = ${j(ans, "이에요")}.`
        );
      }

      // 2) 거꾸로 찾기: 계산 결과가 N인 식은 몇 번째 식? (답 6~12)
      if (kind === 1) {
        const ans = R(6, 12);
        const isAdd = pick([true, false]);
        let da, db, a0, b0, r0, dr, rows;
        if (isAdd) {
          [da, db] = pick([
            [100, 10], [10, 100], [100, 20], [20, 100], [100, 50],
            [50, 100], [200, 50], [50, 10], [1000, 100]
          ]);
          const big = Math.max(da, db) >= 1000;
          a0 = big ? R(1, 3) * 1000 + R(1, 5) * 100 : R(1, 5) * 100 + R(1, 5) * 10;
          b0 = big ? R(1, 3) * 1000 + R(1, 5) * 100 : R(1, 4) * 100 + R(1, 5) * 10;
          r0 = a0 + b0;
          dr = da + db;
          rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} + ${b0 + i * db} = ${r0 + i * dr}`));
        } else {
          [da, db] = pick([[100, 10], [100, 20], [100, 50], [200, 50], [200, 100], [50, 10], [1000, 100]]);
          dr = da - db;
          b0 = R(1, 4) * (db >= 100 ? 100 : 50);
          r0 = R(2, 6) * (da >= 100 ? 100 : 50);
          a0 = b0 + r0;
          rows = [0, 1, 2].map(i => tagRow(ORD[i], `${a0 + i * da} − ${b0 + i * db} = ${r0 + i * dr}`));
        }
        const target = r0 + dr * (ans - 1);
        return num(
          `규칙에 따라 계산식을 계속 쓸 때, 계산 결과가 ${target}인 식은 몇 번째 식일까요?<div>${linesHTML(rows)}</div>`,
          ans,
          `앞의 수는 ${da}씩, ${isAdd ? "뒤의" : "빼는"} 수는 ${db}씩 커지므로 계산 결과는 ${dr}씩 커져요. ${j(target, "은는")} 첫째 식의 결과 ${r0}에 ${j(dr, "을를")} ${ans - 1}번 더한 수이므로 ${ans}번째 식이에요.`
        );
      }

      // 3) 신기한 곱셈 (37 / 37037 / 15873)
      if (kind === 2) {
        const [base, step, ones] = pick([
          [37, 3, 111],
          [37037, 3, 111111],
          [15873, 7, 111111]
        ]);
        const d = R(4, 9);
        const ans = step * d;
        const prod = ones * d;
        const rows = [1, 2, 3].map(k => `${base} × ${step * k} = ${ones * k}`);
        return num(
          `계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div><div class="eq" style="font-size:clamp(18px,5vw,28px)">${base} × ${B} = ${prod}</div>`,
          ans,
          `곱하는 수가 ${step}씩 커질 때마다 결과가 ${ones}씩 커져요. ${j(prod, "은는")} ${ones}의 ${d}배이므로 □는 ${step} × ${d} = ${j(ans, "이에요")}.`
        );
      }

      // 4) 홀수의 합: (가) 6~12개 더한 값, (나) 합이 n×n(36~144)일 때 마지막 홀수
      if (kind === 3) {
        const rows = [
          "1 + 3 = 2 × 2",
          "1 + 3 + 5 = 3 × 3",
          "1 + 3 + 5 + 7 = 4 × 4"
        ];
        const n = R(6, 12);
        const sum = n * n;
        if (pick([true, false])) {
          return num(
            `계산식의 규칙을 보고, 1부터 홀수를 차례로 ${n}개 더한 값은 얼마인지 구하세요.<div>${linesHTML(rows)}</div>`,
            sum,
            `1부터 홀수를 차례로 ${n}개 더한 값은 ${n} × ${n} = ${j(sum, "이에요")}.`
          );
        }
        const ans = 2 * n - 1;
        return num(
          `계산식의 규칙을 보고, 1부터 어떤 홀수까지 차례로 더한 합이 ${sum}일 때 마지막에 더한 홀수는 얼마인지 구하세요.<div>${linesHTML(rows)}</div>`,
          ans,
          `${sum} = ${n} × ${n}이므로 1부터 홀수를 ${n}개 더한 거예요. 마지막 홀수는 2개를 더하면 3, 3개를 더하면 5, 4개를 더하면 7처럼 2씩 커지므로 ${n}개를 더하면 ${j(ans, "이에요")}.`
        );
      }

      // 5) 연속하는 세(또는 다섯) 자연수의 합이 S일 때 가장 큰(또는 가장 작은) 수
      const cnt = pick([3, 5]);
      const half = (cnt - 1) / 2;
      const askMax = pick([true, false]);
      const m0 = cnt === 3 ? R(6, 15) : R(5, 13);
      const rows = [0, 1, 2].map(k => {
        const mc = m0 + k;
        const terms = Array.from({ length: cnt }, (_, t) => mc - half + t).join(" + ");
        return `${terms} = ${mc} × ${cnt}`;
      });
      const mid = R(20, 65);
      const S = mid * cnt;
      const ans = askMax ? mid + half : mid - half;
      const cntWord = cnt === 3 ? "세" : "다섯";
      const whichWord = askMax ? "가장 큰" : "가장 작은";
      return num(
        `계산식의 규칙을 보고, 연속하는 ${cntWord} 자연수의 합이 ${S}일 때 ${whichWord} 수는 얼마인지 구하세요.<div>${linesHTML(rows, cnt === 5 ? "clamp(12px,3.3vw,20px)" : undefined)}</div>`,
        ans,
        `가운데 수는 ${S} ÷ ${cnt} = ${j(mid, "이에요")}. ${whichWord} 수는 ${mid} ${askMax ? "+" : "−"} ${half} = ${j(ans, "이에요")}.`
      );
    },

    /* 4학년 · 각도 (어려운 문제) */
    "g4-angle"() {
      const kind = R(0, 4);

      // 1) 사각형의 바깥쪽 각 (SVG, 네 각 모두 50~140°, 5° 단위)
      if (kind === 0) {
        const toRad = deg => deg * Math.PI / 180;
        let angA, angB, angC, angD, best;
        for (let tries = 0; tries < 200; tries++) {
          angA = R(10, 28) * 5;
          angB = R(10, 28) * 5;
          angC = R(10, 28) * 5;
          angD = 360 - angA - angB - angC;
          if (angD < 50 || angD > 140) continue;
          const uDx = Math.cos(toRad(angA)), uDy = Math.sin(toRad(angA));
          const uCx = -Math.cos(toRad(angB)), uCy = Math.sin(toRad(angB));
          const dirDC = toRad(180 - angB - angC);
          const uDCx = Math.cos(dirDC), uDCy = Math.sin(dirDC);
          const denom = uDCx * uCy - uDCy * uCx;
          if (Math.abs(denom) < 0.2) continue;
          let cand = null;
          for (let k = 0; k <= 16; k++) {
            const sD = 0.55 + k * 0.05;
            const dx = sD * uDx, dy = sD * uDy;
            const rx = 1 - dx, ry = -dy;
            const t = (rx * uCy - ry * uCx) / denom;
            const s = (rx * uDCy - ry * uDCx) / denom;
            if (t < 0.52 || s < 0.52 || t > 1.65 || s > 1.65) continue;
            const cx = 1 + s * uCx, cy = s * uCy;
            if (cy <= 0.35 || dy <= 0.35) continue;
            const ratio = Math.min(1, sD, t, s) / Math.max(1, sD, t, s);
            if (!cand || ratio > cand.ratio) {
              cand = { ratio, pts: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: cx, y: cy }, { x: dx, y: dy }] };
            }
          }
          if (cand && cand.ratio >= 0.48) { best = cand.pts; break; }
        }

        // 수학 좌표(y 위) → SVG 좌표(y 아래)로 정규화, 바깥쪽 연장선과 글자 여백 확보
        const extRaw = 0.58;
        const extRad = toRad((180 - angB) / 2);
        const rawAllX = [...best.map(p => p.x), 1 + extRaw];
        const rawAllY = best.map(p => -p.y);
        const minX = Math.min(...rawAllX), maxX = Math.max(...rawAllX);
        const minY = Math.min(...rawAllY), maxY = Math.max(...rawAllY);
        const vw = 332, vh = 212, padL = 54, padR = 54, padT = 38, padB = 38;
        const sc = Math.min((vw - padL - padR) / (maxX - minX), (vh - padT - padB) / (maxY - minY));
        const ox = padL + ((vw - padL - padR) - (maxX - minX) * sc) / 2 - minX * sc;
        const oy = padT + ((vh - padT - padB) - (maxY - minY) * sc) / 2 - minY * sc;
        const pts = best.map(p => ({ x: +(p.x * sc + ox).toFixed(1), y: +(-p.y * sc + oy).toFixed(1) }));
        const [A, Bpt, C, D] = pts;
        const extLen = Math.min(vw - 14 - Bpt.x, Math.max(58, +(extRaw * sc).toFixed(1)));
        const Ex = +(Bpt.x + extLen).toFixed(1), Ey = Bpt.y;

        const knownVerts = [
          { idx: 0, ang: angA },
          { idx: 2, ang: angC },
          { idx: 3, ang: angD }
        ];
        let arcs = "", labels = "";
        for (const { idx, ang } of knownVerts) {
          const P = pts[idx];
          const Q = pts[(idx + 1) % 4];
          const S = pts[(idx + 3) % 4];
          const l1 = Math.hypot(Q.x - P.x, Q.y - P.y);
          const l2 = Math.hypot(S.x - P.x, S.y - P.y);
          const u1x = (Q.x - P.x) / l1, u1y = (Q.y - P.y) / l1;
          const u2x = (S.x - P.x) / l2, u2y = (S.y - P.y) / l2;
          let bx = u1x + u2x, by = u1y + u2y;
          const bl = Math.hypot(bx, by) || 1;
          bx /= bl; by /= bl;
          const rA = Math.min(20, Math.max(14, Math.min(l1, l2) * 0.22));
          const a1x = +(P.x + u1x * rA).toFixed(1), a1y = +(P.y + u1y * rA).toFixed(1);
          const a2x = +(P.x + u2x * rA).toFixed(1), a2y = +(P.y + u2y * rA).toFixed(1);
          const sw = (u1x * u2y - u1y * u2x) > 0 ? 1 : 0;
          arcs += `<path d="M ${P.x} ${P.y} L ${a1x} ${a1y} A ${rA} ${rA} 0 0 ${sw} ${a2x} ${a2y} Z" fill="rgba(66,133,244,0.16)"/>` +
            `<path d="M ${a1x} ${a1y} A ${rA} ${rA} 0 0 ${sw} ${a2x} ${a2y}" fill="none" stroke="#4285F4" stroke-width="2"/>`;
          const lx = +(P.x - bx * 24).toFixed(1), ly = +(P.y - by * 22).toFixed(1);
          labels += `<text x="${lx}" y="${ly}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${ang}°</text>`;
        }

        // B 꼭짓점의 바깥쪽 각 ㉠ (BE와 BC 사이)
        const extAng = 180 - angB;
        const rExt = 22;
        const bcL = Math.hypot(C.x - Bpt.x, C.y - Bpt.y);
        const bcUx = (C.x - Bpt.x) / bcL, bcUy = (C.y - Bpt.y) / bcL;
        const e1x = +(Bpt.x + rExt).toFixed(1), e1y = Bpt.y;
        const e2x = +(Bpt.x + bcUx * rExt).toFixed(1), e2y = +(Bpt.y + bcUy * rExt).toFixed(1);
        arcs += `<path d="M ${Bpt.x} ${Bpt.y} L ${e1x} ${e1y} A ${rExt} ${rExt} 0 0 0 ${e2x} ${e2y} Z" fill="rgba(234,67,53,0.18)"/>` +
          `<path d="M ${e1x} ${e1y} A ${rExt} ${rExt} 0 0 0 ${e2x} ${e2y}" fill="none" stroke="#EA4335" stroke-width="2.2"/>`;
        const rLbl = extAng <= 55 ? 43 : extAng <= 75 ? 37 : 35;
        const gx = +(Bpt.x + Math.cos(extRad) * rLbl).toFixed(1);
        const gy = +(Bpt.y - Math.sin(extRad) * rLbl).toFixed(1);
        labels += `<text x="${gx}" y="${gy}" font-size="16.5" font-weight="900" fill="#EA4335" text-anchor="middle" dominant-baseline="central">㉠</text>`;

        const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="사각형의 바깥쪽 각 그림">` +
          `<polygon points="${poly}" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"/>` +
          `<line x1="${Bpt.x}" y1="${Bpt.y}" x2="${Ex}" y2="${Ey}" stroke="#1B2433" stroke-width="2.6" stroke-linecap="round"/>` +
          `${arcs}${labels}</svg>`;
        return num(
          `${svg}㉠은 몇 도일까요?`,
          extAng,
          `사각형의 네 각의 합은 360°이므로 빈 안쪽 각은 360° − (${angA}° + ${angC}° + ${angD}°) = ${angB}°예요. 직선은 180°이므로 ㉠은 180° − ${angB}° = ${extAng}°예요.`
        );
      }

      // 2) 직선을 나눈 각 (SVG, 세 각 중 한 각 30~110° 10° 단위, 나머지 두 각은 같은 크기 ㉠)
      if (kind === 1) {
        const g = R(3, 11) * 10;
        const ans = (180 - g) / 2;
        const slot = R(0, 2);
        const segs = [ans, ans, ans];
        segs[slot] = g;
        const bounds = [0, segs[0], segs[0] + segs[1], 180];
        const vw = 300, vh = 174, cx = 150, cy = 148, rRay = 122;
        const pt = (deg, r) => {
          const rad = deg * Math.PI / 180;
          return [+(cx + r * Math.cos(rad)).toFixed(1), +(cy - r * Math.sin(rad)).toFixed(1)];
        };
        let arcs = "", labels = "";
        for (let i = 0; i < 3; i++) {
          const d0 = bounds[i], d1 = bounds[i + 1], ang = segs[i];
          const isKnown = i === slot;
          const rArc = isKnown ? 34 : 28;
          const [sx, sy] = pt(d0, rArc);
          const [ex, ey] = pt(d1, rArc);
          arcs += `<path d="M ${cx} ${cy} L ${sx} ${sy} A ${rArc} ${rArc} 0 0 0 ${ex} ${ey} Z" fill="${isKnown ? "rgba(66,133,244,0.16)" : "rgba(234,67,53,0.16)"}"/>` +
            `<path d="M ${sx} ${sy} A ${rArc} ${rArc} 0 0 0 ${ex} ${ey}" fill="none" stroke="${isKnown ? "#4285F4" : "#EA4335"}" stroke-width="${isKnown ? 2.1 : 2.2}"/>`;
          const mid = (d0 + d1) / 2;
          const rLbl = ang <= 40 ? 78 : ang <= 55 ? 68 : 60;
          const [lx, ly] = pt(mid, rLbl);
          labels += `<text x="${lx}" y="${ly}" font-size="${isKnown ? 16 : 16.5}" font-weight="900" fill="${isKnown ? "#1B2433" : "#EA4335"}" text-anchor="middle" dominant-baseline="central">${isKnown ? `${g}°` : "㉠"}</text>`;
        }
        const [r1x, r1y] = pt(bounds[1], rRay);
        const [r2x, r2y] = pt(bounds[2], rRay);
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="직선을 세 각으로 나눈 그림">` +
          `${arcs}` +
          `<line x1="${cx - rRay}" y1="${cy}" x2="${cx + rRay}" y2="${cy}" stroke="#1B2433" stroke-width="2.6" stroke-linecap="round"/>` +
          `<line x1="${cx}" y1="${cy}" x2="${r1x}" y2="${r1y}" stroke="#1B2433" stroke-width="2.6" stroke-linecap="round"/>` +
          `<line x1="${cx}" y1="${cy}" x2="${r2x}" y2="${r2y}" stroke="#1B2433" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="${cx}" cy="${cy}" r="3.6" fill="#1B2433"/>${labels}</svg>`;
        return num(
          `${svg}㉠으로 표시한 두 각의 크기는 같아요. ㉠은 몇 도일까요?`,
          ans,
          `직선은 180°이므로 ㉠ 두 각의 합은 180° − ${g}° = ${180 - g}°예요. 두 각의 크기가 같으므로 ㉠은 ${180 - g}° ÷ 2 = ${ans}°예요.`
        );
      }

      // 3) 시계의 각 (글로만, ○시 30분 또는 ○시 정각 — 6시·12시 정각 제외)
      if (kind === 2) {
        if (pick([true, true, false])) {
          const h = R(1, 12);
          const hourDeg = (h % 12) * 30 + 15;
          const diff = Math.abs(hourDeg - 180);
          const ans = diff > 180 ? 360 - diff : diff;
          let detail;
          if (h === 5) detail = `긴바늘은 6, 짧은바늘은 5와 6의 한가운데에 있으므로 작은 쪽의 각은 15°예요.`;
          else if (h === 6) detail = `긴바늘은 6, 짧은바늘은 6에서 15°만큼 더 갔으므로 작은 쪽의 각은 15°예요.`;
          else if (h <= 4) detail = `긴바늘은 6, 짧은바늘은 ${j(h, "과와")} ${h + 1}의 한가운데에 있으므로 30° × ${5 - h} + 15° = ${ans}°예요.`;
          else if (h <= 11) detail = `긴바늘은 6, 짧은바늘은 ${j(h, "과와")} ${h + 1}의 한가운데에 있으므로 30° × ${h - 6} + 15° = ${ans}°예요.`;
          else detail = `긴바늘은 6, 짧은바늘은 12와 1의 한가운데에 있으므로 30° × 5 + 15° = 165°예요.`;
          return num(
            `시계가 ${h}시 30분을 가리킬 때, 긴바늘과 짧은바늘이 이루는 작은 쪽의 각은 몇 도일까요?`,
            ans,
            `숫자 한 칸은 30°, 짧은바늘은 30분에 15° 움직여요. ${detail}`
          );
        }
        const h = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
        const gap = h <= 5 ? h : 12 - h;
        const ans = gap * 30;
        const why = h <= 5
          ? `숫자 한 칸은 30°예요. 12와 ${h} 사이는 ${gap}칸이므로 30° × ${gap} = ${ans}°예요.`
          : `숫자 한 칸은 30°예요. ${j(h, "과와")} 12 사이의 작은 쪽은 ${gap}칸이므로 30° × ${gap} = ${ans}°예요.`;
        return num(
          `시계가 ${h}시 정각을 가리킬 때, 긴바늘과 짧은바늘이 이루는 작은 쪽의 각은 몇 도일까요?`,
          ans,
          why
        );
      }

      // 4) 삼각자 두 개 (choice, 보기 4개)
      if (kind === 3) {
        const CAN = [
          { deg: 75, a: 30, b: 45 },
          { deg: 105, a: 60, b: 45 },
          { deg: 120, a: 30, b: 90 },
          { deg: 135, a: 90, b: 45 },
          { deg: 150, a: 60, b: 90 },
          { deg: 180, a: 90, b: 90 }
        ];
        const CANT = [80, 95, 100, 110, 125, 130, 140, 160, 165];
        const can3 = shuffle([...CAN]).slice(0, 3).sort((x, y) => x.deg - y.deg);
        const bad = pick(CANT);
        const choices = shuffle([...can3.map(x => `${x.deg}°`), `${bad}°`]);
        const sums = can3.map(x => `${x.a}° + ${x.b}° = ${x.deg}°`).join(", ");
        return {
          q: `두 삼각자의 각은 각각 30°, 60°, 90°와 45°, 45°, 90°예요. 서로 다른 두 삼각자의 각을 하나씩 겹치지 않게 이어 붙여서 만들 수 없는 각도는 어느 것일까요?`,
          type: "choice",
          ans: `${bad}°`,
          choices,
          why: `${sums}로 만들 수 있어요. 따라서 만들 수 없는 각도는 ${bad}°예요.`
        };
      }

      // 5) 오각형·육각형의 한 각 (글로만)
      if (pick([true, false])) {
        let a, b, c, d, e;
        do {
          a = R(16, 28) * 5;
          b = R(16, 28) * 5;
          c = R(16, 28) * 5;
          d = R(16, 28) * 5;
          e = 540 - a - b - c - d;
        } while (e < 80 || e > 140);
        const s = a + b + c + d;
        return num(
          `오각형은 삼각형 3개로 나눌 수 있어요. 오각형의 네 각이 ${a}°, ${b}°, ${c}°, ${d}°일 때, 나머지 한 각은 몇 도일까요?`,
          e,
          `오각형의 다섯 각의 합은 180° × 3 = 540°예요. 나머지 한 각은 540° − (${a}° + ${b}° + ${c}° + ${d}°) = 540° − ${s}° = ${e}°예요.`
        );
      }
      let a, b, c, d, e, f;
      do {
        a = R(16, 32) * 5;
        b = R(16, 32) * 5;
        c = R(16, 32) * 5;
        d = R(16, 32) * 5;
        e = R(16, 32) * 5;
        f = 720 - a - b - c - d - e;
      } while (f < 80 || f > 160);
      const s = a + b + c + d + e;
      return num(
        `육각형은 삼각형 4개로 나눌 수 있어요. 육각형의 다섯 각이 ${a}°, ${b}°, ${c}°, ${d}°, ${e}°일 때, 나머지 한 각은 몇 도일까요?`,
        f,
        `육각형의 여섯 각의 합은 180° × 4 = 720°예요. 나머지 한 각은 720° − (${a}° + ${b}° + ${c}° + ${d}° + ${e}°) = 720° − ${s}° = ${f}°예요.`
      );
    },

    /* 4학년 · 여러 가지 삼각형 (어려운 문제) */
    "g4-tri"() {
      const kind = R(0, 4);

      // 1) 이등변삼각형의 바깥쪽 각 (SVG, num)
      if (kind === 0) {
        const extAng = pick([105, 110, 115, 125, 130, 135, 140, 145, 150]);
        const baseAng = 180 - extAng;
        const ans = 180 - baseAng * 2;
        const radB = baseAng * Math.PI / 180;
        const hRaw = 0.5 * Math.tan(radB);
        const vw = 324, vh = 208, padL = 36, padR = 90, padT = 38, padB = 34;
        const sc = Math.min((vw - padL - padR) / 1, (vh - padT - padB) / hRaw);
        const drawW = 1 * sc, drawH = hRaw * sc;
        const ox = padL + ((vw - padL - padR) - drawW) / 2;
        const baseY = +(padT + ((vh - padT - padB) - drawH) / 2 + drawH).toFixed(1);
        const Bpt = { x: +ox.toFixed(1), y: baseY };
        const Cpt = { x: +(ox + drawW).toFixed(1), y: baseY };
        const Apt = { x: +(ox + drawW / 2).toFixed(1), y: +(baseY - drawH).toFixed(1) };
        const Ex = +(Cpt.x + 68).toFixed(1), Ey = baseY;

        // 같은 변 눈금 표시 (ㄱㄴ, ㄱㄷ)
        const tickOn = (P, Q) => {
          const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy);
          const mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2;
          const nx = -dy / len, ny = dx / len;
          return `<line x1="${+(mx - nx * 6).toFixed(1)}" y1="${+(my - ny * 6).toFixed(1)}" x2="${+(mx + nx * 6).toFixed(1)}" y2="${+(my + ny * 6).toFixed(1)}" stroke="#4285F4" stroke-width="2.4" stroke-linecap="round"/>`;
        };

        // 꼭대기 각 ㉠ 호
        const rTop = ans <= 45 ? 24 : 20;
        const lAB = Math.hypot(Bpt.x - Apt.x, Bpt.y - Apt.y);
        const uBx = (Bpt.x - Apt.x) / lAB, uBy = (Bpt.y - Apt.y) / lAB;
        const uCx = (Cpt.x - Apt.x) / lAB, uCy = (Cpt.y - Apt.y) / lAB;
        const t1x = +(Apt.x + uCx * rTop).toFixed(1), t1y = +(Apt.y + uCy * rTop).toFixed(1);
        const t2x = +(Apt.x + uBx * rTop).toFixed(1), t2y = +(Apt.y + uBy * rTop).toFixed(1);
        const topArc = `<path d="M ${Apt.x} ${Apt.y} L ${t1x} ${t1y} A ${rTop} ${rTop} 0 0 1 ${t2x} ${t2y} Z" fill="rgba(234,67,53,0.18)"/>` +
          `<path d="M ${t1x} ${t1y} A ${rTop} ${rTop} 0 0 1 ${t2x} ${t2y}" fill="none" stroke="#EA4335" stroke-width="2.2"/>`;
        const dTop = ans <= 35 ? 60 : ans <= 50 ? 48 : ans <= 80 ? 38 : 33;
        const topLbl = `<text x="${Apt.x}" y="${+(Apt.y + dTop).toFixed(1)}" font-size="16" font-weight="900" fill="#EA4335" text-anchor="middle" dominant-baseline="central">㉠</text>`;

        // 바깥쪽 각 (ㄷ 꼭짓점, ㄷE와 ㄷㄱ 사이)
        const rExt = 22;
        const uCAx = (Apt.x - Cpt.x) / lAB, uCAy = (Apt.y - Cpt.y) / lAB;
        const e1x = +(Cpt.x + rExt).toFixed(1), e1y = Cpt.y;
        const e2x = +(Cpt.x + uCAx * rExt).toFixed(1), e2y = +(Cpt.y + uCAy * rExt).toFixed(1);
        const extArc = `<path d="M ${Cpt.x} ${Cpt.y} L ${e1x} ${e1y} A ${rExt} ${rExt} 0 0 0 ${e2x} ${e2y} Z" fill="rgba(66,133,244,0.16)"/>` +
          `<path d="M ${e1x} ${e1y} A ${rExt} ${rExt} 0 0 0 ${e2x} ${e2y}" fill="none" stroke="#4285F4" stroke-width="2.2"/>`;
        const midExt = (extAng / 2) * Math.PI / 180;
        const elx = +(Cpt.x + Math.cos(midExt) * 44).toFixed(1);
        const ely = +(Cpt.y - Math.sin(midExt) * 44).toFixed(1);
        const extLbl = `<text x="${elx}" y="${ely}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${extAng}°</text>`;

        // 꼭짓점 ㄱ, ㄴ, ㄷ
        const vLbls =
          `<text x="${Apt.x}" y="${+(Apt.y - 16).toFixed(1)}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">ㄱ</text>` +
          `<text x="${+(Bpt.x - 14).toFixed(1)}" y="${+(Bpt.y + 14).toFixed(1)}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">ㄴ</text>` +
          `<text x="${Cpt.x}" y="${+(Cpt.y + 17).toFixed(1)}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">ㄷ</text>`;

        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="이등변삼각형의 바깥쪽 각 그림">` +
          `<polygon points="${Apt.x},${Apt.y} ${Bpt.x},${Bpt.y} ${Cpt.x},${Cpt.y}" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"/>` +
          `<line x1="${Cpt.x}" y1="${Cpt.y}" x2="${Ex}" y2="${Ey}" stroke="#1B2433" stroke-width="2.6" stroke-linecap="round"/>` +
          `${topArc}${extArc}${tickOn(Apt, Bpt)}${tickOn(Apt, Cpt)}${topLbl}${extLbl}${vLbls}</svg>`;
        return num(
          `${svg}변 ㄱㄴ과 변 ㄱㄷ의 길이가 같은 이등변삼각형에서 변 ㄴㄷ을 ㄷ 쪽으로 길게 늘였어요. ㉠은 몇 도일까요?`,
          ans,
          `직선은 180°이므로 안쪽 각 ㄷ은 180° − ${extAng}° = ${baseAng}°예요. 이등변삼각형은 두 밑각이 같으므로 ㉠은 180° − (${baseAng}° + ${baseAng}°) = ${ans}°예요.`
        );
      }

      // 2) 이어 붙인 도형의 둘레 (정삼각형 + 이등변삼각형, SVG, num)
      if (kind === 1) {
        const a = R(5, 13);
        const bMin = Math.max(4, Math.ceil(a * 0.7));
        const bMax = Math.min(20, Math.floor(a * 1.8));
        let b;
        do { b = R(bMin, bMax); } while (b === a);
        const perim = 2 * a + 2 * b;

        const hLeft = a * Math.sqrt(3) / 2;
        const hRight = Math.sqrt(b * b - (a / 2) * (a / 2));
        const raw = [
          { x: -hLeft, y: 0 },
          { x: 0, y: -a / 2 },
          { x: hRight, y: 0 },
          { x: 0, y: a / 2 }
        ];
        const vw = 328, vh = 190, padL = 68, padR = 68, padT = 28, padB = 26;
        const sc = Math.min((vw - padL - padR) / (hLeft + hRight), (vh - padT - padB) / a);
        const ox = padL + ((vw - padL - padR) - (hLeft + hRight) * sc) / 2 + hLeft * sc;
        const oy = padT + (vh - padT - padB) / 2;
        const pts = raw.map(p => ({ x: +(p.x * sc + ox).toFixed(1), y: +(p.y * sc + oy).toFixed(1) }));
        const [L, P, Rpt, Q] = pts;

        const tick = (A, B2, col, dbl) => {
          const dx = B2.x - A.x, dy = B2.y - A.y, len = Math.hypot(dx, dy);
          const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
          const offs = dbl ? [-3.2, 3.2] : [0];
          return offs.map(o => {
            const mx = (A.x + B2.x) / 2 + ux * o, my = (A.y + B2.y) / 2 + uy * o;
            return `<line x1="${+(mx - nx * 5.5).toFixed(1)}" y1="${+(my - ny * 5.5).toFixed(1)}" x2="${+(mx + nx * 5.5).toFixed(1)}" y2="${+(my + ny * 5.5).toFixed(1)}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
          }).join("");
        };

        // 위쪽 두 변에 바깥쪽으로 길이 표시
        const outLbl = (A, B2, txt, col, anchor) => {
          const dx = B2.x - A.x, dy = B2.y - A.y, len = Math.hypot(dx, dy);
          let nx = -dy / len, ny = dx / len;
          if (ny > 0) { nx = -nx; ny = -ny; }
          const mx = (A.x + B2.x) / 2 + nx * 15;
          const my = (A.y + B2.y) / 2 + ny * 15;
          return `<text x="${+mx.toFixed(1)}" y="${+my.toFixed(1)}" font-size="15.5" font-weight="900" fill="${col}" text-anchor="${anchor}" dominant-baseline="central">${txt}</text>`;
        };

        const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="정삼각형과 이등변삼각형을 이어 붙인 사각형 그림">` +
          `<polygon points="${poly}" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"/>` +
          `<line x1="${P.x}" y1="${P.y}" x2="${Q.x}" y2="${Q.y}" stroke="#7B8BA3" stroke-width="1.8" stroke-dasharray="5 4"/>` +
          `${tick(L, P, "#4285F4", false)}${tick(L, Q, "#4285F4", false)}${tick(P, Q, "#4285F4", false)}` +
          `${tick(P, Rpt, "#EA4335", true)}${tick(Q, Rpt, "#EA4335", true)}` +
          `${outLbl(L, P, `${a} cm`, "#1B2433", "end")}` +
          `${outLbl(P, Rpt, "□ cm", "#EA4335", "start")}</svg>`;
        return num(
          `${svg}한 변이 ${a} cm인 정삼각형과 길이가 같은 두 변이 □ cm인 이등변삼각형을 겹치지 않게 이어 붙였어요. 만든 사각형의 둘레가 ${perim} cm일 때, □에 알맞은 수는 얼마일까요?`,
          b,
          `사각형의 둘레에서 정삼각형의 바깥쪽 두 변을 빼면 ${perim} − (${a} + ${a}) = ${2 * b} cm예요. 남은 두 변의 길이가 같으므로 □는 ${2 * b} ÷ 2 = ${j(b, "이에요")}.`
        );
      }

      // 3) 길이 조건 (글, num)
      if (kind === 2) {
        const base = R(4, 15);
        const k = R(2, 9);
        const perim = 3 * base + 2 * k;
        return num(
          `둘레가 ${perim} cm인 이등변삼각형이 있어요. 길이가 같은 두 변은 나머지 한 변보다 각각 ${k} cm 더 길 때, 나머지 한 변의 길이는 몇 cm일까요?`,
          base,
          `둘레에서 더 긴 부분 ${k} + ${k} = ${2 * k} cm를 빼면 ${perim} − ${2 * k} = ${3 * base} cm예요. 이것은 나머지 한 변의 3배이므로 ${3 * base} ÷ 3 = ${base} cm예요.`
        );
      }

      // 4) 두 각만 보고 두 가지 이름 (choice, 보기 4개 고정)
      if (kind === 3) {
        const CHOICES = [
          "예각삼각형이면서 이등변삼각형이에요",
          "직각삼각형이면서 이등변삼각형이에요",
          "둔각삼각형이면서 이등변삼각형이에요",
          "이등변삼각형이 아니에요"
        ];
        const ansIdx = R(0, 3);
        let g1, g2, z, why;
        if (ansIdx === 0) {
          const b = pick([50, 55, 65, 70, 75, 80]);
          const t = 180 - 2 * b;
          [g1, g2] = shuffle([b, t]);
          z = b;
          why = `나머지 한 각은 180° − (${g1}° + ${g2}°) = ${z}°예요. 세 각이 모두 예각이고 두 각이 ${b}°로 같으므로 예각삼각형이면서 이등변삼각형이에요.`;
        } else if (ansIdx === 1) {
          [g1, g2] = shuffle([90, 45]);
          z = 45;
          why = `나머지 한 각은 180° − (${g1}° + ${g2}°) = 45°예요. 한 각이 직각(90°)이고 두 각이 45°로 같으므로 직각삼각형이면서 이등변삼각형이에요.`;
        } else if (ansIdx === 2) {
          const b = pick([20, 25, 30, 35, 40]);
          const t = 180 - 2 * b;
          [g1, g2] = shuffle([t, b]);
          z = b;
          why = `나머지 한 각은 180° − (${g1}° + ${g2}°) = ${z}°예요. 한 각이 둔각(${t}°)이고 두 각이 ${b}°로 같으므로 둔각삼각형이면서 이등변삼각형이에요.`;
        } else {
          const scalenePool = [
            [90, 35, 55], [90, 30, 60], [90, 40, 50], [90, 25, 65],
            [110, 30, 40], [105, 35, 40], [115, 25, 40], [120, 25, 35],
            [70, 50, 60], [75, 45, 60], [80, 45, 55], [85, 40, 55]
          ];
          const [x, y, w] = shuffle([...pick(scalenePool)]);
          g1 = x; g2 = y; z = w;
          why = `나머지 한 각은 180° − (${g1}° + ${g2}°) = ${z}°예요. 세 각(${g1}°, ${g2}°, ${z}°)의 크기가 모두 다르므로 이등변삼각형이 아니에요.`;
        }
        return {
          q: `삼각형의 두 각의 크기가 ${g1}°, ${g2}°예요. 이 삼각형에 대한 설명으로 알맞은 것은 어느 것일까요?`,
          type: "choice",
          ans: CHOICES[ansIdx],
          choices: CHOICES,
          why
        };
      }

      // 5) 철사 문제 (글, num)
      const a = R(6, 18);
      const bMin = Math.floor(0.75 * a) + 1;
      const bMax = Math.ceil(1.5 * a) - 1;
      let b;
      do { b = R(bMin, bMax); } while (b === a);
      const ans = 3 * a - 2 * b;
      return num(
        `한 변이 ${a} cm인 정삼각형을 만든 철사를 펴서 겹치거나 남는 부분 없이 이등변삼각형을 만들었어요. 길이가 같은 두 변이 각각 ${b} cm일 때, 나머지 한 변은 몇 cm일까요?`,
        ans,
        `철사의 전체 길이는 ${a} × 3 = ${3 * a} cm예요. 길이가 같은 두 변의 합 ${b} + ${b} = ${2 * b} cm를 빼면 나머지 한 변은 ${3 * a} − ${2 * b} = ${ans} cm예요.`
      );
    },

    /* 4학년 · 수직과 평행 (어려운 문제) */
    "g4-para"() {
      const kind = R(0, 4);

      // 1) 수직과 각 (SVG, num)
      if (kind === 0) {
        const a = R(4, 14) * 5; // 20~70°, 5° 단위
        const ans = 90 + a;
        const rad = a * Math.PI / 180;
        const vw = 320, vh = 212, cx = 152, cy = 108;
        const hLen = 128, vLen = 90, dLen = 106;
        const pt = (deg, r) => {
          const rd = deg * Math.PI / 180;
          return [+(cx + r * Math.cos(rd)).toFixed(1), +(cy - r * Math.sin(rd)).toFixed(1)];
        };
        const [d1x, d1y] = pt(a, dLen);
        const [d2x, d2y] = pt(180 + a, dLen);

        // ㉠ 호 (다의 오른쪽 위 → 시계방향 → 나의 아래쪽, 반지름 26)
        const rG = 26;
        const [gsx, gsy] = pt(a, rG);
        const [gex, gey] = pt(-90, rG);
        const gArc = `<path d="M ${cx} ${cy} L ${gsx} ${gsy} A ${rG} ${rG} 0 0 1 ${gex} ${gey} Z" fill="rgba(234,67,53,0.16)"/>` +
          `<path d="M ${gsx} ${gsy} A ${rG} ${rG} 0 0 1 ${gex} ${gey}" fill="none" stroke="#EA4335" stroke-width="2.5"/>`;

        // 주어진 각 a° 호 (가의 오른쪽 → 반시계방향 → 다의 오른쪽 위, 반지름 44)
        const rA = 44;
        const [asx, asy] = pt(0, rA);
        const [aex, aey] = pt(a, rA);
        const aArc = `<path d="M ${cx} ${cy} L ${asx} ${asy} A ${rA} ${rA} 0 0 0 ${aex} ${aey} Z" fill="rgba(66,133,244,0.14)"/>` +
          `<path d="M ${asx} ${asy} A ${rA} ${rA} 0 0 0 ${aex} ${aey}" fill="none" stroke="#4285F4" stroke-width="2.2"/>`;

        // 직각 표시 (가 오른쪽과 나 아래쪽 사이, 13px)
        const sq = 13;
        const rightMark = `<path d="M ${cx + sq} ${cy} L ${cx + sq} ${cy + sq} L ${cx} ${cy + sq}" fill="none" stroke="#1B2433" stroke-width="1.8"/>`;

        // 각도 글자 (a°와 ㉠)
        const rLblA = a <= 25 ? 88 : a <= 35 ? 76 : 66;
        const [alx, aly] = pt(a / 2, rLblA);
        const [glx, gly] = pt(-45, 45);

        // 직선 이름 가, 나, 다
        const dnx = Math.sin(rad), dny = Math.cos(rad);
        const [dlBaseX, dlBaseY] = pt(180 + a, dLen - 16);
        const dlx = +(dlBaseX - dnx * 16).toFixed(1);
        const dly = +(dlBaseY - dny * 16).toFixed(1);

        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="서로 수직인 두 직선과 한 직선이 만나는 그림">` +
          `${gArc}${aArc}${rightMark}` +
          `<line x1="${cx - hLen}" y1="${cy}" x2="${cx + hLen}" y2="${cy}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${cx}" y1="${cy - vLen}" x2="${cx}" y2="${cy + vLen}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${d2x}" y1="${d2y}" x2="${d1x}" y2="${d1y}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<text x="${cx - hLen + 8}" y="${cy - 14}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">가</text>` +
          `<text x="${cx + 15}" y="${cy - vLen + 8}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">나</text>` +
          `<text x="${dlx}" y="${dly}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">다</text>` +
          `<text x="${alx}" y="${aly}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${a}°</text>` +
          `<text x="${glx}" y="${gly}" font-size="16.5" font-weight="900" fill="#EA4335" text-anchor="middle" dominant-baseline="central">㉠</text></svg>`;
        return num(
          `${svg}직선 가와 직선 나가 서로 수직이고, 직선 다가 두 직선이 만나는 점을 지나요. ㉠은 몇 도일까요?`,
          ans,
          `직선 가와 직선 나가 서로 수직이므로 이루는 각은 90°예요. ㉠은 ${a}°와 직각(90°)을 합한 각이므로 ${a}° + 90° = ${ans}°예요.`
        );
      }

      // 2) 평행선 세 개 (SVG, num)
      if (kind === 1) {
        const ans = R(3, 12);
        const k = R(2, Math.min(8, ans + 2));
        const d2 = ans + k;
        const T = ans + d2;
        const vw = 324, vh = 196;
        const yGa = 28, yDa = 168;
        const yNa = +(yGa + (yDa - yGa) * (ans / T)).toFixed(1);
        const x1 = 40, x2 = 244;
        const xT = 236, xQ = 114;

        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="서로 평행한 세 직선 그림">` +
          `<line x1="${x1}" y1="${yGa}" x2="${x2}" y2="${yGa}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${x1}" y1="${yNa}" x2="${x2}" y2="${yNa}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${x1}" y1="${yDa}" x2="${x2}" y2="${yDa}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${xT}" y1="${yGa}" x2="${xT}" y2="${yDa}" stroke="#4285F4" stroke-width="2.2"/>` +
          `<path d="M ${xT - 9} ${yGa} L ${xT - 9} ${yGa + 9} L ${xT} ${yGa + 9}" fill="none" stroke="#4285F4" stroke-width="1.8"/>` +
          `<path d="M ${xT - 9} ${yDa} L ${xT - 9} ${yDa - 9} L ${xT} ${yDa - 9}" fill="none" stroke="#4285F4" stroke-width="1.8"/>` +
          `<line x1="${xQ}" y1="${yGa}" x2="${xQ}" y2="${yNa}" stroke="#EA4335" stroke-width="2.2" stroke-dasharray="4 3"/>` +
          `<path d="M ${xQ - 9} ${yNa} L ${xQ - 9} ${yNa - 9} L ${xQ} ${yNa - 9}" fill="none" stroke="#EA4335" stroke-width="1.8"/>` +
          `<text x="20" y="${yGa}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">가</text>` +
          `<text x="20" y="${yNa}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">나</text>` +
          `<text x="20" y="${yDa}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">다</text>` +
          `<text x="${xQ + 10}" y="${+((yGa + yNa) / 2).toFixed(1)}" font-size="15.5" font-weight="900" fill="#EA4335" text-anchor="start" dominant-baseline="central">□ cm</text>` +
          `<text x="${x2 + 10}" y="${+((yGa + yDa) / 2).toFixed(1)}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="start" dominant-baseline="central">${T} cm</text></svg>`;
        return num(
          `${svg}직선 가, 나, 다가 차례로 서로 평행해요. 직선 나와 다 사이의 거리가 직선 가와 나 사이의 거리보다 ${k} cm 더 길 때, 직선 가와 나 사이의 거리는 몇 cm일까요?`,
          ans,
          `가와 다 사이의 거리 ${T} cm에서 더 긴 부분 ${k} cm를 빼면 ${T} − ${k} = ${2 * ans} cm예요. 이것은 가와 나 사이의 거리의 2배이므로 ${2 * ans} ÷ 2 = ${ans} cm예요.`
        );
      }

      // 3) 계단 모양 (SVG, num: 맨 위·맨 아래 빨간 평행 변 사이의 거리)
      if (kind === 2) {
        const steps = pick([2, 3]);
        const ws = Array.from({ length: steps }, (_, i) => (steps === 2 ? R(5, 9) : i === 0 ? R(6, 8) : R(5, 7)));
        const hs = Array.from({ length: steps }, () => (steps === 2 ? R(3, 7) : R(3, 5)));
        const ans = hs.reduce((s, x) => s + x, 0);
        const totalW = ws.reduce((s, x) => s + x, 0);

        const vw = 332, vh = 228, padL = 18, padR = 18, padT = 32, padB = 18;
        const sc = Math.min((vw - padL - padR) / totalW, (vh - padT - padB) / ans);
        const ox = padL + ((vw - padL - padR) - totalW * sc) / 2;
        const oy = padT + ((vh - padT - padB) - ans * sc) / 2;

        // 계단 꼭짓점
        const verts = [{ x: +ox.toFixed(1), y: +oy.toFixed(1) }];
        let curX = ox, curY = oy;
        const treads = [], risers = [];
        for (let i = 0; i < steps; i++) {
          const nx = curX + ws[i] * sc;
          treads.push({ x1: +curX.toFixed(1), x2: +nx.toFixed(1), y: +curY.toFixed(1), val: ws[i] });
          curX = nx;
          verts.push({ x: +curX.toFixed(1), y: +curY.toFixed(1) });
          const ny = curY + hs[i] * sc;
          risers.push({ x: +curX.toFixed(1), y1: +curY.toFixed(1), y2: +ny.toFixed(1), val: hs[i] });
          curY = ny;
          verts.push({ x: +curX.toFixed(1), y: +curY.toFixed(1) });
        }
        const botY = +curY.toFixed(1);
        const leftX = +ox.toFixed(1);
        verts.push({ x: leftX, y: botY });

        let lbls = "";
        treads.forEach(t => {
          const mx = +((t.x1 + t.x2) / 2).toFixed(1);
          lbls += `<text x="${mx}" y="${+(t.y - 13).toFixed(1)}" font-size="15" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${t.val} cm</text>`;
        });
        risers.forEach(r => {
          const my = +((r.y1 + r.y2) / 2).toFixed(1);
          lbls += `<text x="${+(r.x - 8).toFixed(1)}" y="${my}" font-size="15" font-weight="900" fill="#1B2433" text-anchor="end" dominant-baseline="central">${r.val} cm</text>`;
        });

        const poly = verts.map(p => `${p.x},${p.y}`).join(" ");
        const topSeg = treads[0];
        const sq = 9;
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="계단 모양 도형 그림">` +
          `<polygon points="${poly}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.5" stroke-linejoin="round"/>` +
          `<path d="M ${leftX} ${+oy.toFixed(1) + sq} L ${leftX + sq} ${+oy.toFixed(1) + sq} L ${leftX + sq} ${+oy.toFixed(1)}" fill="none" stroke="#1B2433" stroke-width="1.6"/>` +
          `<path d="M ${leftX} ${botY - sq} L ${leftX + sq} ${botY - sq} L ${leftX + sq} ${botY}" fill="none" stroke="#1B2433" stroke-width="1.6"/>` +
          `<line x1="${topSeg.x1}" y1="${topSeg.y}" x2="${topSeg.x2}" y2="${topSeg.y}" stroke="#EA4335" stroke-width="3.8" stroke-linecap="round"/>` +
          `<line x1="${leftX}" y1="${botY}" x2="${+curX.toFixed(1)}" y2="${botY}" stroke="#EA4335" stroke-width="3.8" stroke-linecap="round"/>` +
          `${lbls}</svg>`;
        return num(
          `${svg}이웃한 변이 모두 수직으로 만나는 계단 모양 도형이에요. 빨간색으로 칠한 평행한 두 변 사이의 거리는 몇 cm일까요?`,
          ans,
          `빨간색 두 평행선 사이의 거리는 계단의 세로 변의 길이를 모두 더한 것과 같아요. ${hs.join(" + ")} = ${ans} cm예요.`
        );
      }

      // 4) 평행선 사이의 사각형 (SVG, num)
      if (kind === 3) {
        const c = pick([50, 55, 60, 65, 70, 75, 80, 85, 95, 100, 105, 110, 115, 120, 125, 130]);
        const ans = 180 - c;
        const vw = 324, vh = 200;
        const yTop = 38, yBot = 162, H = yBot - yTop;
        const xL = 78, xMid = 200;
        const dx = -H / Math.tan(c * Math.PI / 180);
        const xB = +(xMid - dx / 2).toFixed(1);
        const xT = +(xMid + dx / 2).toFixed(1);

        // 아래쪽 안쪽 각 c° (B에서 왼쪽과 BT 사이)
        const rArc = 22;
        const lenBT = Math.hypot(xT - xB, yTop - yBot);
        const uBTx = (xT - xB) / lenBT, uBTy = (yTop - yBot) / lenBT;
        const b1x = +(xB - rArc).toFixed(1), b1y = yBot;
        const b2x = +(xB + uBTx * rArc).toFixed(1), b2y = +(yBot + uBTy * rArc).toFixed(1);
        const arcB = `<path d="M ${xB} ${yBot} L ${b1x} ${b1y} A ${rArc} ${rArc} 0 0 1 ${b2x} ${b2y} Z" fill="rgba(66,133,244,0.16)"/>` +
          `<path d="M ${b1x} ${b1y} A ${rArc} ${rArc} 0 0 1 ${b2x} ${b2y}" fill="none" stroke="#4285F4" stroke-width="2.2"/>`;
        const radB = (180 - c / 2) * Math.PI / 180;
        const rLblB = c <= 60 ? 50 : c <= 75 ? 44 : 38;
        const blx = +(xB + Math.cos(radB) * rLblB).toFixed(1);
        const bly = +(yBot - Math.sin(radB) * rLblB).toFixed(1);

        // 위쪽 안쪽 각 ㉠ (T에서 왼쪽과 TB 사이)
        const uTBx = -uBTx, uTBy = -uBTy;
        const t1x = +(xT - rArc).toFixed(1), t1y = yTop;
        const t2x = +(xT + uTBx * rArc).toFixed(1), t2y = +(yTop + uTBy * rArc).toFixed(1);
        const arcT = `<path d="M ${xT} ${yTop} L ${t1x} ${t1y} A ${rArc} ${rArc} 0 0 0 ${t2x} ${t2y} Z" fill="rgba(234,67,53,0.18)"/>` +
          `<path d="M ${t1x} ${t1y} A ${rArc} ${rArc} 0 0 0 ${t2x} ${t2y}" fill="none" stroke="#EA4335" stroke-width="2.2"/>`;
        const radT = (180 + ans / 2) * Math.PI / 180;
        const rLblT = ans <= 60 ? 48 : ans <= 75 ? 42 : 36;
        const tlx = +(xT + Math.cos(radT) * rLblT).toFixed(1);
        const tly = +(yTop - Math.sin(radT) * rLblT).toFixed(1);

        const sq = 12;
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="평행선 사이에 만든 사각형 그림">` +
          `<polygon points="${xL},${yTop} ${xT},${yTop} ${xB},${yBot} ${xL},${yBot}" fill="#EEF4FF"/>` +
          `${arcB}${arcT}` +
          `<path d="M ${xL + sq} ${yTop} L ${xL + sq} ${yTop + sq} L ${xL} ${yTop + sq}" fill="none" stroke="#1B2433" stroke-width="1.8"/>` +
          `<path d="M ${xL + sq} ${yBot} L ${xL + sq} ${yBot - sq} L ${xL} ${yBot - sq}" fill="none" stroke="#1B2433" stroke-width="1.8"/>` +
          `<line x1="38" y1="${yTop}" x2="296" y2="${yTop}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="38" y1="${yBot}" x2="296" y2="${yBot}" stroke="#1B2433" stroke-width="2.5" stroke-linecap="round"/>` +
          `<line x1="${xL}" y1="${yTop}" x2="${xL}" y2="${yBot}" stroke="#1B2433" stroke-width="2.5"/>` +
          `<line x1="${xT}" y1="${yTop}" x2="${xB}" y2="${yBot}" stroke="#1B2433" stroke-width="2.5"/>` +
          `<text x="20" y="${yTop}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">가</text>` +
          `<text x="20" y="${yBot}" font-size="15.5" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">나</text>` +
          `<text x="${blx}" y="${bly}" font-size="15.5" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${c}°</text>` +
          `<text x="${tlx}" y="${tly}" font-size="16.5" font-weight="900" fill="#EA4335" text-anchor="middle" dominant-baseline="central">㉠</text></svg>`;
        return num(
          `${svg}서로 평행한 직선 가와 직선 나 사이에 선분 두 개를 그어 사각형을 만들었어요. ㉠은 몇 도일까요?`,
          ans,
          `사각형의 네 각의 합은 360°예요. 직각이 2개 있으므로 ㉠은 360° − (90° + 90° + ${c}°) = ${ans}°예요.`
        );
      }

      // 5) 쌍의 수 (SVG, num: 평행한 쌍 또는 수직인 쌍)
      const n = pick([3, 4]);
      const m = pick([2, 3, 4]);
      const vw = 300, vh = 196;
      const ys = Array.from({ length: n }, (_, i) => +(34 + (128 * i) / (n - 1)).toFixed(1));
      const xs = Array.from({ length: m }, (_, i) => +(76 + (148 * i) / (m - 1)).toFixed(1));
      let lines = "", marks = "";
      ys.forEach(y => {
        lines += `<line x1="26" y1="${y}" x2="274" y2="${y}" stroke="#1B2433" stroke-width="2.4" stroke-linecap="round"/>`;
      });
      xs.forEach(x => {
        lines += `<line x1="${x}" y1="12" x2="${x}" y2="184" stroke="#1B2433" stroke-width="2.4" stroke-linecap="round"/>`;
      });
      const sq = 8;
      xs.forEach(x => {
        marks += `<path d="M ${x + sq} ${ys[0]} L ${x + sq} ${ys[0] + sq} L ${x} ${ys[0] + sq}" fill="none" stroke="#4285F4" stroke-width="1.6"/>`;
      });
      ys.slice(1).forEach(y => {
        marks += `<path d="M ${xs[0] + sq} ${y} L ${xs[0] + sq} ${y + sq} L ${xs[0]} ${y + sq}" fill="none" stroke="#4285F4" stroke-width="1.6"/>`;
      });
      const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="가로 직선과 세로 직선이 수직으로 만나는 그림">${marks}${lines}</svg>`;

      if (pick([true, false])) {
        const hPairs = n * (n - 1) / 2;
        const vPairs = m * (m - 1) / 2;
        const ans = hPairs + vPairs;
        const countSum = k => Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(" + ");
        const hTxt = `${countSum(n)} = ${hPairs}쌍`;
        const vTxt = m === 2 ? `1쌍` : `${countSum(m)} = ${vPairs}쌍`;
        return num(
          `${svg}서로 평행한 가로 직선 ${n}개와 이에 수직인 세로 직선 ${m}개를 그렸어요. 서로 평행한 직선은 모두 몇 쌍일까요?`,
          ans,
          `가로 직선 ${n}개에서 서로 평행한 쌍은 ${hTxt}, 세로 직선 ${m}개에서 서로 평행한 쌍은 ${vTxt}이에요. 모두 더하면 ${hPairs} + ${vPairs} = ${ans}쌍이에요.`
        );
      }
      const ans = n * m;
      return num(
        `${svg}서로 평행한 가로 직선 ${n}개와 이에 수직인 세로 직선 ${m}개를 그렸어요. 서로 수직인 직선은 모두 몇 쌍일까요?`,
        ans,
        `가로 직선 1개마다 세로 직선 ${m}개와 수직으로 만나요. 가로 직선이 ${n}개이므로 서로 수직인 직선은 ${n} × ${m} = ${ans}쌍이에요.`
      );
    },

    /* 4학년 · 평면도형의 이동 (어려운 문제) */
    "g4-move"() {
      // 3x3 모눈 위 비대칭(8가지 뒤집기·돌리기 결과가 모두 다른) 도형 6가지 + 노란 점
      const shapes = [
        { cells: [[0, 0], [0, 1], [0, 2], [1, 2]], dot: [1, 2] },               // L자
        { cells: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], dot: [2, 0] },       // F자
        { cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], dot: [1, 0] },       // 깃발(P자)
        { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [2, 1]], dot: [2, 1] }, // 갈고리
        { cells: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [2, 2]], dot: [0, 0] }, // 의자(h자)
        { cells: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [2, 2]], dot: [0, 0] }  // 꺾쇠(T+발)
      ];
      const OPS = ["id", "cw90", "cw180", "cw270", "flipH", "flipV", "flipD1", "flipD2"];
      const M = 2;
      const tfPt = ([c, r], op) => {
        if (op === "cw90") return [M - r, c];
        if (op === "cw180") return [M - c, M - r];
        if (op === "cw270") return [r, M - c];
        if (op === "flipH") return [M - c, r];
        if (op === "flipV") return [c, M - r];
        if (op === "flipD1") return [r, c];
        if (op === "flipD2") return [M - r, M - c];
        return [c, r];
      };
      const applyOp = (sh, op) => ({
        cells: sh.cells.map(p => tfPt(p, op)),
        dot: tfPt(sh.dot, op)
      });
      const shapeKey = sh => {
        const cs = sh.cells.map(([c, r]) => `${c},${r}`).sort().join(";");
        return `${cs}|${sh.dot[0]},${sh.dot[1]}`;
      };
      const drawGrid = (sh, gx, gy, cs) => {
        let s = `<rect x="${gx}" y="${gy}" width="${cs * 3}" height="${cs * 3}" fill="#fff" stroke="#9AA6B8" stroke-width="1.2"/>`;
        for (let k = 1; k < 3; k++) {
          s += `<line x1="${gx + k * cs}" y1="${gy}" x2="${gx + k * cs}" y2="${gy + cs * 3}" stroke="#D5DCE6" stroke-width="1"/>`;
          s += `<line x1="${gx}" y1="${gy + k * cs}" x2="${gx + cs * 3}" y2="${gy + k * cs}" stroke="#D5DCE6" stroke-width="1"/>`;
        }
        sh.cells.forEach(([c, r]) => {
          s += `<rect x="${gx + c * cs + 1}" y="${gy + r * cs + 1}" width="${cs - 2}" height="${cs - 2}" rx="2.5" fill="#4285F4" stroke="#1A56C4" stroke-width="1.1"/>`;
        });
        const [dc, dr] = sh.dot;
        s += `<circle cx="${gx + dc * cs + cs / 2}" cy="${gy + dr * cs + cs / 2}" r="${+(cs * 0.25).toFixed(1)}" fill="#FBBC04" stroke="#1B2433" stroke-width="1.2"/>`;
        return s;
      };
      const choiceBoardSVG = (topTitle, topSh, ordered, aria) => {
        const labels = ["가", "나", "다", "라"];
        const cards = [[5, 124], [153, 124], [5, 208], [153, 208]];
        let inner =
          `<text x="148" y="16" font-size="15.5" font-weight="900" fill="#4A566B" text-anchor="middle" dominant-baseline="central">${topTitle}</text>` +
          `<rect x="104" y="30" width="88" height="72" rx="10" fill="#EEF4FF" stroke="#4285F4" stroke-width="1.8"/>` +
          drawGrid(topSh, 121, 39, 18) +
          `<polygon points="148,118 141,108 155,108" fill="#5A677D"/>`;
        let ans = "";
        ordered.forEach((o, i) => {
          const [bx, by] = cards[i];
          if (o.ok) ans = labels[i];
          inner += `<rect x="${bx}" y="${by}" width="138" height="78" rx="10" fill="#F8FAFD" stroke="#D5DCE6" stroke-width="1.4"/>` +
            `<text x="${bx + 22}" y="${by + 39}" font-size="16" font-weight="900" fill="#1a56c4" text-anchor="middle" dominant-baseline="central">${labels[i]}</text>` +
            drawGrid(o.sh, bx + 54, by + 12, 18);
        });
        const svg = `<svg viewBox="0 0 296 292" width="296" height="292" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="${aria}">${inner}</svg>`;
        return { svg, ans, labels };
      };
      const buildOpts = (base, correctSh, mustWrongs = []) => {
        const used = new Set([shapeKey(correctSh)]);
        const opts = [{ ok: true, sh: correctSh }];
        for (const w of mustWrongs) {
          if (opts.length >= 4) break;
          const k = shapeKey(w);
          if (!used.has(k)) { used.add(k); opts.push({ ok: false, sh: w }); }
        }
        for (const op of shuffle([...OPS])) {
          if (opts.length >= 4) break;
          const cand = applyOp(base, op);
          const k = shapeKey(cand);
          if (!used.has(k)) { used.add(k); opts.push({ ok: false, sh: cand }); }
        }
        return shuffle(opts);
      };

      const kind = R(0, 4);

      // 1) 처음 도형 찾기 (거꾸로 생각하기, choice)
      if (kind === 0) {
        const moves = [
          { op: "cw90", inv: "cw270", ask: "시계 방향으로 90° 돌렸더니", rev: "거꾸로 시계 반대 방향으로 90° 돌리면" },
          { op: "cw270", inv: "cw90", ask: "시계 반대 방향으로 90° 돌렸더니", rev: "거꾸로 시계 방향으로 90° 돌리면" },
          { op: "cw180", inv: "cw180", ask: "시계 방향으로 180° 돌렸더니", rev: "거꾸로 다시 180° 돌리면" },
          { op: "flipH", inv: "flipH", ask: "오른쪽으로 뒤집었더니", rev: "거꾸로 왼쪽으로 뒤집으면" },
          { op: "flipV", inv: "flipV", ask: "위쪽으로 뒤집었더니", rev: "거꾸로 아래쪽으로 뒤집으면" }
        ];
        const mv = pick(moves);
        const shown = applyOp(pick(shapes), pick(OPS));
        const orig = applyOp(shown, mv.inv);
        const mistake = applyOp(shown, mv.op);
        const ordered = buildOpts(shown, orig, [mistake, shown]);
        const { svg, ans, labels } = choiceBoardSVG("움직인 뒤의 도형", shown, ordered, "움직인 뒤의 도형과 처음 도형 보기 가, 나, 다, 라");
        return {
          q: `${svg}어떤 도형을 ${mv.ask} 이 모양이 되었어요. 처음 도형은 어느 것일까요?`,
          type: "choice",
          ans,
          choices: labels,
          why: `움직인 뒤의 도형을 ${mv.rev} 처음 도형이 돼요. 따라서 알맞은 것은 ${j(ans, "이에요")}.`
        };
      }

      // 2) 여러 번 돌리기 (n = 5~11, 8 제외, choice)
      if (kind === 1) {
        const n = pick([5, 6, 7, 9, 10, 11]);
        const rem = n % 4;
        const full = Math.floor(n / 4);
        const rotOps = ["id", "cw90", "cw180", "cw270"];
        const base = applyOp(pick(shapes), pick(OPS));
        const correctSh = applyOp(base, rotOps[rem]);
        const wrongRots = rotOps.filter((_, idx) => idx !== rem).map(op => applyOp(base, op));
        const ordered = buildOpts(base, correctSh, wrongRots);
        const { svg, ans, labels } = choiceBoardSVG("처음 도형", base, ordered, "처음 도형과 여러 번 돌린 보기 가, 나, 다, 라");
        return {
          q: `${svg}이 도형을 시계 방향으로 90°씩 ${n}번 돌린 모양은 어느 것일까요?`,
          type: "choice",
          ans,
          choices: labels,
          why: `시계 방향으로 90°씩 4번 돌리면 처음 도형과 같아요. ${n}번은 4번씩 ${full}바퀴 돌고 ${rem}번 더 돌린 것이므로 시계 방향으로 ${rem * 90}° 돌린 ${j(ans, "이에요")}.`
        };
      }

      // 3) 이어서 움직이기 (뒤집기 1번 + 90° 돌리기 1번, 순서 바꾼 오답 포함, choice)
      if (kind === 2) {
        const flips = [
          { op: "flipH", first: "오른쪽으로 뒤집은", second: "오른쪽으로 뒤집은", step2: "오른쪽으로 뒤집으면" },
          { op: "flipV", first: "위쪽으로 뒤집은", second: "위쪽으로 뒤집은", step2: "위쪽으로 뒤집으면" }
        ];
        const rots = [
          { op: "cw90", first: "시계 방향으로 90° 돌린", second: "시계 방향으로 90° 돌린", step2: "시계 방향으로 90° 돌리면" },
          { op: "cw270", first: "시계 반대 방향으로 90° 돌린", second: "시계 반대 방향으로 90° 돌린", step2: "시계 반대 방향으로 90° 돌리면" }
        ];
        const fl = pick(flips);
        const rt = pick(rots);
        const flipFirst = pick([true, false]);
        const m1 = flipFirst ? fl : rt;
        const m2 = flipFirst ? rt : fl;
        const base = applyOp(pick(shapes), pick(OPS));
        const mid = applyOp(base, m1.op);
        const correctSh = applyOp(mid, m2.op);
        const swappedSh = applyOp(applyOp(base, m2.op), m1.op);
        const ordered = buildOpts(base, correctSh, [swappedSh, mid, applyOp(base, m2.op)]);
        const { svg, ans, labels } = choiceBoardSVG("처음 도형", base, ordered, "처음 도형과 이어서 움직인 보기 가, 나, 다, 라");
        return {
          q: `${svg}이 도형을 ${m1.first} 다음 ${m2.second} 모양은 어느 것일까요?`,
          type: "choice",
          ans,
          choices: labels,
          why: `먼저 ${m1.first} 다음, 그 모양을 ${m2.step2} ${j(ans, "이에요")}. 움직이는 순서를 바꾸면 다른 모양이 돼요.`
        };
      }

      // 4) 수 카드 돌리기 (7-세그먼트 세 자리 수 카드, 180° 돌린 수와의 차, num)
      if (kind === 3) {
        const NONZERO = [1, 2, 5, 6, 8, 9];
        const ALL = [0, 1, 2, 5, 6, 8, 9];
        const FLIP = { 0: 0, 1: 1, 2: 2, 5: 5, 6: 9, 8: 8, 9: 6 };
        let d1, d2, d3, orig, rot;
        do {
          d1 = pick(NONZERO);
          d2 = pick(ALL);
          d3 = pick(NONZERO);
          orig = d1 * 100 + d2 * 10 + d3;
          rot = FLIP[d3] * 100 + FLIP[d2] * 10 + FLIP[d1];
        } while (orig === rot);
        const big = Math.max(orig, rot), small = Math.min(orig, rot);
        const ans = big - small;

        // 7-세그먼트 숫자 그리기 (6은 위 가로선 포함, 9는 아래 가로선 포함, 1은 가운데 세로선)
        const SEGS = {
          0: "abcdef", 2: "abged", 5: "afgcd", 6: "afgcde", 8: "abcdefg", 9: "abcdfg"
        };
        const drawDigit = (dig, x, y, w, h) => {
          const g = 5, my = y + h / 2;
          const stroke = 'stroke="#1B2433" stroke-width="6.4" stroke-linecap="round"';
          if (dig === 1) {
            const cx = x + w / 2;
            return `<line x1="${cx}" y1="${y + g}" x2="${cx}" y2="${my - g}" ${stroke}/>` +
              `<line x1="${cx}" y1="${my + g}" x2="${cx}" y2="${y + h - g}" ${stroke}/>`;
          }
          const map = {
            a: [x + g, y, x + w - g, y],
            b: [x + w, y + g, x + w, my - g],
            c: [x + w, my + g, x + w, y + h - g],
            d: [x + g, y + h, x + w - g, y + h],
            e: [x, my + g, x, y + h - g],
            f: [x, y + g, x, my - g],
            g: [x + g, my, x + w - g, my]
          };
          return [...SEGS[dig]].map(k => {
            const [x1, y1, x2, y2] = map[k];
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${stroke}/>`;
          }).join("");
        };
        const digitsSVG =
          drawDigit(d1, 46, 32, 38, 62) +
          drawDigit(d2, 105, 32, 38, 62) +
          drawDigit(d3, 164, 32, 38, 62);
        const svg = `<svg viewBox="0 0 248 126" width="248" height="126" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="세 자리 수 카드 그림">` +
          `<rect x="16" y="12" width="216" height="102" rx="16" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.6"/>` +
          `<rect x="24" y="20" width="200" height="86" rx="10" fill="#fff" stroke="#D5DCE6" stroke-width="1.4"/>` +
          `${digitsSVG}</svg>`;
        const has69 = /[69]/.test(String(orig));
        const why = has69
          ? `카드를 180° 돌리면 자리 순서가 거꾸로 되고 6은 9, 9는 6이 되어 ${j(rot, "이가")} 돼요. 두 수의 차는 ${big} − ${small} = ${j(ans, "이에요")}.`
          : `카드를 180° 돌리면 숫자는 그대로이고 자리 순서만 거꾸로 되어 ${j(rot, "이가")} 돼요. 두 수의 차는 ${big} − ${small} = ${j(ans, "이에요")}.`;
        return num(
          `${svg}이 수 카드를 시계 방향으로 180° 돌렸을 때 만들어지는 세 자리 수와 처음 수의 차는 얼마일까요?`,
          ans,
          why
        );
      }

      // 5) 움직인 방법 찾기 (처음 → 움직인 도형 나란히 SVG, choice 보기 4개)
      const ALL_MOVES = [
        { op: "flipH", label: "오른쪽으로 뒤집기", why: "도형의 왼쪽과 오른쪽이 바뀌었으므로 오른쪽으로 뒤집기예요." },
        { op: "flipV", label: "위쪽으로 뒤집기", why: "도형의 위와 아래가 바뀌었으므로 위쪽으로 뒤집기예요." },
        { op: "cw90", label: "시계 방향으로 90° 돌리기", why: "도형의 위쪽 부분이 오른쪽으로 돌아갔으므로 시계 방향으로 90° 돌리기예요." },
        { op: "cw180", label: "시계 방향으로 180° 돌리기", why: "도형이 반 바퀴 돌아 위아래와 좌우가 모두 바뀌었으므로 시계 방향으로 180° 돌리기예요." },
        { op: "cw270", label: "시계 반대 방향으로 90° 돌리기", why: "도형의 위쪽 부분이 왼쪽으로 돌아갔으므로 시계 반대 방향으로 90° 돌리기예요." }
      ];
      const ansMv = pick(ALL_MOVES);
      const wrongs = shuffle(ALL_MOVES.filter(m => m.op !== ansMv.op)).slice(0, 3);
      const choices = shuffle([ansMv.label, ...wrongs.map(m => m.label)]);
      const base = applyOp(pick(shapes), pick(OPS));
      const after = applyOp(base, ansMv.op);
      const svg = `<svg viewBox="0 0 296 132" width="296" height="132" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="처음 도형과 움직인 도형 그림">` +
        `<text x="66" y="16" font-size="15.5" font-weight="900" fill="#4A566B" text-anchor="middle" dominant-baseline="central">처음 도형</text>` +
        `<rect x="14" y="30" width="104" height="92" rx="12" fill="#EEF4FF" stroke="#4285F4" stroke-width="1.8"/>` +
        drawGrid(base, 30, 40, 24) +
        `<line x1="128" y1="76" x2="156" y2="76" stroke="#4A566B" stroke-width="3.6" stroke-linecap="round"/>` +
        `<polygon points="168,76 153,67 153,85" fill="#4A566B"/>` +
        `<text x="230" y="16" font-size="15.5" font-weight="900" fill="#4A566B" text-anchor="middle" dominant-baseline="central">움직인 도형</text>` +
        `<rect x="178" y="30" width="104" height="92" rx="12" fill="#FFF8E6" stroke="#F4B400" stroke-width="1.8"/>` +
        drawGrid(after, 194, 40, 24) + `</svg>`;
      return {
        q: `${svg}처음 도형을 어떻게 움직였을까요?`,
        type: "choice",
        ans: ansMv.label,
        choices,
        why: ansMv.why
      };
    }
  };
})();
