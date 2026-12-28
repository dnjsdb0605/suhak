/* 1you 수학교실 — 어려운 문제 만들기
   문제 하나 = { q: 문제(HTML), type, ans, why, choices? } (gen.js와 같은 모양)
   도우미는 window.SUHAK_GEN.util에서 가져와요. */
(() => {
  const { R, pick, shuffle, gcd, com, dec, F, j, B, eq, num } = window.SUHAK_GEN.util;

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
    }
  };
})();
