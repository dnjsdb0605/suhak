/* 1you 수학교실 — 매일 연산 문제 엔진 (2022 개정 교육과정 · 1~6학년 57개 유형)
   window.SUHAK_DRILL = { UNITS, TYPES, make, todayCode } */
(() => {
  /* ---------- 결정적 난수 (mulberry32) ---------- */
  function mulberry32(a) {
    a = a >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let rand = mulberry32(1);
  const R = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const pick = a => a[Math.floor(rand() * a.length)];
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const k = R(0, i);
      [a[i], a[k]] = [a[k], a[i]];
    }
    return a;
  };

  /* ---------- 수학·서식 도우미 ---------- */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const com = n => n.toLocaleString("ko-KR");
  const roundDec = x => +x.toFixed(6);
  const dec = x => String(roundDec(x));
  const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const M = (w, n, d) => (w ? `${w}${F(n, d)}` : F(n, d));
  const nice = (n, d) => {
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    return n > d ? M(Math.floor(n / d), n % d, d) : F(n, d);
  };
  const niceRaw = (n, d) => (n % d === 0 ? String(n / d) : n > d ? M(Math.floor(n / d), n % d, d) : F(n, d));
  const coprime = d => { let n; do { n = R(1, d - 1); } while (gcd(n, d) !== 1); return n; };
  const DIG = "영일이삼사오육칠팔구";
  const j = (x, t) => {
    const s = String(x), fr = [...s.matchAll(/class="fr"><span>(\d+)<\/span>/g)].pop();
    const plain = fr ? fr[1] : s.replace(/<[^>]*>/g, "").replace(/[□\s]/g, "");
    const last = plain.slice(-1);
    let syl = last;
    if (/\d/.test(last)) syl = /0$/.test(plain) && !plain.includes(".") && plain !== "0" ? "십" : DIG[+last];
    const k = syl.charCodeAt(0) - 0xac00, jong = k >= 0 && k < 11172 ? k % 28 : 0, has = jong > 0;
    const P = { 은는: has ? "은" : "는", 이가: has ? "이" : "가", 을를: has ? "을" : "를", 과와: has ? "과" : "와",
      으로: has && jong !== 8 ? "으로" : "로", 이에요: has ? "이에요" : "예요" };
    return s + P[t];
  };
  const B = '<span class="box">□</span>';
  const eq = s => `<div class="eq">${s}</div>`;
  const num = (q, ans, why, v) => (v ? { q, type: "num", ans, why, v } : { q, type: "num", ans, why });
  const decP = (q, ans, why) => ({ q, type: "dec", ans: roundDec(ans), why });
  const fracP = (q, n, d, why, opt) => ({ q, type: "frac", ans: [n, d], why, ...(opt === true ? { reduced: true } : opt || {}) });
  const qrP = (q, qv, r, why) => ({ q, type: "qr", ans: [qv, r], why });

  function carriesAdd(a, b) {
    let c = 0, cnt = 0;
    while (a > 0 || b > 0) {
      const s = (a % 10) + (b % 10) + c;
      if (s >= 10) { cnt++; c = 1; } else c = 0;
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return cnt;
  }
  function borrowsSub(a, b) {
    let br = 0, cnt = 0;
    while (a > 0 || b > 0) {
      const d = (a % 10) - br - (b % 10);
      if (d < 0) { cnt++; br = 1; } else br = 0;
      a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return cnt;
  }

  /* ---------- 단원·유형 등록 ---------- */
  const UNITS = [];
  const TYPES = {};
  function unit(grade, sem, name, list) {
    const ids = [];
    for (const [id, title, vertical, gen] of list) {
      TYPES[id] = { id, grade, sem, unit: name, name: title, vertical, gen };
      ids.push(id);
    }
    UNITS.push({ grade, sem, unit: name, ids });
  }

  /* ---------- 1학년 1학기 ---------- */
  unit(1, 1, "덧셈과 뺄셈", [
    ["d11a", "합이 9까지인 (몇)+(몇)", true, () => {
      const a = R(1, 8), b = R(1, 9 - a);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `${a}에서 ${b}만큼 이어 세면 ${j(a + b, "이에요")}.`, { a, b, op: "+" });
    }],
    ["d11b", "(한 자리)−(한 자리)", true, () => {
      const a = R(2, 9), b = R(1, a);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `${a}에서 ${b}만큼 거꾸로 세면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }],
    ["d11c", "0을 더하거나 빼기", true, () => {
      const n = R(1, 9), m = R(0, 2);
      if (m === 0) return num(eq(`${n} + 0 = ${B}`), n, `어떤 수에 0을 더하면 그 수 그대로 ${j(n, "이에요")}.`, { a: n, b: 0, op: "+" });
      if (m === 1) return num(eq(`0 + ${n} = ${B}`), n, `0에 어떤 수를 더하면 그 수 그대로 ${j(n, "이에요")}.`, { a: 0, b: n, op: "+" });
      return num(eq(`${n} − 0 = ${B}`), n, `어떤 수에서 0을 빼면 그 수 그대로 ${j(n, "이에요")}.`, { a: n, b: 0, op: "-" });
    }]
  ]);

  /* ---------- 1학년 2학기 ---------- */
  unit(1, 2, "덧셈과 뺄셈", [
    ["d12a", "10이 되는 더하기", false, () => {
      const a = R(1, 9);
      return num(eq(`${a} + ${B} = 10`), 10 - a, `${j(a, "과와")} ${j(10 - a, "을를")} 모으면 10이에요.`);
    }],
    ["d12b", "세 수의 덧셈·뺄셈", false, () => {
      const m = R(0, 3);
      if (m === 0) {
        const a = R(1, 6), b = R(1, 8 - a), c = R(1, 10 - a - b);
        return num(eq(`${a} + ${b} + ${c} = ${B}`), a + b + c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${a + b + c}`);
      }
      if (m === 1) {
        let a, b, c;
        do { a = R(1, 9); b = R(1, 9); c = R(1, 9); } while (a + b - c < 0 || a + b - c > 10);
        return num(eq(`${a} + ${b} − ${c} = ${B}`), a + b - c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} − ${c} = ${a + b - c}`);
      }
      if (m === 2) {
        let a, b, c;
        do { a = R(2, 9); b = R(1, a); c = R(1, 9); } while (a - b + c > 10);
        return num(eq(`${a} − ${b} + ${c} = ${B}`), a - b + c, `앞에서부터: ${a} − ${b} = ${a - b}, ${a - b} + ${c} = ${a - b + c}`);
      }
      const a = R(3, 9), b = R(1, a - 1), c = R(1, a - b);
      return num(eq(`${a} − ${b} − ${c} = ${B}`), a - b - c, `앞에서부터: ${a} − ${b} = ${a - b}, ${a - b} − ${c} = ${a - b - c}`);
    }],
    ["d12c", "받아올림 있는 (몇)+(몇)", true, () => {
      const a = R(2, 9), b = R(Math.max(2, 11 - a), 9), k = 10 - a;
      return num(eq(`${a} + ${b} = ${B}`), a + b, `${j(b, "을를")} ${j(k, "과와")} ${j(b - k, "으로")} 갈라 10을 만들면 ${a + b}이에요.`, { a, b, op: "+" });
    }],
    ["d12d", "받아내림 있는 (십몇)−(몇)", true, () => {
      const a = R(11, 18), o = a - 10, b = R(o + 1, 9);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `${a}에서 ${j(o, "을를")} 빼서 10을 만든 뒤 ${j(b - o, "을를")} 더 빼면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }],
    ["d12e", "(두 자리)+(두 자리) 받아올림 없음", true, () => {
      let a, b;
      do { a = R(10, 88); b = R(10, 88); } while (carriesAdd(a, b) !== 0 || a + b > 99);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `십의 자리끼리, 일의 자리끼리 더하면 ${j(a + b, "이에요")}.`, { a, b, op: "+" });
    }],
    ["d12f", "(두 자리)−(두 자리) 받아내림 없음", true, () => {
      let a, b;
      do { a = R(21, 99); b = R(10, a - 1); } while (borrowsSub(a, b) !== 0);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `십의 자리끼리, 일의 자리끼리 빼면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }]
  ]);

  /* ---------- 2학년 1학기 ---------- */
  unit(2, 1, "덧셈과 뺄셈", [
    ["d21a", "(두 자리)+(한 자리) 받아올림 있음", true, () => {
      let a, b;
      do { a = R(11, 89); b = R(1, 9); } while (carriesAdd(a, b) < 1);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `일의 자리 ${a % 10} + ${b} = ${a % 10 + b}, 10을 받아올리면 ${j(a + b, "이에요")}.`, { a, b, op: "+" });
    }],
    ["d21b", "(두 자리)+(두 자리) 받아올림 있음", true, () => {
      let a, b;
      do { a = R(11, 89); b = R(11, 89); } while (carriesAdd(a, b) < 1);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `일의 자리부터 더하고 10이 넘으면 받아올림해요: ${a + b}`, { a, b, op: "+" });
    }],
    ["d21c", "(두 자리)−(한 자리) 받아내림 있음", true, () => {
      let a, b;
      do { a = R(20, 98); b = R(1, 9); } while (borrowsSub(a, b) !== 1);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `십의 자리에서 10을 받아내려 빼면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }],
    ["d21d", "(두 자리)−(두 자리) 받아내림 있음", true, () => {
      let a, b;
      do { a = R(20, 98); b = R(11, a - 1); } while (borrowsSub(a, b) !== 1);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `일의 자리에서 뺄 수 없어 10을 받아내려 빼면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }],
    ["d21e", "세 수의 계산", false, () => {
      const m = R(0, 3);
      if (m === 0) {
        let a, b, c;
        do { a = R(10, 45); b = R(10, 45); c = R(10, 45); } while (a + b + c > 100);
        return num(eq(`${a} + ${b} + ${c} = ${B}`), a + b + c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${a + b + c}`);
      }
      if (m === 1) {
        let a, b, c;
        do { a = R(15, 60); b = R(10, 40); c = R(10, 50); } while (a + b > 100 || a + b - c < 0);
        return num(eq(`${a} + ${b} − ${c} = ${B}`), a + b - c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} − ${c} = ${a + b - c}`);
      }
      if (m === 2) {
        let a, b, c;
        do { a = R(25, 85); b = R(10, a - 10); c = R(10, 50); } while (a - b + c > 100);
        return num(eq(`${a} − ${b} + ${c} = ${B}`), a - b + c, `앞에서부터: ${a} − ${b} = ${a - b}, ${a - b} + ${c} = ${a - b + c}`);
      }
      let a, b, c;
      do { a = R(40, 99); b = R(10, 45); c = R(10, 45); } while (a - b - c < 0);
      return num(eq(`${a} − ${b} − ${c} = ${B}`), a - b - c, `앞에서부터: ${a} − ${b} = ${a - b}, ${a - b} − ${c} = ${a - b - c}`);
    }]
  ]);

  /* ---------- 2학년 2학기 ---------- */
  const mulSet = set => () => {
    const a = pick(set), b = R(1, 9);
    return num(eq(`${a} × ${b} = ${B}`), a * b, `${a}씩 ${b}번 더하면 ${j(a * b, "이에요")}. (${a}단)`, { a, b, op: "x" });
  };
  unit(2, 2, "곱셈구구", [
    ["d22a", "2단·5단", true, mulSet([2, 5])],
    ["d22b", "3단·6단", true, mulSet([3, 6])],
    ["d22c", "4단·8단", true, mulSet([4, 8])],
    ["d22d", "7단·9단", true, mulSet([7, 9])],
    ["d22e", "1단과 0의 곱", true, () => {
      const n = R(1, 9), m = R(0, 3);
      if (m === 0) return num(eq(`1 × ${n} = ${B}`), n, `1에 어떤 수를 곱하면 그 수 그대로 ${j(n, "이에요")}.`, { a: 1, b: n, op: "x" });
      if (m === 1) return num(eq(`${n} × 1 = ${B}`), n, `어떤 수에 1을 곱하면 그 수 그대로 ${j(n, "이에요")}.`, { a: n, b: 1, op: "x" });
      if (m === 2) return num(eq(`0 × ${n} = ${B}`), 0, `0에 어떤 수를 곱해도 0이에요.`, { a: 0, b: n, op: "x" });
      return num(eq(`${n} × 0 = ${B}`), 0, `어떤 수에 0을 곱해도 0이에요.`, { a: n, b: 0, op: "x" });
    }],
    ["d22f", "고루 섞어서", true, mulSet([2, 3, 4, 5, 6, 7, 8, 9])]
  ]);

  /* ---------- 3학년 1학기 ---------- */
  unit(3, 1, "덧셈과 뺄셈", [
    ["d31a", "세 자리+세 자리 받아올림 없음", true, () => {
      let a, b;
      do { a = R(100, 888); b = R(100, 888); } while (carriesAdd(a, b) !== 0);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `각 자리끼리 그대로 더하면 ${j(a + b, "이에요")}.`, { a, b, op: "+" });
    }],
    ["d31b", "세 자리+세 자리 받아올림 한 번", true, () => {
      let a, b;
      do { a = R(101, 899); b = R(101, 899); } while (carriesAdd(a, b) !== 1);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `10이 넘는 자리에서 한 번 받아올림해요: ${com(a + b)}`, { a, b, op: "+" });
    }],
    ["d31c", "세 자리+세 자리 받아올림 두·세 번", true, () => {
      let a, b;
      do { a = R(105, 999); b = R(105, 999); } while (carriesAdd(a, b) < 2);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `일의 자리부터 차례대로 받아올림해 더해요: ${com(a + b)}`, { a, b, op: "+" });
    }],
    ["d31d", "세 자리−세 자리 받아내림 없음", true, () => {
      let a, b;
      do { a = R(200, 999); b = R(100, a - 1); } while (borrowsSub(a, b) !== 0);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `각 자리끼리 그대로 빼면 ${j(a - b, "이에요")}.`, { a, b, op: "-" });
    }],
    ["d31e", "세 자리−세 자리 받아내림 한 번", true, () => {
      let a, b;
      do { a = R(200, 999); b = R(100, a - 1); } while (borrowsSub(a, b) !== 1);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `모자라는 자리에서 한 번 받아내림해 빼요: ${a - b}`, { a, b, op: "-" });
    }],
    ["d31f", "세 자리−세 자리 받아내림 두 번", true, () => {
      let a, b;
      do { a = R(200, 999); b = R(100, a - 1); } while (borrowsSub(a, b) !== 2);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `십의 자리와 백의 자리에서 두 번 받아내림해 빼요: ${a - b}`, { a, b, op: "-" });
    }]
  ]);
  unit(3, 1, "나눗셈", [
    ["d31g", "곱셈구구로 푸는 나눗셈", false, () => {
      const b = R(2, 9), q = R(1, 9);
      return num(eq(`${b * q} ÷ ${b} = ${B}`), q, `${b} × ${q} = ${b * q}이므로 몫은 ${j(q, "이에요")}.`);
    }]
  ]);
  unit(3, 1, "곱셈", [
    ["d31h", "(몇십)×(몇)", true, () => {
      const t = R(1, 9), a = t * 10, b = R(2, 9);
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${t} × ${b} = ${t * b}에 10배 하면 ${j(a * b, "이에요")}.`, { a, b, op: "x" });
    }],
    ["d31i", "(두 자리)×(한 자리) 올림 없음", true, () => {
      let a, b;
      do { a = R(11, 44); b = R(2, 9); } while (a % 10 === 0 || (a % 10) * b >= 10 || Math.floor(a / 10) * b >= 10);
      return num(eq(`${a} × ${b} = ${B}`), a * b, `올림 없이 각 자리에 ${j(b, "을를")} 곱하면 ${j(a * b, "이에요")}.`, { a, b, op: "x" });
    }],
    ["d31j", "(두 자리)×(한 자리) 올림 있음", true, () => {
      let a, b;
      do { a = R(12, 99); b = R(2, 9); } while (a % 10 === 0 || ((a % 10) * b < 10 && Math.floor(a / 10) * b < 10));
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${a - a % 10} × ${b} = ${(a - a % 10) * b}, ${a % 10} × ${b} = ${(a % 10) * b}, 더하면 ${a * b}`, { a, b, op: "x" });
    }]
  ]);

  /* ---------- 3학년 2학기 ---------- */
  unit(3, 2, "곱셈", [
    ["d32a", "(세 자리)×(한 자리)", true, () => {
      const a = R(102, 999), b = R(2, 9);
      return num(eq(`${a} × ${b} = ${B}`), a * b, `일, 십, 백의 자리 순서로 ${j(b, "을를")} 곱해 더해요: ${com(a * b)}`, { a, b, op: "x" });
    }],
    ["d32b", "(몇십)×(몇십)", true, () => {
      const t1 = R(1, 9), t2 = R(1, 9), a = t1 * 10, b = t2 * 10;
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${t1} × ${t2} = ${t1 * t2}에 100배 하면 ${j(com(a * b), "이에요")}.`, { a, b, op: "x" });
    }],
    ["d32c", "(두 자리)×(두 자리)", true, () => {
      let a, b;
      do { a = R(12, 99); b = R(12, 99); } while (a % 10 === 0 || b % 10 === 0);
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - b % 10} = ${a * (b - b % 10)}, 더하면 ${com(a * b)}`, { a, b, op: "x" });
    }]
  ]);
  unit(3, 2, "나눗셈", [
    ["d32d", "(두 자리)÷(한 자리) 나머지 없음", false, () => {
      const b = R(2, 9), q = R(Math.ceil(10 / b), Math.floor(99 / b)), a = b * q;
      return num(eq(`${a} ÷ ${b} = ${B}`), q, `${b} × ${q} = ${a}이므로 몫은 ${j(q, "이에요")}.`);
    }],
    ["d32e", "(두 자리)÷(한 자리) 나머지 있음", false, () => {
      let a, b, q, r;
      do { b = R(2, 9); r = R(1, b - 1); q = R(2, Math.floor(99 / b)); a = b * q + r; } while (a < 10 || a > 99);
      return qrP(eq(`${a} ÷ ${b} = ${B}`), q, r, `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r} → 몫 ${q}, 나머지 ${r}`);
    }],
    ["d32f", "(세 자리)÷(한 자리)", false, () => {
      const b = R(2, 9), a = R(100, 999), q = Math.floor(a / b), r = a % b;
      return qrP(eq(`${a} ÷ ${b} = ${B}`), q, r, `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r} → 몫 ${q}, 나머지 ${r}`);
    }]
  ]);

  /* ---------- 4학년 1학기 ---------- */
  unit(4, 1, "곱셈과 나눗셈", [
    ["d41a", "(세 자리)×(몇십)", true, () => {
      const a = R(102, 999), t = R(2, 9), b = t * 10;
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${a} × ${t} = ${com(a * t)}에 10배 하면 ${j(com(a * b), "이에요")}.`, { a, b, op: "x" });
    }],
    ["d41b", "(세 자리)×(두 자리)", true, () => {
      let b; do { b = R(12, 99); } while (b % 10 === 0);
      const a = R(102, 999);
      return num(eq(`${a} × ${b} = ${B}`), a * b, `${a} × ${b % 10} = ${com(a * (b % 10))}, ${a} × ${b - b % 10} = ${com(a * (b - b % 10))}, 더하면 ${com(a * b)}`, { a, b, op: "x" });
    }],
    ["d41c", "(세 자리)÷(몇십)", false, () => {
      const b = R(2, 9) * 10, a = R(Math.max(100, b), 999), q = Math.floor(a / b), r = a % b;
      return qrP(eq(`${a} ÷ ${b} = ${B}`), q, r, `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r} → 몫 ${q}, 나머지 ${r}`);
    }],
    ["d41d", "(세 자리)÷(두 자리)", false, () => {
      let b; do { b = R(12, 99); } while (b % 10 === 0);
      const a = R(Math.max(100, b * 2), 999), q = Math.floor(a / b), r = a % b;
      return qrP(eq(`${a} ÷ ${b} = ${B}`), q, r, `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r} → 몫 ${q}, 나머지 ${r}`);
    }]
  ]);

  /* ---------- 4학년 2학기 ---------- */
  unit(4, 2, "분수의 덧셈과 뺄셈", [
    ["d42a", "진분수 덧셈", false, () => {
      const d = R(3, 12), a = R(1, d - 1), b = R(1, d - 1);
      return fracP(eq(`${F(a, d)} + ${F(b, d)} = ${B}`), a + b, d, `분모는 그대로 두고 분자끼리 더해요: ${a} + ${b} = ${a + b} → ${niceRaw(a + b, d)}`, { noReduce: true });
    }],
    ["d42b", "진분수 뺄셈", false, () => {
      const d = R(3, 12), a = R(2, d - 1), b = R(1, a - 1);
      return fracP(eq(`${F(a, d)} − ${F(b, d)} = ${B}`), a - b, d, `분모는 그대로 두고 분자끼리 빼요: ${a} − ${b} = ${a - b} → ${niceRaw(a - b, d)}`, { noReduce: true });
    }],
    ["d42c", "대분수 덧셈", false, () => {
      const d = R(3, 12), w1 = R(1, 4), w2 = R(1, 4), a = R(1, d - 1), b = R(1, d - 1);
      const tot = (w1 + w2) * d + a + b;
      return fracP(eq(`${M(w1, a, d)} + ${M(w2, b, d)} = ${B}`), tot, d, `자연수끼리, 분수끼리 더해 정리하면 ${niceRaw(tot, d)}`, { noReduce: true });
    }],
    ["d42d", "대분수 뺄셈", false, () => {
      const d = R(3, 12), w1 = R(2, 5), w2 = R(1, w1 - 1);
      let a, b;
      if (rand() < 0.6) { a = R(1, d - 2); b = R(a + 1, d - 1); }
      else { a = R(2, d - 1); b = R(1, a - 1); }
      const diff = (w1 - w2) * d + a - b;
      const why = a < b
        ? `자연수에서 1을 받아내림해 빼면 ${niceRaw(diff, d)}`
        : `자연수끼리 ${w1} − ${w2}, 분수끼리 ${F(a, d)} − ${F(b, d)} → ${niceRaw(diff, d)}`;
      return fracP(eq(`${M(w1, a, d)} − ${M(w2, b, d)} = ${B}`), diff, d, why, { noReduce: true });
    }],
    ["d42e", "(자연수)−(분수)", false, () => {
      const d = R(3, 12), w = R(1, 5), a = R(1, d - 1);
      const useMixed = w >= 2 && rand() < 0.5;
      const w2 = useMixed ? R(1, w - 1) : 0;
      const diff = w * d - (w2 * d + a);
      const rhs = useMixed ? M(w2, a, d) : F(a, d);
      return fracP(eq(`${w} − ${rhs} = ${B}`), diff, d, `${j(w, "을를")} ${M(w - 1, d, d)}로 바꾸어 빼면 ${niceRaw(diff, d)}`, { noReduce: true });
    }]
  ]);
  unit(4, 2, "소수의 덧셈과 뺄셈", [
    ["d42f", "소수 한 자리 덧셈·뺄셈", false, () => {
      if (rand() < 0.5) {
        let a, b; do { a = R(11, 99); b = R(11, 99); } while (a % 10 === 0 || b % 10 === 0);
        return decP(eq(`${dec(a / 10)} + ${dec(b / 10)} = ${B}`), (a + b) / 10, `소수점 자리를 맞춰 더하면 ${dec((a + b) / 10)}`);
      }
      let a, b; do { a = R(21, 99); b = R(11, a - 2); } while (a % 10 === 0 || b % 10 === 0);
      return decP(eq(`${dec(a / 10)} − ${dec(b / 10)} = ${B}`), (a - b) / 10, `소수점 자리를 맞춰 빼면 ${dec((a - b) / 10)}`);
    }],
    ["d42g", "소수 두 자리 덧셈", false, () => {
      let a, b; do { a = R(101, 999); b = R(101, 999); } while (a % 10 === 0 || b % 10 === 0);
      return decP(eq(`${dec(a / 100)} + ${dec(b / 100)} = ${B}`), (a + b) / 100, `소수점 자리를 맞추어 자연수처럼 더해요: ${dec((a + b) / 100)}`);
    }],
    ["d42h", "소수 두 자리 뺄셈", false, () => {
      let a, b; do { a = R(150, 999); b = R(101, a - 11); } while (a % 10 === 0 || b % 10 === 0);
      return decP(eq(`${dec(a / 100)} − ${dec(b / 100)} = ${B}`), (a - b) / 100, `소수점 자리를 맞추어 자연수처럼 빼요: ${dec((a - b) / 100)}`);
    }]
  ]);

  /* ---------- 5학년 1학기 ---------- */
  unit(5, 1, "자연수의 혼합 계산", [
    ["d51a", "덧셈·뺄셈·곱셈 혼합", false, () => {
      const m = R(0, 2), b = R(2, 9), c = R(2, 9);
      if (m === 0) {
        const a = R(5, 45);
        return num(eq(`${a} + ${b} × ${c} = ${B}`), a + b * c, `곱셈 먼저: ${b} × ${c} = ${b * c}, 그다음 ${a} + ${b * c} = ${a + b * c}`);
      }
      if (m === 1) {
        const a = b * c + R(1, 35);
        return num(eq(`${a} − ${b} × ${c} = ${B}`), a - b * c, `곱셈 먼저: ${b} × ${c} = ${b * c}, 그다음 ${a} − ${b * c} = ${a - b * c}`);
      }
      const a = R(2, 18), b2 = R(2, 18);
      return num(eq(`(${a} + ${b2}) × ${c} = ${B}`), (a + b2) * c, `괄호 먼저: ${a} + ${b2} = ${a + b2}, 그다음 ${a + b2} × ${c} = ${(a + b2) * c}`);
    }],
    ["d51b", "괄호와 나눗셈이 있는 혼합", false, () => {
      const m = R(0, 2), c = R(2, 9), k = R(2, 9);
      if (m === 0) {
        const a = R(2, c * k - 2), b = c * k - a, d = R(2, 20);
        return num(eq(`(${a} + ${b}) ÷ ${c} + ${d} = ${B}`), k + d, `괄호 먼저 ${c * k}, 나누면 ${k}, ${j(d, "을를")} 더하면 ${k + d}`);
      }
      if (m === 1) {
        const a = R(2, 25), b = a + c * k;
        return num(eq(`(${b} − ${a}) ÷ ${c} = ${B}`), k, `괄호 먼저: ${b} − ${a} = ${c * k}, 그다음 ${c * k} ÷ ${c} = ${k}`);
      }
      const a = k + R(2, 35), b = R(2, c * k - 2), d = c * k - b;
      return num(eq(`${a} − (${b} + ${d}) ÷ ${c} = ${B}`), a - k, `괄호 ${c * k} ÷ ${c} = ${k}, 그다음 ${a} − ${k} = ${a - k}`);
    }]
  ]);
  unit(5, 1, "약분과 통분", [
    ["d51c", "기약분수로 나타내기", false, () => {
      let n, d; do { d = R(3, 12); n = R(1, d - 1); } while (gcd(n, d) !== 1);
      const k = R(2, 6);
      return fracP(eq(`${F(n * k, d * k)} = ${B}`), n, d, `분모와 분자를 최대공약수 ${j(k, "으로")} 나누면 ${F(n, d)}`, true);
    }]
  ]);
  unit(5, 1, "분수의 덧셈과 뺄셈", [
    ["d51d", "분모 다른 진분수 덧셈", false, () => {
      let d1, d2; do { d1 = R(2, 10); d2 = R(2, 10); } while (d1 === d2);
      const n1 = coprime(d1), n2 = coprime(d2), L = lcm(d1, d2), a = n1 * L / d1, b = n2 * L / d2;
      return fracP(eq(`${F(n1, d1)} + ${F(n2, d2)} = ${B}`), a + b, L, `통분하면 ${F(a, L)} + ${F(b, L)} = ${F(a + b, L)} → ${nice(a + b, L)}`);
    }],
    ["d51e", "분모 다른 진분수 뺄셈", false, () => {
      let d1, d2, n1, n2, L, a, b;
      do {
        d1 = R(2, 10); d2 = R(2, 10);
        n1 = coprime(d1); n2 = coprime(d2);
        L = lcm(d1, d2); a = n1 * L / d1; b = n2 * L / d2;
      } while (d1 === d2 || a === b);
      if (a < b) { [d1, d2, n1, n2, a, b] = [d2, d1, n2, n1, b, a]; }
      return fracP(eq(`${F(n1, d1)} − ${F(n2, d2)} = ${B}`), a - b, L, `통분하면 ${F(a, L)} − ${F(b, L)} = ${F(a - b, L)} → ${nice(a - b, L)}`);
    }],
    ["d51f", "분모 다른 대분수 덧셈·뺄셈", false, () => {
      let d1, d2; do { d1 = R(2, 8); d2 = R(2, 8); } while (d1 === d2);
      const n1 = coprime(d1), n2 = coprime(d2), L = lcm(d1, d2);
      if (rand() < 0.5) {
        const w1 = R(1, 3), w2 = R(1, 3), tot = (w1 + w2) * L + n1 * L / d1 + n2 * L / d2;
        return fracP(eq(`${M(w1, n1, d1)} + ${M(w2, n2, d2)} = ${B}`), tot, L, `분모를 ${j(L, "으로")} 통분해 더하면 ${nice(tot, L)}`);
      }
      const w1 = R(2, 4), w2 = R(1, w1 - 1), diff = (w1 - w2) * L + n1 * L / d1 - n2 * L / d2;
      return fracP(eq(`${M(w1, n1, d1)} − ${M(w2, n2, d2)} = ${B}`), diff, L, `분모를 ${j(L, "으로")} 통분해 빼면 ${nice(diff, L)}`);
    }]
  ]);

  /* ---------- 5학년 2학기 ---------- */
  unit(5, 2, "분수의 곱셈", [
    ["d52a", "(분수)×(자연수)", false, () => {
      const d = R(2, 9), n = coprime(d), k = R(2, 9);
      const q = rand() < 0.5 ? eq(`${F(n, d)} × ${k} = ${B}`) : eq(`${k} × ${F(n, d)} = ${B}`);
      return fracP(q, n * k, d, `분자에 ${j(k, "을를")} 곱해요: ${F(n * k, d)} → ${nice(n * k, d)}`);
    }],
    ["d52b", "(진분수)×(진분수)", false, () => {
      const d1 = R(2, 9), n1 = coprime(d1), d2 = R(2, 9), n2 = coprime(d2);
      return fracP(eq(`${F(n1, d1)} × ${F(n2, d2)} = ${B}`), n1 * n2, d1 * d2, `분자끼리, 분모끼리 곱해요: ${F(n1 * n2, d1 * d2)} → ${nice(n1 * n2, d1 * d2)}`);
    }],
    ["d52c", "(대분수)×(대분수)", false, () => {
      const w1 = R(1, 3), d1 = R(2, 6), n1 = coprime(d1);
      const w2 = R(1, 3), d2 = R(2, 6), n2 = coprime(d2);
      const a = w1 * d1 + n1, b = w2 * d2 + n2;
      return fracP(eq(`${M(w1, n1, d1)} × ${M(w2, n2, d2)} = ${B}`), a * b, d1 * d2, `가분수로 바꾸어 ${F(a, d1)} × ${F(b, d2)} = ${nice(a * b, d1 * d2)}`);
    }]
  ]);
  unit(5, 2, "소수의 곱셈", [
    ["d52d", "(소수)×(자연수)", false, () => {
      if (rand() < 0.5) {
        let a; do { a = R(11, 99); } while (a % 10 === 0);
        const k = R(2, 9);
        return decP(eq(`${dec(a / 10)} × ${k} = ${B}`), (a * k) / 10, `${a} × ${k} = ${a * k}, 소수 한 자리라서 ${dec((a * k) / 10)}`);
      }
      let a; do { a = R(101, 499); } while (a % 10 === 0);
      const k = R(2, 9);
      return decP(eq(`${dec(a / 100)} × ${k} = ${B}`), (a * k) / 100, `${a} × ${k} = ${a * k}, 소수 두 자리라서 ${dec((a * k) / 100)}`);
    }],
    ["d52e", "(소수)×(소수)", false, () => {
      let a, b; do { a = R(11, 49); b = R(2, 29); } while (a % 10 === 0 || b % 10 === 0);
      return decP(eq(`${dec(a / 10)} × ${dec(b / 10)} = ${B}`), (a * b) / 100, `${a} × ${b} = ${a * b}, 소수점 아래 두 자리라서 ${dec((a * b) / 100)}`);
    }]
  ]);

  /* ---------- 6학년 1학기 ---------- */
  unit(6, 1, "분수의 나눗셈", [
    ["d61a", "(자연수)÷(자연수)의 몫을 분수로", false, () => {
      let a, b; do { b = R(2, 12); a = R(1, 15); } while (a % b === 0);
      return fracP(eq(`${a} ÷ ${b} = ${B}`), a, b, `${a} ÷ ${b} = ${F(a, b)} → ${nice(a, b)}`);
    }],
    ["d61b", "(분수)÷(자연수)", false, () => {
      const d = R(2, 9), n = coprime(d), k = R(2, 7);
      return fracP(eq(`${F(n, d)} ÷ ${k} = ${B}`), n, d * k, `÷ ${j(k, "은는")} × ${j(F(1, k), "과와")} 같아요 → ${nice(n, d * k)}`);
    }]
  ]);
  unit(6, 1, "소수의 나눗셈", [
    ["d61c", "(소수)÷(자연수)", false, () => {
      if (rand() < 0.5) {
        let k, q; do { k = R(2, 9); q = R(11, 99); } while (q % 10 === 0 || (k * q) % 10 === 0);
        return decP(eq(`${dec((k * q) / 10)} ÷ ${k} = ${B}`), q / 10, `${k * q} ÷ ${k} = ${q}, 소수 한 자리라서 ${dec(q / 10)}`);
      }
      let k, q; do { k = R(2, 9); q = R(101, 399); } while (q % 10 === 0 || (k * q) % 10 === 0);
      return decP(eq(`${dec((k * q) / 100)} ÷ ${k} = ${B}`), q / 100, `${k * q} ÷ ${k} = ${q}, 소수 두 자리라서 ${dec(q / 100)}`);
    }],
    ["d61d", "몫이 1보다 작은 (소수)÷(자연수)", false, () => {
      let k, q; do { k = R(2, 9); q = R(11, 99); } while (q % 10 === 0 || (k * q) % 100 === 0);
      return decP(eq(`${dec((k * q) / 100)} ÷ ${k} = ${B}`), q / 100, `${k * q} ÷ ${k} = ${q}, 몫이 1보다 작아 ${dec(q / 100)}`);
    }]
  ]);

  /* ---------- 6학년 2학기 ---------- */
  unit(6, 2, "분수의 나눗셈", [
    ["d62a", "분모가 같은 (분수)÷(분수)", false, () => {
      const d = R(3, 12);
      let n1, n2; do { n1 = coprime(d); n2 = coprime(d); } while (n1 === n2);
      return fracP(eq(`${F(n1, d)} ÷ ${F(n2, d)} = ${B}`), n1, n2, `분모가 같으므로 분자끼리 나누어요: ${n1} ÷ ${n2} = ${nice(n1, n2)}`);
    }],
    ["d62b", "분모가 다른 (분수)÷(분수)", false, () => {
      let d1, d2; do { d1 = R(2, 9); d2 = R(2, 9); } while (d1 === d2);
      const n1 = coprime(d1), n2 = coprime(d2);
      return fracP(eq(`${F(n1, d1)} ÷ ${F(n2, d2)} = ${B}`), n1 * d2, d1 * n2, `뒤집어 곱해요: ${F(n1, d1)} × ${F(d2, n2)} = ${nice(n1 * d2, d1 * n2)}`);
    }],
    ["d62c", "(자연수)÷(분수)", false, () => {
      const w = R(2, 9), d = R(2, 9), n = coprime(d);
      return fracP(eq(`${w} ÷ ${F(n, d)} = ${B}`), w * d, n, `뒤집어 곱해요: ${w} × ${F(d, n)} = ${nice(w * d, n)}`);
    }]
  ]);
  unit(6, 2, "소수의 나눗셈", [
    ["d62d", "(소수)÷(소수) 자릿수 같음", false, () => {
      if (rand() < 0.5) {
        let b, q; do { b = R(2, 29); q = R(2, 25); } while (b % 10 === 0 || (b * q) % 10 === 0);
        return decP(eq(`${dec((b * q) / 10)} ÷ ${dec(b / 10)} = ${B}`), q, `둘 다 10배 하면 ${b * q} ÷ ${b} = ${q}`);
      }
      let b, q; do { b = R(11, 49); q = R(2, 15); } while (b % 10 === 0 || (b * q) % 10 === 0);
      return decP(eq(`${dec((b * q) / 100)} ÷ ${dec(b / 100)} = ${B}`), q, `둘 다 100배 하면 ${b * q} ÷ ${b} = ${q}`);
    }],
    ["d62e", "(소수)÷(소수) 자릿수 다름", false, () => {
      if (rand() < 0.6) {
        let b, q; do { b = R(2, 19); q = R(11, 49); } while (b % 10 === 0 || q % 10 === 0 || (b * q) % 10 === 0);
        return decP(eq(`${dec((b * q) / 100)} ÷ ${dec(b / 10)} = ${B}`), q / 10, `둘 다 10배 하면 ${dec((b * q) / 10)} ÷ ${b} = ${dec(q / 10)}`);
      }
      let b, q;
      do {
        b = R(11, 49);
        const step = 10 / gcd(b, 10);
        q = step * R(1, 9);
      } while (b % 10 === 0 || (b * q) % 100 === 0);
      return decP(eq(`${dec((b * q) / 100)} ÷ ${dec(b / 100)} = ${B}`), q, `둘 다 100배 하면 ${b * q} ÷ ${b} = ${q}`);
    }],
    ["d62f", "(자연수)÷(소수)", false, () => {
      let b; do { b = R(2, 29); } while (b % 10 === 0);
      const step = 10 / gcd(b, 10);
      const q = step * R(1, 9);
      const a = (b * q) / 10;
      return decP(eq(`${a} ÷ ${dec(b / 10)} = ${B}`), q, `둘 다 10배 하면 ${a * 10} ÷ ${b} = ${q}`);
    }]
  ]);

  /* ---------- 코드 생성·해석 ---------- */
  function make(code) {
    if (typeof code !== "string") return null;
    const m = code.trim().match(/^([a-z0-9]+(?:\.[a-z0-9]+)*)-(\d+)-(\d+)$/);
    if (!m) return null;
    const types = m[1].split(".");
    if (!types.length || types.some(id => !TYPES[id])) return null;
    const count = +m[2], seed = +m[3];
    if (!Number.isInteger(count) || count < 1 || count > 200 || !Number.isSafeInteger(seed)) return null;

    rand = mulberry32(seed);
    const plan = [];
    for (let i = 0; i < count; i++) plan.push(types[i % types.length]);
    if (types.length > 1) shuffle(plan);

    const seen = new Set(), items = [];
    for (const id of plan) {
      let p;
      for (let t = 0; t < 30; t++) {
        p = TYPES[id].gen();
        if (!seen.has(p.q)) break;
      }
      seen.add(p.q);
      items.push(p);
    }
    return { types, count, seed, items };
  }

  function todayCode(grade, date) {
    const g = +grade;
    const list = UNITS.filter(u => u.grade === g).flatMap(u => u.ids);
    if (!list.length) return null;
    let y, mo, d;
    if (typeof date === "string" && /^\d{4}-\d{1,2}-\d{1,2}$/.test(date.trim())) {
      [y, mo, d] = date.trim().split("-").map(Number);
    } else {
      const dt = date instanceof Date ? date : new Date();
      y = dt.getFullYear(); mo = dt.getMonth() + 1; d = dt.getDate();
    }
    const dayNum = Math.floor(Date.UTC(y, mo - 1, d) / 86400000);
    const idx = ((dayNum % list.length) + list.length) % list.length;
    const h = Math.imul(y * 10000 + mo * 100 + d, 2654435761) ^ Math.imul(g, 2246822519);
    const seed = 1000 + ((h >>> 0) % 9000);
    return `${list[idx]}-20-${seed}`;
  }

  window.SUHAK_DRILL = { UNITS, TYPES, make, todayCode };
})();
