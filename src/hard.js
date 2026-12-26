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
    }
  };
})();
