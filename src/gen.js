/* 1you 수학교실 — 문제 만들기
   문제 하나 = { q: 문제(HTML), type, ans, why, choices? }
   type: num(자연수) · dec(소수) · frac(분수, 값이 같으면 정답) · qr(몫과 나머지) · choice(고르기)
   frac에 reduced:true 를 붙이면 기약분수로 써야 정답이에요. */
(() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const com = n => n.toLocaleString("ko-KR");
  const dec = x => String(+x.toFixed(6));
  const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const M = (w, n, d) => (w ? `${w}${F(n, d)}` : F(n, d));
  // 분수 값을 보기 좋게: 기약분수, 1보다 크면 대분수
  const nice = (n, d) => {
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    return n > d ? M(Math.floor(n / d), n % d, d) : F(n, d);
  };
  // 숫자·분수 뒤에 알맞은 조사 붙이기 (3을, 2를, 1로, 6으로 …)
  const DIG = "영일이삼사오육칠팔구";
  const j = (x, t) => {
    const s = String(x), fr = [...s.matchAll(/class="fr"><span>(\d+)<\/span>/g)].pop();
    const plain = fr ? fr[1] : s.replace(/<[^>]*>/g, "").replace(/[□\s]/g, "");
    const last = plain.slice(-1);
    let syl = last;
    if (/\d/.test(last)) syl = /0$/.test(plain) && !plain.includes(".") && plain !== "0" ? "십" : DIG[+last];
    const k = syl.charCodeAt(0) - 0xac00, jong = k >= 0 && k < 11172 ? k % 28 : 0, has = jong > 0;
    const P = { 은는: has ? "은" : "는", 이가: has ? "이" : "가", 을를: has ? "을" : "를", 과와: has ? "과" : "와",
      으로: has && jong !== 8 ? "으로" : "로", 이에요: has ? "이에요" : "예요", 이라서: has ? "이라서" : "라서" };
    return s + P[t];
  };
  const B = '<span class="box">□</span>';
  const eq = s => `<div class="eq">${s}</div>`;
  const num = (q, ans, why) => ({ q, type: "num", ans, why });
  const frac = (q, n, d, why, reduced) => ({ q, type: "frac", ans: [n, d], why, reduced });
  // 가르기·모으기 그림 (□는 파란 글자)
  const node = (x, y, v) => `<circle cx="${x}" cy="${y}" r="30"/><text x="${x}" y="${y + 12}"${v === "□" ? ' class="bx"' : ""}>${v}</text>`;
  const svgTree = (inner) => `<svg class="tree" viewBox="0 0 220 180" role="img" aria-label="수 가르기 모으기 그림">${inner}</svg>`;
  const tree = (top, l, r) => svgTree(`<line x1="96" y1="62" x2="58" y2="122"/><line x1="124" y1="62" x2="162" y2="122"/>${node(110, 36, top)}${node(45, 144, l)}${node(175, 144, r)}`);
  const tree2 = (l, r, bottom) => svgTree(`<line x1="58" y1="58" x2="96" y2="118"/><line x1="162" y1="58" x2="124" y2="118"/>${node(45, 36, l)}${node(175, 36, r)}${node(110, 144, bottom)}`);
  // 직육면체·정육면체 겨냥도 SVG (g5-cuboid · g6-volume 공용)
  const cuboidSVG = (w, d, h, opts = {}) => {
    const vw = 250, vh = 156;
    const kx = 0.44, ky = 0.34;
    const sc = Math.min(136 / (w + kx * d), 92 / (h + ky * d));
    const pw = +(w * sc).toFixed(1), ph = +(h * sc).toFixed(1);
    const dx = +(d * kx * sc).toFixed(1), dy = +(d * ky * sc).toFixed(1);
    const x0 = +((vw - (pw + dx)) / 2 + 4).toFixed(1);
    const y0 = +((vh + (ph + dy)) / 2 - 4).toFixed(1);
    const x1 = +(x0 + pw).toFixed(1), y1 = +(y0 - ph).toFixed(1);
    const bx0 = +(x0 + dx).toFixed(1), by0 = +(y0 - dy).toFixed(1);
    const bx1 = +(x1 + dx).toFixed(1), by1 = +(y1 - dy).toFixed(1);
    const faces =
      `<polygon points="${x0},${y1} ${x1},${y1} ${bx1},${by1} ${bx0},${by1}" fill="#F7FAFF"/>` +
      `<polygon points="${x1},${y0} ${bx1},${by0} ${bx1},${by1} ${x1},${y1}" fill="#DCE8FE"/>` +
      `<polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1} ${x0},${y1}" fill="#EEF4FF"/>`;
    // 보이지 않는 모서리 3개 (점선)
    const hidden =
      `<line x1="${x0}" y1="${y0}" x2="${bx0}" y2="${by0}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>` +
      `<line x1="${bx0}" y1="${by0}" x2="${bx1}" y2="${by0}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>` +
      `<line x1="${bx0}" y1="${by0}" x2="${bx0}" y2="${by1}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    // 보이는 모서리 9개 (실선)
    const visible =
      `<polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1} ${x0},${y1}" fill="none" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<polyline points="${x0},${y1} ${bx0},${by1} ${bx1},${by1} ${bx1},${by0} ${x1},${y0}" fill="none" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<line x1="${x1}" y1="${y1}" x2="${bx1}" y2="${by1}" stroke="#1B2433" stroke-width="2.2"/>`;
    let labels = "";
    if (!opts.noLabels) {
      const wTxt = opts.hide === "w" ? "□ cm" : `${w} cm`;
      const dTxt = opts.hide === "d" ? "□ cm" : `${d} cm`;
      const hTxt = opts.hide === "h" ? "□ cm" : `${h} cm`;
      const dMx = +((x1 + bx1) / 2).toFixed(1), dMy = +((y0 + by0) / 2).toFixed(1);
      labels =
        `<text x="${+(x0 + pw / 2).toFixed(1)}" y="${+(y0 + 17).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle">${wTxt}</text>` +
        `<text x="${+(dMx + 8).toFixed(1)}" y="${+(dMy + 12).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="start" dominant-baseline="central">${dTxt}</text>` +
        `<text x="${+(x0 - 8).toFixed(1)}" y="${+(y0 - ph / 2).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="end" dominant-baseline="central">${hTxt}</text>`;
    }
    const aria = opts.aria || (w === d && d === h ? "정육면체 겨냥도 그림" : "직육면체 겨냥도 그림");
    return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${aria}">${faces}${hidden}${visible}${labels}</svg>`;
  };
  const pickCuboidDims = () => {
    let w, d, h;
    do {
      w = R(2, 12);
      d = R(2, 12);
      h = R(2, 12);
    } while ((w === d && d === h) || Math.max(w, d, h) > Math.min(w, d, h) * 3);
    return [w, d, h];
  };

  const G = {
    /* ---------- 1학년 ---------- */
    "g1-n9"() {
      const m = R(0, 2);
      if (m === 0) {
        const n = R(1, 9), e = pick(["🍎", "⭐", "🐟", "🚗", "🌷", "🐥"]);
        return num(`<div class="emo">${e.repeat(n)}</div>몇 개일까요?`, n, `하나, 둘, 셋… 세어 보면 ${n}개예요.`);
      }
      if (m === 1) { const n = R(1, 8); return num(`${n}보다 1 큰 수는?`, n + 1, `${n} 다음 수는 ${j(n + 1, "이에요")}.`); }
      const n = R(2, 9); return num(`${n}보다 1 작은 수는?`, n - 1, `${n} 바로 앞의 수는 ${j(n - 1, "이에요")}.`);
    },
    "g1-split"() {
      const t = R(2, 9), a = R(1, t - 1);
      if (Math.random() < 0.5) return num(`가르기를 해요. □에 알맞은 수는?${tree(t, a, "□")}`, t - a, `${j(t, "은는")} ${j(a, "과와")} ${j(t - a, "으로")} 가를 수 있어요.`);
      return num(`모으기를 해요. □에 알맞은 수는?${tree2(a, t - a, "□")}`, t, `${j(a, "과와")} ${j(t - a, "을를")} 모으면 ${j(t, "이에요")}.`);
    },
    "g1-add9"() { const a = R(1, 8), b = R(1, 9 - a); return num(eq(`${a} + ${b} = ${B}`), a + b, `${a}에서 ${b}만큼 이어 세면 ${j(a + b, "이에요")}.`); },
    "g1-sub9"() { const a = R(2, 9), b = R(1, a); return num(eq(`${a} − ${b} = ${B}`), a - b, `${a}에서 ${b}만큼 거꾸로 세면 ${j(a - b, "이에요")}.`); },
    "g1-n50"() {
      const m = R(0, 2);
      if (m === 0) { const t = R(1, 4), o = R(0, 9); return num(`10개씩 묶음 ${t}개와 낱개 ${o}개는?`, t * 10 + o, `10개씩 묶음 ${t}개는 ${t * 10}, 낱개 ${o}개를 더하면 ${j(t * 10 + o, "이에요")}.`); }
      if (m === 1) { const n = R(10, 48); return num(`${n}보다 1 큰 수는?`, n + 1, `${n} 다음 수는 ${j(n + 1, "이에요")}.`); }
      const n = R(10, 47); return num(`${j(n, "과와")} ${n + 2} 사이에 있는 수는?`, n + 1, `${n}, ${n + 1}, ${n + 2} 순서예요.`);
    },
    "g1-n100"() {
      const m = R(0, 2);
      if (m === 0) { const t = R(5, 9), o = R(0, 9); return num(`10개씩 묶음 ${t}개와 낱개 ${o}개는?`, t * 10 + o, `10개씩 묶음 ${t}개는 ${t * 10}, 낱개 ${o}개를 더하면 ${j(t * 10 + o, "이에요")}.`); }
      if (m === 1) { const n = R(50, 89); return num(`${n}보다 10 큰 수는?`, n + 10, `10개씩 묶음이 하나 늘어서 ${j(n + 10, "이에요")}.`); }
      const n = R(50, 98); return num(`${n}보다 1 큰 수는?`, n + 1, `${n} 다음 수는 ${j(n + 1, "이에요")}.`);
    },
    "g1-make10"() {
      const a = R(1, 9);
      if (Math.random() < 0.6) return num(eq(`${a} + ${B} = 10`), 10 - a, `${j(a, "과와")} ${j(10 - a, "을를")} 모으면 10이에요.`);
      return num(eq(`10 − ${a} = ${B}`), 10 - a, `10은 ${j(a, "과와")} ${j(10 - a, "으로")} 가를 수 있어요.`);
    },
    "g1-addc"() {
      const a = R(2, 9), b = R(Math.max(2, 11 - a), 9), k = 10 - a;
      return num(eq(`${a} + ${b} = ${B}`), a + b, `${j(b, "을를")} ${j(k, "과와")} ${j(b - k, "으로")} 갈라요. ${a} + ${k} = 10, 10 + ${b - k} = ${a + b}`);
    },
    "g1-subb"() {
      const a = R(11, 18), o = a - 10, b = R(o + 1, 9);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `${a}에서 ${j(o, "을를")} 먼저 빼면 10, 10에서 ${j(b - o, "을를")} 더 빼면 ${j(a - b, "이에요")}.`);
    },
    "g1-pattern"() {
      if (Math.random() < 0.5) {
        const pool = shuffle(["🔴", "🔵", "🟡", "🟢", "⭐", "🌸", "🐶", "🍀"]);
        const kind = pick(["AB", "AAB", "ABB", "ABC"]);
        const unit = kind === "AB" ? [pool[0], pool[1]]
          : kind === "AAB" ? [pool[0], pool[0], pool[1]]
          : kind === "ABB" ? [pool[0], pool[1], pool[1]]
          : [pool[0], pool[1], pool[2]];
        const len = R(8, 10);
        const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
        const pos = Math.random() < 0.45 ? len - 1 : R(unit.length + 1, len - 2);
        const ans = seq[pos];
        const opts = new Set(unit);
        for (const e of pool) { if (opts.size >= 4) break; opts.add(e); }
        const row = seq.map((e, i) => (i === pos ? "❓" : e)).join("");
        return {
          q: `<div class="emo" style="white-space:nowrap;font-size:clamp(18px,6vw,34px);letter-spacing:2px">${row}</div>규칙을 찾아 ❓에 알맞은 것을 고르세요.`,
          type: "choice",
          ans,
          choices: shuffle([...opts]),
          why: `${unit.join(" ")} 모양이 차례대로 반복돼요. 그래서 ❓에는 ${ans} 모양이 와요.`
        };
      }
      const d = pick([1, 2, 5, 10]);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const len = pick([5, 6]);
      const start = dir === 1 ? R(1, 100 - d * (len - 1)) : R(1 + d * (len - 1), 100);
      const seq = Array.from({ length: len }, (_, i) => start + dir * d * i);
      const pos = Math.random() < 0.4 ? len - 1 : R(1, len - 2);
      const ans = seq[pos];
      const disp = seq.map((n, i) => (i === pos ? B : n)).join(", ");
      const why = dir === 1
        ? `${d}씩 커지는 규칙이에요. ${seq[pos - 1]}보다 ${d} 큰 수는 ${j(ans, "이에요")}.`
        : `${d}씩 작아지는 규칙이에요. ${seq[pos - 1]}보다 ${d} 작은 수는 ${j(ans, "이에요")}.`;
      return num(`규칙을 찾아 □에 알맞은 수를 쓰세요.${eq(disp)}`, ans, why);
    },
    "g1-shape"() {
      const m = R(0, 2);
      if (m === 0) {
        const groups = [
          ["상자 모양", [["📦", "택배 상자"], ["🎁", "선물 상자"], ["🧊", "얼음 조각"], ["🧱", "벽돌"], ["🎲", "주사위"]], "평평한 면이 있고 뾰족한 부분이 있는 상자 모양이에요."],
          ["둥근기둥 모양", [["🥫", "통조림 캔"], ["🧻", "두루마리 휴지"], ["🔋", "건전지"], ["🥁", "북"], ["🕯️", "초"]], "위아래는 평평하고 옆은 둥글게 굴러가는 둥근기둥 모양이에요."],
          ["공 모양", [["⚽", "축구공"], ["🏀", "농구공"], ["⚾", "야구공"], ["🎾", "테니스공"], ["🍊", "귤"]], "어느 쪽으로나 데굴데굴 잘 굴러가는 공 모양이에요."]
        ];
        const [ans, items, desc] = pick(groups);
        const [emo, label] = pick(items);
        const svg = `<svg viewBox="0 0 140 112" width="140" height="112" style="display:block;margin:0 auto 8px;max-width:100%" role="img" aria-label="${label}">` +
          `<text x="70" y="60" font-size="76" text-anchor="middle" dominant-baseline="central">${emo}</text></svg>`;
        return {
          q: `${svg}어떤 모양일까요?`,
          type: "choice",
          ans,
          choices: shuffle(["상자 모양", "둥근기둥 모양", "공 모양"]),
          why: `${j(label, "은는")} ${desc}`
        };
      }
      if (m === 1) {
        const total = R(6, 10);
        const target = pick(["sq", "tri", "cir"]);
        const others = ["sq", "tri", "cir"].filter(k => k !== target);
        const cnt = R(1, Math.min(5, total - 2));
        const kinds = shuffle([...Array(cnt).fill(target), ...Array.from({ length: total - cnt }, () => pick(others))]);
        const slots = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, total);
        const colors = ["#4285F4", "#34A853", "#EA4335", "#FBBC04", "#9C5BF5", "#19A5A0"];
        const shapes = slots.map((sl, idx) => {
          const cx = 36 + (sl % 5) * 52 + R(-6, 6);
          const cy = 48 + Math.floor(sl / 5) * 84 + R(-7, 7);
          const r = R(15, 21), col = pick(colors), k = kinds[idx];
          if (k === "cir") {
            return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#1B2433" stroke-width="2.2"/>`;
          }
          if (k === "sq") {
            const w = Math.round(r * 1.75), h = Math.round(r * pick([1.3, 1.65, 1.85]));
            const rot = R(-20, 20);
            return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="2" fill="${col}" stroke="#1B2433" stroke-width="2.2" transform="rotate(${rot} ${cx} ${cy})"/>`;
          }
          const rot = pick([0, -20, 20, -35, 35, 180]);
          const pts = `${cx},${cy - r - 2} ${cx - r - 1},${cy + r} ${cx + r + 1},${cy + r}`;
          return `<polygon points="${pts}" fill="${col}" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round" transform="rotate(${rot} ${cx} ${cy})"/>`;
        }).join("");
        const sym = { sq: "■", tri: "▲", cir: "●" }[target];
        const svg = `<svg viewBox="0 0 280 180" width="280" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="여러 가지 모양 그림">` +
          `<rect x="4" y="4" width="272" height="172" rx="14" fill="#F8FAFD" stroke="#D8E1EE" stroke-width="2"/>${shapes}</svg>`;
        return num(`${svg}${sym} 모양은 모두 몇 개일까요?`, cnt, `그림에서 ${sym} 모양을 하나씩 세어 보면 모두 ${cnt}개예요.`);
      }
      const [q, ans, why] = pick([
        ["뾰족한 부분이 4군데인 모양은?", "■ 모양", "■ 모양은 뾰족한 부분이 4군데예요."],
        ["뾰족한 부분이 4군데이고 곧은 선이 4개인 모양은?", "■ 모양", "■ 모양은 뾰족한 부분이 4군데, 곧은 선이 4개예요."],
        ["뾰족한 부분이 3군데인 모양은?", "▲ 모양", "▲ 모양은 뾰족한 부분이 3군데예요."],
        ["뾰족한 부분이 3군데이고 곧은 선이 3개인 모양은?", "▲ 모양", "▲ 모양은 뾰족한 부분이 3군데, 곧은 선이 3개예요."],
        ["뾰족한 부분이 없는 둥근 모양은?", "● 모양", "● 모양은 뾰족한 부분이 없고 둥글어요."],
        ["뾰족한 부분과 곧은 선이 모두 없는 모양은?", "● 모양", "● 모양은 뾰족한 부분도 없고 곧은 선도 없어요."]
      ]);
      return { q, type: "choice", ans, choices: shuffle(["■ 모양", "▲ 모양", "● 모양"]), why };
    },
    "g1-compare"() {
      const m = R(0, 3);
      if (m === 0) {
        const cnt = Math.random() < 0.65 ? 3 : 2;
        const labels = cnt === 3 ? ["가", "나", "다"] : ["가", "나"];
        const lens = shuffle(cnt === 3 ? [72, 134, 198] : [82, 192]);
        const cols = shuffle(["#4285F4", "#34A853", "#EA4335", "#FBBC04"]);
        const pencil = Math.random() < 0.5;
        const ys = cnt === 3 ? [42, 92, 142] : [62, 122];
        const bars = labels.map((lb, i) => {
          const y = ys[i], L = lens[i], col = cols[i];
          const txt = `<text x="26" y="${y}" font-size="20" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${lb}</text>`;
          if (pencil) {
            const bx = 54, bw = L - 22;
            return txt +
              `<rect x="${bx}" y="${y - 11}" width="${bw}" height="22" rx="3" fill="${col}" stroke="#1B2433" stroke-width="2"/>` +
              `<polygon points="${bx + bw},${y - 11} ${bx + L},${y} ${bx + bw},${y + 11}" fill="#F6D7A7" stroke="#1B2433" stroke-width="2" stroke-linejoin="round"/>` +
              `<polygon points="${bx + L - 8},${y - 4} ${bx + L},${y} ${bx + L - 8},${y + 4}" fill="#1B2433"/>`;
          }
          return txt + `<rect x="54" y="${y - 12}" width="${L}" height="24" rx="7" fill="${col}" stroke="#1B2433" stroke-width="2"/>`;
        }).join("");
        const svg = `<svg viewBox="0 0 280 180" width="280" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="길이 비교 그림">` +
          `<line x1="54" y1="16" x2="54" y2="164" stroke="#8C99AC" stroke-width="2" stroke-dasharray="5 4"/>${bars}</svg>`;
        const wantLong = Math.random() < 0.5;
        const idx = wantLong ? lens.indexOf(Math.max(...lens)) : lens.indexOf(Math.min(...lens));
        const ans = labels[idx];
        const q = cnt === 3 ? (wantLong ? "가장 긴 것은?" : "가장 짧은 것은?") : (wantLong ? "더 긴 것은?" : "더 짧은 것은?");
        const why = cnt === 3
          ? `왼쪽 끝을 맞추어 보면 ${j(ans, "이가")} 가장 ${wantLong ? "길어요" : "짧아요"}.`
          : `왼쪽 끝을 맞추어 보면 ${j(ans, "이가")} 더 ${wantLong ? "길어요" : "짧아요"}.`;
        return { q: `${svg}${q}`, type: "choice", ans, choices: labels, why };
      }
      if (m === 1) {
        const heavyIdx = R(0, 1);
        const angle = heavyIdx === 0 ? -13 : 13;
        const cols = shuffle(["#4285F4", "#EA4335", "#34A853", "#9C5BF5"]);
        const svg = `<svg viewBox="0 0 280 180" width="280" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="시소 무게 비교 그림">` +
          `<line x1="20" y1="162" x2="260" y2="162" stroke="#8C99AC" stroke-width="2.5" stroke-linecap="round"/>` +
          `<polygon points="140,118 118,162 162,162" fill="#D8E1EE" stroke="#1B2433" stroke-width="2.5" stroke-linejoin="round"/>` +
          `<g transform="rotate(${angle} 140 118)">` +
            `<rect x="34" y="112" width="212" height="12" rx="5" fill="#F4C542" stroke="#1B2433" stroke-width="2.2"/>` +
            `<rect x="46" y="68" width="46" height="44" rx="8" fill="${cols[0]}" stroke="#1B2433" stroke-width="2.2"/>` +
            `<text x="69" y="91" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" dominant-baseline="central">가</text>` +
            `<rect x="188" y="68" width="46" height="44" rx="8" fill="${cols[1]}" stroke="#1B2433" stroke-width="2.2"/>` +
            `<text x="211" y="91" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" dominant-baseline="central">나</text>` +
          `</g><circle cx="140" cy="118" r="5" fill="#1B2433"/></svg>`;
        const wantHeavy = Math.random() < 0.5;
        const ans = wantHeavy ? (heavyIdx === 0 ? "가" : "나") : (heavyIdx === 0 ? "나" : "가");
        const q = wantHeavy ? "더 무거운 것은?" : "더 가벼운 것은?";
        const why = wantHeavy
          ? `시소에서 아래로 내려간 쪽이 더 무거워요. 그래서 ${j(ans, "이가")} 더 무거워요.`
          : `시소에서 위로 올라간 쪽이 더 가벼워요. 그래서 ${j(ans, "이가")} 더 가벼워요.`;
        return { q: `${svg}${q}`, type: "choice", ans, choices: ["가", "나"], why };
      }
      if (m === 2) {
        const bigIdx = R(0, 1);
        const bigLb = bigIdx === 0 ? "가" : "나", smLb = bigIdx === 0 ? "나" : "가";
        const [c1, c2] = shuffle([["#D6E7FF", "#2B6CE4"], ["#FFE8C2", "#D97706"], ["#D7F5E3", "#1E9E52"], ["#FFD8D6", "#D93025"]]);
        const svg = `<svg viewBox="0 0 280 180" width="280" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="넓이 비교 그림">` +
          `<rect x="44" y="22" width="192" height="136" rx="6" fill="${c1[0]}" stroke="${c1[1]}" stroke-width="3"/>` +
          `<rect x="44" y="72" width="106" height="86" rx="6" fill="${c2[0]}" stroke="${c2[1]}" stroke-width="3"/>` +
          `<text x="97" y="116" font-size="24" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${smLb}</text>` +
          `<text x="192" y="68" font-size="24" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${bigLb}</text></svg>`;
        const wantWide = Math.random() < 0.5;
        const ans = wantWide ? bigLb : smLb;
        const q = wantWide ? "더 넓은 것은?" : "더 좁은 것은?";
        const why = wantWide
          ? `두 사각형을 맞대어 겹쳤을 때 밖으로 더 크게 남는 ${j(ans, "이가")} 더 넓어요.`
          : `두 사각형을 맞대어 겹쳤을 때 안쪽에 쏙 들어가는 ${j(ans, "이가")} 더 좁아요.`;
        return { q: `${svg}${q}`, type: "choice", ans, choices: ["가", "나"], why };
      }
      const cnt = Math.random() < 0.5 ? 2 : 3;
      const labels = cnt === 3 ? ["가", "나", "다"] : ["가", "나"];
      const hs = shuffle(cnt === 3 ? [22, 56, 92] : [26, 88]);
      const xs = cnt === 3 ? [24, 110, 196] : [58, 162];
      const cups = labels.map((lb, i) => {
        const x = xs[i], h = hs[i], y = 136 - h;
        return `<rect x="${x + 2}" y="${y}" width="56" height="${h}" fill="#7CC0FA"/>` +
          `<line x1="${x + 2}" y1="${y}" x2="${x + 58}" y2="${y}" stroke="#1E78D6" stroke-width="2.5"/>` +
          `<path d="M${x},28 L${x},136 L${x + 60},136 L${x + 60},28" fill="none" stroke="#1B2433" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
          `<text x="${x + 30}" y="160" font-size="20" font-weight="900" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${lb}</text>`;
      }).join("");
      const svg = `<svg viewBox="0 0 280 180" width="280" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="들이 비교 그림">${cups}</svg>`;
      const wantMore = Math.random() < 0.5;
      const idx = wantMore ? hs.indexOf(Math.max(...hs)) : hs.indexOf(Math.min(...hs));
      const ans = labels[idx];
      const q = cnt === 3
        ? (wantMore ? "물이 가장 많이 담긴 것은?" : "물이 가장 적게 담긴 것은?")
        : (wantMore ? "물이 더 많이 담긴 것은?" : "물이 더 적게 담긴 것은?");
      const why = cnt === 3
        ? `모양과 크기가 같은 그릇에서는 물의 높이가 가장 ${wantMore ? "높은" : "낮은"} 쪽이 가장 ${wantMore ? "많아요" : "적어요"}. 그래서 ${j(ans, "이가")} 가장 ${wantMore ? "많아요" : "적어요"}.`
        : `모양과 크기가 같은 그릇에서는 물의 높이가 더 ${wantMore ? "높은" : "낮은"} 쪽이 더 ${wantMore ? "많아요" : "적어요"}. 그래서 ${j(ans, "이가")} 더 ${wantMore ? "많아요" : "적어요"}.`;
      return { q: `${svg}${q}`, type: "choice", ans, choices: labels, why };
    },
    "g1-clock"() {
      const h = R(1, 12), half = Math.random() < 0.5;
      const nextH = (h % 12) + 1, prevH = ((h + 10) % 12) + 1;
      const pt = (deg, r) => {
        const a = (deg - 90) * Math.PI / 180;
        return [+(108 + r * Math.cos(a)).toFixed(1), +(108 + r * Math.sin(a)).toFixed(1)];
      };
      let marks = "";
      for (let i = 1; i <= 12; i++) {
        const deg = i * 30, major = i % 3 === 0;
        const [x1, y1] = pt(deg, major ? 89 : 91), [x2, y2] = pt(deg, 97);
        const [tx, ty] = pt(deg, 76);
        marks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? "#1B2433" : "#556072"}" stroke-width="${major ? 2.6 : 1.6}" stroke-linecap="round"/>`;
        marks += `<text x="${tx}" y="${ty}" font-size="19" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${i}</text>`;
      }
      const [mx, my] = pt(half ? 180 : 0, 64);
      const [hx, hy] = pt((h % 12) * 30 + (half ? 15 : 0), 44);
      const svg = `<svg viewBox="0 0 216 216" width="216" height="216" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="시계 그림">` +
        `<circle cx="108" cy="108" r="100" fill="#fff" stroke="#1B2433" stroke-width="4"/>${marks}` +
        `<line x1="108" y1="108" x2="${mx}" y2="${my}" stroke="#4285F4" stroke-width="4.5" stroke-linecap="round"/>` +
        `<line x1="108" y1="108" x2="${hx}" y2="${hy}" stroke="#EA4335" stroke-width="7.5" stroke-linecap="round"/>` +
        `<circle cx="108" cy="108" r="6" fill="#1B2433"/><circle cx="108" cy="108" r="2" fill="#fff"/></svg>`;
      const fmt = (hh, hf) => (hf ? `${hh}시 30분` : `${hh}시`);
      const ans = fmt(h, half);
      const opts = new Set([ans, fmt(h, !half)]);
      opts.add(fmt(nextH, half && Math.random() < 0.5));
      for (const c of shuffle([fmt(nextH, false), fmt(nextH, true), fmt(prevH, false), fmt(prevH, true), fmt(((h + 5) % 12) + 1, half)])) {
        if (opts.size >= 4) break;
        opts.add(c);
      }
      while (opts.size < 4) opts.add(fmt(R(1, 12), Math.random() < 0.5));
      const why = half
        ? `짧은바늘이 ${j(h, "과와")} ${nextH} 사이에 있고, 긴바늘이 6을 가리켜요. 그래서 ${ans}이에요.`
        : `짧은바늘이 ${j(h, "을를")}, 긴바늘이 12를 가리켜요. 그래서 ${ans}예요.`;
      return { q: `${svg}몇 시일까요?`, type: "choice", ans, choices: shuffle([...opts]), why };
    },

    /* ---------- 2학년 ---------- */
    "g2-n3"() {
      const m = R(0, 2);
      if (m === 0) { const h = R(1, 9), t = R(0, 9), o = R(0, 9); return num(`100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는?`, h * 100 + t * 10 + o, `${h * 100} + ${t * 10} + ${o} = ${h * 100 + t * 10 + o}`); }
      if (m === 1) {
        const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), n = d[0] * 100 + d[1] * 10 + d[2], i = R(0, 2), v = d[i] * [100, 10, 1][i];
        return num(`${n}에서 숫자 ${j(d[i], "은는")} 얼마를 나타낼까요?`, v, `${j(d[i], "은는")} ${["백", "십", "일"][i]}의 자리 숫자라서 ${j(v, "을를")} 나타내요.`);
      }
      const n = R(100, 899); return num(`${n}보다 100 큰 수는?`, n + 100, `백의 자리 숫자가 1 커져서 ${j(n + 100, "이에요")}.`);
    },
    "g2-n4"() {
      const m = R(0, 2);
      if (m === 0) { const a = R(1, 9), h = R(0, 9), t = R(0, 9), o = R(0, 9), n = a * 1000 + h * 100 + t * 10 + o; return num(`1000이 ${a}개, 100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는?`, n, `${a * 1000} + ${h * 100} + ${t * 10} + ${o} = ${n}`); }
      if (m === 1) {
        const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], i = R(0, 3), v = d[i] * [1000, 100, 10, 1][i];
        return num(`${n}에서 숫자 ${j(d[i], "은는")} 얼마를 나타낼까요?`, v, `${j(d[i], "은는")} ${["천", "백", "십", "일"][i]}의 자리 숫자라서 ${j(v, "을를")} 나타내요.`);
      }
      const n = R(1000, 8999); return num(`${n}보다 1000 큰 수는?`, n + 1000, `천의 자리 숫자가 1 커져서 ${j(n + 1000, "이에요")}.`);
    },
    "g2-add2"() {
      let a, b; do { a = R(12, 89); b = R(12, 89); } while (a % 10 + b % 10 < 10);
      return num(eq(`${a} + ${b} = ${B}`), a + b, `일의 자리 ${a % 10} + ${b % 10} = ${a % 10 + b % 10}, 10을 십의 자리로 받아올려요. 답은 ${a + b}`);
    },
    "g2-sub2"() {
      let a, b; do { a = R(30, 99); b = R(11, a - 5); } while (a % 10 >= b % 10);
      return num(eq(`${a} − ${b} = ${B}`), a - b, `일의 자리 ${a % 10}에서 ${j(b % 10, "을를")} 뺄 수 없어서 십의 자리에서 10을 받아내려요: ${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}. 답은 ${a - b}`);
    },
    "g2-three"() {
      const a = R(10, 50), b = R(5, 40), m = R(0, 2);
      if (m === 0) { const c = R(5, 30); return num(eq(`${a} + ${b} + ${c} = ${B}`), a + b + c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${a + b + c}`); }
      if (m === 1) { const c = R(1, a + b - 1); return num(eq(`${a} + ${b} − ${c} = ${B}`), a + b - c, `앞에서부터: ${a} + ${b} = ${a + b}, ${a + b} − ${c} = ${a + b - c}`); }
      const b2 = R(1, a - 1), c = R(5, 30); return num(eq(`${a} − ${b2} + ${c} = ${B}`), a - b2 + c, `앞에서부터: ${a} − ${b2} = ${a - b2}, ${a - b2} + ${c} = ${a - b2 + c}`);
    },
    ...Object.fromEntries([["g2-m25", [2, 5]], ["g2-m36", [3, 6]], ["g2-m48", [4, 8]], ["g2-m79", [7, 9]]].map(([id, set]) => [id, () => {
      const a = pick(set), b = R(1, 9);
      if (Math.random() < 0.7) return num(eq(`${a} × ${b} = ${B}`), a * b, `${a}씩 ${b}번 더하면 ${j(a * b, "이에요")}. (${a}단)`);
      return num(eq(`${a} × ${B} = ${a * b}`), b, `${a}단에서 ${j(a * b, "이가")} 나오는 곳: ${a} × ${b} = ${a * b}`);
    }])),
    "g2-m10"() {
      const n = R(1, 9), m = R(0, 3);
      if (m === 0) return num(eq(`1 × ${n} = ${B}`), n, `1에 어떤 수를 곱하면 그 수가 돼요.`);
      if (m === 1) return num(eq(`${n} × 1 = ${B}`), n, `어떤 수에 1을 곱하면 그 수 그대로예요.`);
      if (m === 2) return num(eq(`0 × ${n} = ${B}`), 0, `0에 어떤 수를 곱해도 0이에요.`);
      return num(eq(`${n} × 0 = ${B}`), 0, `어떤 수에 0을 곱하면 0이에요.`);
    },
    "g2-length"() {
      const m = R(0, 3);
      if (m === 0) {
        const mt = R(1, 9), cm = R(0, 99), ans = mt * 100 + cm;
        if (cm === 0) return num(eq(`${mt} m = ${B} cm`), ans, `1 m = 100 cm이므로 ${mt} m = ${ans} cm예요.`);
        return num(eq(`${mt} m ${cm} cm = ${B} cm`), ans, `1 m = 100 cm이므로 ${mt} m는 ${mt * 100} cm예요. ${mt * 100} + ${cm} = ${ans} cm예요.`);
      }
      if (m === 1) {
        const mt = R(1, 9), cm = R(1, 99), tot = mt * 100 + cm;
        if (Math.random() < 0.5) {
          return num(eq(`${tot} cm = ${mt} m ${B} cm`), cm, `100 cm = 1 m이므로 ${tot} cm에서 ${mt * 100} cm는 ${mt} m이고, 남은 길이는 ${cm} cm예요.`);
        }
        return num(eq(`${tot} cm = ${B} m ${cm} cm`), mt, `100 cm = 1 m이므로 ${mt * 100} cm는 ${mt} m예요. 그래서 ${tot} cm = ${mt} m ${cm} cm예요.`);
      }
      if (m === 2) {
        const m1 = R(1, 4), m2 = R(1, 4);
        const carry = Math.random() < 0.5;
        const c1 = carry ? R(20, 95) : R(5, 85);
        const c2 = carry ? R(100 - c1, 95) : R(5, 95 - c1);
        const t1 = m1 * 100 + c1, t2 = m2 * 100 + c2, ans = t1 + t2;
        const why = carry
          ? `${m1} m ${c1} cm = ${t1} cm, ${m2} m ${c2} cm = ${t2} cm이므로 더하면 ${ans} cm예요. (${c1} + ${c2} = ${c1 + c2} cm에서 100 cm를 1 m로 받아올려요.)`
          : `${m1} m ${c1} cm = ${t1} cm, ${m2} m ${c2} cm = ${t2} cm예요. 두 길이를 더하면 ${t1} + ${t2} = ${ans} cm예요.`;
        return num(eq(`${m1} m ${c1} cm + ${m2} m ${c2} cm = ${B} cm`), ans, why);
      }
      const m1 = R(2, 9), m2 = R(1, m1 - 1);
      const borrow = Math.random() < 0.5;
      let c1, c2;
      if (borrow) { c1 = R(5, 85); c2 = R(c1 + 5, 95); }
      else { c2 = R(5, 85); c1 = R(c2, 95); }
      const t1 = m1 * 100 + c1, t2 = m2 * 100 + c2, ans = t1 - t2;
      return num(eq(`${m1} m ${c1} cm − ${m2} m ${c2} cm = ${B} cm`), ans, `${m1} m ${c1} cm = ${t1} cm, ${m2} m ${c2} cm = ${t2} cm예요. ${t1} − ${t2} = ${ans} cm예요.`);
    },
    "g2-clock"() {
      const h = R(1, 12), k = R(1, 11), m = k * 5;
      const nextH = (h % 12) + 1;
      const pt = (deg, r) => {
        const a = (deg - 90) * Math.PI / 180;
        return [+(108 + r * Math.cos(a)).toFixed(1), +(108 + r * Math.sin(a)).toFixed(1)];
      };
      let marks = "";
      for (let i = 1; i <= 12; i++) {
        const deg = i * 30, major = i % 3 === 0;
        const [x1, y1] = pt(deg, major ? 89 : 91), [x2, y2] = pt(deg, 97);
        const [tx, ty] = pt(deg, 76);
        marks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? "#1B2433" : "#556072"}" stroke-width="${major ? 2.6 : 1.6}" stroke-linecap="round"/>`;
        marks += `<text x="${tx}" y="${ty}" font-size="19" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${i}</text>`;
      }
      const [mx, my] = pt(m * 6, 64);
      const [hx, hy] = pt((h % 12) * 30 + m * 0.5, 44);
      const svg = `<svg viewBox="0 0 216 216" width="216" height="216" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="시계 그림">` +
        `<circle cx="108" cy="108" r="100" fill="#fff" stroke="#1B2433" stroke-width="4"/>${marks}` +
        `<line x1="108" y1="108" x2="${mx}" y2="${my}" stroke="#4285F4" stroke-width="4.5" stroke-linecap="round"/>` +
        `<line x1="108" y1="108" x2="${hx}" y2="${hy}" stroke="#EA4335" stroke-width="7.5" stroke-linecap="round"/>` +
        `<circle cx="108" cy="108" r="6" fill="#1B2433"/><circle cx="108" cy="108" r="2" fill="#fff"/></svg>`;
      const fmt = (hh, mm) => `${hh}시 ${mm}분`;
      const ans = fmt(h, m);
      const opts = new Set([ans]);
      if (k !== m) opts.add(fmt(h, k));
      opts.add(fmt(nextH, m));
      const pmList = shuffle([m - 5, m + 5].filter(x => x >= 5 && x <= 55));
      for (const pm of pmList) {
        if (opts.size >= 4) break;
        opts.add(fmt(h, pm));
      }
      while (opts.size < 4) opts.add(fmt(R(1, 12), R(1, 11) * 5));
      const why = `짧은바늘이 ${j(h, "과와")} ${nextH} 사이라 ${h}시, 긴바늘이 ${j(k, "을를")} 가리켜 5 × ${k} = ${m}분이에요.`;
      return { q: `${svg}몇 시 몇 분일까요?`, type: "choice", ans, choices: shuffle([...opts]), why };
    },
    "g2-pattern"() {
      const m = R(0, 3);
      const tStyle = 'margin:10px auto;border-collapse:collapse;font-size:clamp(14px,4vw,18px);font-weight:800;max-width:100%;font-variant-numeric:tabular-nums';
      const tdBase = 'min-width:clamp(38px,11vw,52px);padding:6px 5px;border:1.5px solid #CDD5E1;text-align:center';
      if (m === 0) {
        // 덧셈표 일부 (3x3 ~ 4x4)
        const sz = pick([3, 4]);
        const r0 = R(1, 12), c0 = R(1, 12);
        const rows = Array.from({ length: sz }, (_, i) => r0 + i);
        const cols = Array.from({ length: sz }, (_, i) => c0 + i);
        const br = R(0, sz - 1), bc = R(0, sz - 1);
        const ans = rows[br] + cols[bc];
        const head = `<tr><th style="${tdBase};background:#D6E4FC;color:#1B2433;font-weight:900">+</th>` +
          cols.map(c => `<th style="${tdBase};background:#E3EDFE;color:#1a56c4">${c}</th>`).join("") + `</tr>`;
        const body = rows.map((rv, r) =>
          `<tr><th style="${tdBase};background:#E3EDFE;color:#1a56c4">${rv}</th>` +
          cols.map((cv, c) => r === br && c === bc
            ? `<td style="${tdBase};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${tdBase};background:#fff">${rv + cv}</td>`
          ).join("") + `</tr>`
        ).join("");
        const tbl = `<table style="${tStyle}" aria-label="덧셈표">${head}${body}</table>`;
        return num(`덧셈표의 규칙을 찾아 □에 알맞은 수를 쓰세요.${tbl}`, ans, `가로 ${rows[br]} 줄과 세로 ${cols[bc]} 줄이 만나는 칸이에요. ${rows[br]} + ${cols[bc]} = ${j(ans, "이에요")}.`);
      }
      if (m === 1) {
        // 곱셈표 (2~9단) 일부
        const sz = pick([3, 4]);
        const r0 = R(2, 10 - sz), c0 = R(2, 10 - sz);
        const rows = Array.from({ length: sz }, (_, i) => r0 + i);
        const cols = Array.from({ length: sz }, (_, i) => c0 + i);
        const br = R(0, sz - 1), bc = R(0, sz - 1);
        const ans = rows[br] * cols[bc];
        const head = `<tr><th style="${tdBase};background:#C9EBD2;color:#1B2433;font-weight:900">×</th>` +
          cols.map(c => `<th style="${tdBase};background:#E2F4E7;color:#1d7a3a">${c}</th>`).join("") + `</tr>`;
        const body = rows.map((rv, r) =>
          `<tr><th style="${tdBase};background:#E2F4E7;color:#1d7a3a">${rv}</th>` +
          cols.map((cv, c) => r === br && c === bc
            ? `<td style="${tdBase};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${tdBase};background:#fff">${rv * cv}</td>`
          ).join("") + `</tr>`
        ).join("");
        const tbl = `<table style="${tStyle}" aria-label="곱셈표">${head}${body}</table>`;
        return num(`곱셈표의 규칙을 찾아 □에 알맞은 수를 쓰세요.${tbl}`, ans, `가로 ${rows[br]} 줄과 세로 ${cols[bc]} 줄이 만나는 칸이에요. ${rows[br]} × ${cols[bc]} = ${j(ans, "이에요")}.`);
      }
      if (m === 2) {
        // 일정하게 커지거나 작아지는 수 배열 (2~10씩)
        const d = R(2, 10);
        const dir = Math.random() < 0.55 ? 1 : -1;
        const len = pick([5, 6]);
        const start = dir === 1 ? R(1, 50) : R(1 + d * (len - 1), 99);
        const seq = Array.from({ length: len }, (_, i) => start + dir * d * i);
        const pos = R(2, len - 1);
        const ans = seq[pos];
        const disp = seq.map((n, i) => (i === pos ? B : n)).join(", ");
        const why = dir === 1
          ? `${d}씩 커지는 규칙이에요. ${seq[pos - 1]} + ${d} = ${j(ans, "이에요")}.`
          : `${d}씩 작아지는 규칙이에요. ${seq[pos - 1]} − ${d} = ${j(ans, "이에요")}.`;
        return num(`규칙을 찾아 □에 알맞은 수를 쓰세요.${eq(disp)}`, ans, why);
      }
      // 무늬 규칙 (색과 모양이 다른 도형 SVG 반복, 보기 3개 글로)
      const cols = shuffle([
        { label: "빨간", hex: "#EA4335" },
        { label: "파란", hex: "#4285F4" },
        { label: "초록", hex: "#34A853" },
        { label: "노란", hex: "#FBBC04" }
      ]).slice(0, 3);
      const kinds = shuffle(["원", "세모", "네모"]);
      const shapes = kinds.map((k, i) => ({ kind: k, hex: cols[i].hex, name: `${cols[i].label} ${k}` }));
      const patKind = pick(["AB", "AAB", "ABB", "ABC"]);
      const unit = patKind === "AB" ? [shapes[0], shapes[1]]
        : patKind === "AAB" ? [shapes[0], shapes[0], shapes[1]]
        : patKind === "ABB" ? [shapes[0], shapes[1], shapes[1]]
        : [shapes[0], shapes[1], shapes[2]];
      const len = patKind === "AB" ? 7 : 8;
      const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
      const pos = patKind === "AB" ? pick([4, 5, 6]) : pick([5, 6, 7]);
      const ans = seq[pos].name;
      const cellW = 40, padX = 10, vw = padX * 2 + cellW * len, vh = 56;
      const drawItem = (item, cx, cy, isBlank) => {
        if (isBlank) {
          return `<rect x="${cx - 15}" y="${cy - 15}" width="30" height="30" rx="6" fill="#FFF4D6" stroke="#4285F4" stroke-width="2.2" stroke-dasharray="4 3"/>` +
            `<text x="${cx}" y="${cy + 1}" font-size="18" font-weight="900" fill="#4285F4" text-anchor="middle" dominant-baseline="central">□</text>`;
        }
        if (item.kind === "원") {
          return `<circle cx="${cx}" cy="${cy}" r="13.5" fill="${item.hex}" stroke="#1B2433" stroke-width="2"/>`;
        }
        if (item.kind === "네모") {
          return `<rect x="${cx - 13}" y="${cy - 13}" width="26" height="26" rx="2.5" fill="${item.hex}" stroke="#1B2433" stroke-width="2"/>`;
        }
        const pts = `${cx},${cy - 14} ${cx - 14.5},${cy + 12} ${cx + 14.5},${cy + 12}`;
        return `<polygon points="${pts}" fill="${item.hex}" stroke="#1B2433" stroke-width="2" stroke-linejoin="round"/>`;
      };
      const itemsSVG = seq.map((it, i) => drawItem(it, padX + cellW * i + cellW / 2, vh / 2, i === pos)).join("");
      const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:8px auto 10px;max-width:100%;height:auto" role="img" aria-label="무늬 규칙 그림">` +
        `<rect x="2" y="2" width="${vw - 4}" height="${vh - 4}" rx="12" fill="#F8FAFD" stroke="#D8E1EE" stroke-width="1.8"/>${itemsSVG}</svg>`;
      return {
        q: `${svg}규칙을 찾아 □ 자리에 알맞은 모양을 고르세요.`,
        type: "choice",
        ans,
        choices: shuffle(shapes.map(s => s.name)),
        why: `${unit.map(s => s.name).join(", ")} 순서로 반복돼요. 그래서 □ 자리에는 ${j(ans, "이가")} 와요.`
      };
    },
    "g2-shape"() {
      const m = R(0, 3);
      const regPoly = (cx, cy, r, sides, rotDeg) => {
        const pts = [];
        for (let i = 0; i < sides; i++) {
          const a = ((rotDeg - 90) + (360 * i) / sides) * Math.PI / 180;
          pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
        }
        return pts.join(" ");
      };
      const drawShapeEl = (kind, cx, cy, r, col) => {
        if (kind === "원") {
          return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#1B2433" stroke-width="2.6"/>`;
        }
        if (kind === "삼각형") {
          const rot = R(-40, 40) + pick([0, 90, 180, 270]);
          const variant = R(0, 2);
          let pts;
          if (variant === 0) pts = regPoly(cx, cy, r * 1.12, 3, rot);
          else if (variant === 1) pts = `${cx},${cy - r * 1.15} ${cx - r * 0.85},${cy + r * 0.9} ${cx + r * 0.85},${cy + r * 0.9}`;
          else pts = `${cx - r * 0.9},${cy - r * 0.9} ${cx - r * 0.9},${cy + r * 0.9} ${cx + r * 1.05},${cy + r * 0.9}`;
          const tf = variant === 0 ? "" : ` transform="rotate(${R(-35, 35) + pick([0, 90, 180])} ${cx} ${cy})"`;
          return `<polygon points="${pts}" fill="${col}" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"${tf}/>`;
        }
        if (kind === "사각형") {
          const rot = R(-30, 30) + pick([0, 90]);
          const variant = R(0, 3);
          if (variant === 0) {
            const s = Math.round(r * 1.65);
            return `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" fill="${col}" stroke="#1B2433" stroke-width="2.6" transform="rotate(${rot} ${cx} ${cy})"/>`;
          }
          if (variant === 1) {
            const w = Math.round(r * 1.95), h = Math.round(r * 1.25);
            return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="${col}" stroke="#1B2433" stroke-width="2.6" transform="rotate(${rot} ${cx} ${cy})"/>`;
          }
          if (variant === 2) {
            const w = r * 0.95, h = r * 0.72, sk = r * 0.38;
            const pts = `${(cx - w + sk).toFixed(1)},${(cy - h).toFixed(1)} ${(cx + w + sk).toFixed(1)},${(cy - h).toFixed(1)} ${(cx + w - sk).toFixed(1)},${(cy + h).toFixed(1)} ${(cx - w - sk).toFixed(1)},${(cy + h).toFixed(1)}`;
            return `<polygon points="${pts}" fill="${col}" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round" transform="rotate(${R(-25, 25)} ${cx} ${cy})"/>`;
          }
          const wt = r * 0.58, wb = r * 1.02, h = r * 0.78;
          const pts = `${(cx - wt).toFixed(1)},${(cy - h).toFixed(1)} ${(cx + wt).toFixed(1)},${(cy - h).toFixed(1)} ${(cx + wb).toFixed(1)},${(cy + h).toFixed(1)} ${(cx - wb).toFixed(1)},${(cy + h).toFixed(1)}`;
          return `<polygon points="${pts}" fill="${col}" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round" transform="rotate(${R(-30, 30) + pick([0, 180])} ${cx} ${cy})"/>`;
        }
        const sides = kind === "오각형" ? 5 : 6;
        return `<polygon points="${regPoly(cx, cy, r * 1.05, sides, R(0, 72))}" fill="${col}" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"/>`;
      };

      if (m === 0) {
        // 도형 SVG 하나를 보고 이름 고르기
        const allNames = ["삼각형", "사각형", "원", "오각형", "육각형"];
        const ans = Math.random() < 0.75 ? pick(["삼각형", "사각형", "원"]) : pick(["오각형", "육각형"]);
        const col = pick(["#6AA5F8", "#52BC6E", "#FFCA28", "#F47267", "#B585F7"]);
        const svg = `<svg viewBox="0 0 180 150" width="180" height="150" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="도형 그림">` +
          `<rect x="4" y="4" width="172" height="142" rx="14" fill="#F8FAFD" stroke="#D8E1EE" stroke-width="2"/>` +
          `${drawShapeEl(ans, 90, 75, 44, col)}</svg>`;
        const opts = shuffle([ans, ...shuffle(allNames.filter(n => n !== ans)).slice(0, 3)]);
        const whyMap = {
          삼각형: "변이 3개이고 꼭짓점이 3개인 도형은 삼각형이에요.",
          사각형: "변이 4개이고 꼭짓점이 4개인 도형은 사각형이에요.",
          원: "곧은 선과 꼭짓점이 없고 동그란 도형은 원이에요.",
          오각형: "변이 5개이고 꼭짓점이 5개인 도형은 오각형이에요.",
          육각형: "변이 6개이고 꼭짓점이 6개인 도형은 육각형이에요."
        };
        return { q: `${svg}이 도형의 이름은 무엇일까요?`, type: "choice", ans, choices: opts, why: whyMap[ans] };
      }
      if (m === 1) {
        // 꼭짓점·변 개수 묻기
        const [name, cnt] = pick([["삼각형", 3], ["사각형", 4], ["오각형", 5], ["육각형", 6]]);
        const part = pick(["꼭짓점", "변"]);
        return num(`${name}의 ${j(part, "은는")} 몇 개예요?`, cnt, `${j(name, "은는")} 변이 ${cnt}개, 꼭짓점이 ${cnt}개예요.`);
      }
      if (m === 2) {
        // 도형의 성질 묻기 (보기 4개)
        const [q, ans, others, why] = pick([
          ["원에 대한 설명으로 알맞은 것은 어느 것일까요?", "꼭짓점과 곧은 선이 없어요.", ["꼭짓점이 3개예요.", "변이 4개예요.", "뾰족한 부분이 있어요."], "원은 둥근 모양이라 꼭짓점과 곧은 선(변)이 없어요."],
          ["변과 꼭짓점이 모두 없는 도형은 어느 것일까요?", "원", ["삼각형", "사각형", "오각형"], "원은 곧은 선(변)과 꼭짓점이 모두 없어요."],
          ["변이 3개이고 꼭짓점이 3개인 도형은 어느 것일까요?", "삼각형", ["사각형", "원", "오각형"], "변 3개, 꼭짓점 3개로 이루어진 도형은 삼각형이에요."],
          ["변이 4개이고 꼭짓점이 4개인 도형은 어느 것일까요?", "사각형", ["삼각형", "원", "오각형"], "변 4개, 꼭짓점 4개로 이루어진 도형은 사각형이에요."],
          ["변이 5개이고 꼭짓점이 5개인 도형은 어느 것일까요?", "오각형", ["삼각형", "사각형", "육각형"], "변 5개, 꼭짓점 5개로 이루어진 도형은 오각형이에요."],
          ["변이 6개이고 꼭짓점이 6개인 도형은 어느 것일까요?", "육각형", ["삼각형", "사각형", "오각형"], "변 6개, 꼭짓점 6개로 이루어진 도형은 육각형이에요."],
          ["삼각형에 대한 설명으로 알맞은 것은 어느 것일까요?", "변이 3개이고 꼭짓점이 3개예요.", ["변이 4개이고 꼭짓점이 4개예요.", "꼭짓점이 없어요.", "변이 5개예요."], "삼각형은 곧은 선(변)이 3개, 꼭짓점이 3개예요."],
          ["사각형에 대한 설명으로 알맞은 것은 어느 것일까요?", "변이 4개이고 꼭짓점이 4개예요.", ["변이 3개이고 꼭짓점이 3개예요.", "변이 5개이고 꼭짓점이 5개예요.", "꼭짓점이 없어요."], "사각형은 곧은 선(변)이 4개, 꼭짓점이 4개예요."],
          ["다음 중 꼭짓점이 가장 많은 도형은 어느 것일까요?", "육각형", ["원", "삼각형", "사각형"], "원은 0개, 삼각형은 3개, 사각형은 4개, 육각형은 6개라서 육각형이 가장 많아요."]
        ]);
        return { q, type: "choice", ans, choices: shuffle([ans, ...others]), why };
      }
      // 여러 도형이 섞인 그림에서 삼각형 또는 사각형 개수 세기 (겹치지 않게 3~7개)
      const total = R(4, 7);
      const target = pick(["삼각형", "사각형"]);
      const others = ["삼각형", "사각형", "원"].filter(k => k !== target);
      const cnt = R(1, Math.min(5, total - 1));
      const kinds = shuffle([...Array(cnt).fill(target), ...Array.from({ length: total - cnt }, () => pick(others))]);
      const slots = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, total);
      const cols = ["#4285F4", "#34A853", "#EA4335", "#FBBC04", "#9C5BF5", "#19A5A0"];
      const body = slots.map((sl, i) => {
        const cx = 38 + (sl % 4) * 68 + R(-3, 3);
        const cy = 42 + Math.floor(sl / 4) * 72 + R(-3, 3);
        return drawShapeEl(kinds[i], cx, cy, 18, pick(cols));
      }).join("");
      const svg = `<svg viewBox="0 0 280 156" width="280" height="156" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="여러 도형이 섞인 그림">` +
        `<rect x="4" y="4" width="272" height="148" rx="14" fill="#F8FAFD" stroke="#D8E1EE" stroke-width="2"/>${body}</svg>`;
      return num(`${svg}그림에서 ${j(target, "은는")} 모두 몇 개일까요?`, cnt, `변과 꼭짓점의 개수를 살펴보며 ${j(target, "을를")} 세어 보면 모두 ${cnt}개예요.`);
    },
    "g2-table"() {
      const themes = [
        { title: "좋아하는 과일", head: "과일", items: ["사과", "딸기", "수박", "포도", "귤"] },
        { title: "좋아하는 운동", head: "운동", items: ["축구", "피구", "줄넘기", "수영", "달리기"] },
        { title: "좋아하는 계절", head: "계절", items: ["봄", "여름", "가을", "겨울"] },
        { title: "좋아하는 동물", head: "동물", items: ["강아지", "고양이", "토끼", "판다", "햄스터"] },
        { title: "좋아하는 간식", head: "간식", items: ["떡볶이", "김밥", "빵", "우유", "과자"] }
      ];
      const th = pick(themes);
      const cnt = pick([3, 4]);
      const items = shuffle([...th.items]).slice(0, cnt);
      const m = R(0, 3);

      const makeTableHTML = (vals, blankIdx, sumBlank) => {
        const sum = vals.reduce((a, b) => a + b, 0);
        const tStyle = 'margin:8px auto 10px;border-collapse:collapse;font-size:clamp(13px,3.6vw,16px);font-weight:800;width:min(100%,340px);table-layout:fixed;font-variant-numeric:tabular-nums';
        const cell = 'padding:6px 3px;border:1.5px solid #CDD5E1;text-align:center;word-break:keep-all';
        const r1 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">${th.head}</th>` +
          items.map(it => `<th style="${cell};background:#F2F5FA">${it}</th>`).join("") +
          `<th style="${cell};background:#FFF4D6;color:#8a6100">합계</th></tr>`;
        const r2 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">학생 수(명)</th>` +
          vals.map((v, i) => i === blankIdx
            ? `<td style="${cell};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${cell};background:#fff">${v}</td>`
          ).join("") +
          (sumBlank
            ? `<td style="${cell};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${cell};background:#FFFDF5;font-weight:900">${sum}</td>`) +
          `</tr>`;
        return `<div style="font-size:clamp(13px,3.5vw,15px);font-weight:800;color:#556072;margin-bottom:2px">&lt;${th.title}&gt;</div><table style="${tStyle}" aria-label="${th.title} 표">${r1}${r2}</table>`;
      };

      if (m === 0) {
        // 합계 구하기
        const vals = items.map(() => R(2, 10));
        const sum = vals.reduce((a, b) => a + b, 0);
        return num(`${makeTableHTML(vals, -1, true)}표를 보고 □에 알맞은 합계를 구하세요.`, sum, `학생 수를 모두 더해요. ${vals.join(" + ")} = ${j(sum, "이에요")}.`);
      }
      if (m === 1) {
        // 가장 많은 / 가장 적은 항목 고르기 (같은 수 없음)
        const vals = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, cnt);
        const wantMax = Math.random() < 0.5;
        const targetVal = wantMax ? Math.max(...vals) : Math.min(...vals);
        const ans = items[vals.indexOf(targetVal)];
        return {
          q: `${makeTableHTML(vals, -1, false)}표에서 학생 수가 가장 ${wantMax ? "많은" : "적은"} ${j(th.head, "은는")} 무엇일까요?`,
          type: "choice",
          ans,
          choices: shuffle([...items]),
          why: `${j(ans, "이가")} ${targetVal}명으로 가장 ${wantMax ? "많아요" : "적어요"}.`
        };
      }
      if (m === 2) {
        // 한 항목이 □인 표에서 합계를 보고 □ 구하기
        const vals = items.map(() => R(2, 10));
        const sum = vals.reduce((a, b) => a + b, 0);
        const bi = R(0, cnt - 1);
        const ans = vals[bi], rest = sum - ans;
        return num(`${makeTableHTML(vals, bi, false)}표를 보고 ${j(items[bi], "을를")} 좋아하는 학생 수(□)를 구하세요.`, ans, `합계 ${sum}명에서 나머지 항목의 합 ${j(rest, "을를")} 빼요. ${sum} − ${rest} = ${j(ans, "이에요")}.`);
      }
      // ○로 나타낸 그래프 읽기 (아래에서 위로 쌓기, 각 1~8개)
      const vals = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, cnt);
      const maxRow = Math.max(5, Math.max(...vals));
      const leftW = 34, colW = cnt === 3 ? 72 : 58, rowH = 22, topPad = 14, botH = 30;
      const vw = leftW + colW * cnt + 10, vh = topPad + maxRow * rowH + botH;
      let grid = `<rect x="${leftW}" y="${topPad}" width="${colW * cnt}" height="${maxRow * rowH}" fill="#fff" stroke="#1B2433" stroke-width="1.8"/>`;
      for (let r = 1; r <= maxRow; r++) {
        const y = topPad + (maxRow - r) * rowH;
        if (r < maxRow) grid += `<line x1="${leftW}" y1="${y}" x2="${leftW + colW * cnt}" y2="${y}" stroke="#D8E1EE" stroke-width="1.2"/>`;
        grid += `<text x="${leftW - 7}" y="${y + rowH / 2 + 1}" font-size="12" font-weight="800" fill="#556072" text-anchor="end" dominant-baseline="central">${r}</text>`;
      }
      for (let c = 1; c < cnt; c++) {
        const x = leftW + c * colW;
        grid += `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad + maxRow * rowH}" stroke="#D8E1EE" stroke-width="1.2"/>`;
      }
      let dots = "", labels = "";
      vals.forEach((v, c) => {
        const cx = leftW + c * colW + colW / 2;
        labels += `<text x="${cx}" y="${topPad + maxRow * rowH + 17}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle">${items[c]}</text>`;
        for (let r = 1; r <= v; r++) {
          const cy = topPad + (maxRow - r) * rowH + rowH / 2;
          dots += `<circle cx="${cx}" cy="${cy}" r="7.2" fill="#E3EDFE" stroke="#2B6CE4" stroke-width="2.4"/>`;
        }
      });
      const svg = `<div style="font-size:clamp(13px,3.5vw,15px);font-weight:800;color:#556072;margin-bottom:2px">&lt;${th.title}&gt; (○ = 1명)</div>` +
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;max-width:100%;height:auto" role="img" aria-label="그래프 그림">${grid}${dots}${labels}</svg>`;
      if (Math.random() < 0.5) {
        const i = R(0, cnt - 1);
        return num(`${svg}그래프에서 ${j(items[i], "을를")} 좋아하는 학생은 몇 명일까요?`, vals[i], `${items[i]} 칸에 ○가 ${vals[i]}개 있으므로 ${vals[i]}명이에요.`);
      }
      const pair = shuffle(Array.from({ length: cnt }, (_, i) => i)).slice(0, 2);
      const [hi, lo] = vals[pair[0]] > vals[pair[1]] ? pair : [pair[1], pair[0]];
      const diff = vals[hi] - vals[lo];
      return num(`${svg}${j(items[hi], "을를")} 좋아하는 학생은 ${j(items[lo], "을를")} 좋아하는 학생보다 몇 명 더 많을까요?`, diff, `${j(items[hi], "은는")} ${vals[hi]}명, ${j(items[lo], "은는")} ${vals[lo]}명이에요. ${vals[hi]} − ${vals[lo]} = ${j(diff, "이에요")}.`);
    },

    /* ---------- 3학년 ---------- */
    "g3-add3"() { const a = R(105, 899), b = R(105, 899); return num(eq(`${a} + ${b} = ${B}`), a + b, `일의 자리부터 더하고, 10이 넘으면 윗자리로 받아올려요. 답은 ${a + b}`); },
    "g3-sub3"() { const a = R(300, 999), b = R(101, a - 50); return num(eq(`${a} − ${b} = ${B}`), a - b, `일의 자리부터 빼고, 모자라면 윗자리에서 받아내려요. 답은 ${a - b}`); },
    "g3-div"() { const b = R(2, 9), q = R(1, 9); return num(eq(`${b * q} ÷ ${b} = ${B}`), q, `${b} × ${q} = ${b * q} 이니까 ${b * q} ÷ ${b} = ${q}`); },
    "g3-m21"() { const a = R(12, 99), b = R(2, 9); return num(eq(`${a} × ${b} = ${B}`), a * b, `${a - a % 10} × ${b} = ${(a - a % 10) * b}, ${a % 10} × ${b} = ${(a % 10) * b}, 더하면 ${a * b}`); },
    "g3-m31"() { const a = R(102, 999), b = R(2, 9); return num(eq(`${a} × ${b} = ${B}`), a * b, `일, 십, 백의 자리 순서로 ${j(b, "을를")} 곱하고 받아올림을 더해요. 답은 ${com(a * b)}`); },
    "g3-m22"() { const a = R(12, 99), b = R(12, 99); return num(eq(`${a} × ${b} = ${B}`), a * b, `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - b % 10} = ${a * (b - b % 10)}, 더하면 ${com(a * b)}`); },
    "g3-d21"() {
      let a, b, q, r; do { b = R(2, 9); q = R(3, 30); r = R(0, b - 1); a = b * q + r; } while (a < 10 || a > 99);
      return { q: `${eq(`${a} ÷ ${b}`)}몫과 나머지를 구해요.`, type: "qr", ans: [q, r], why: `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r}. 몫 ${q}, 나머지 ${r}` };
    },
    "g3-frac"() {
      if (Math.random() < 0.6) {
        const d = R(2, 8), n = R(1, d - 1);
        const col = pick(["#6FA8F8", "#59C173", "#FFD15C", "#F27B72"]);
        let svg;
        if (Math.random() < 0.5) {
          const cw = 200 / d;
          let cells = "";
          for (let i = 0; i < d; i++) {
            const x0 = +(10 + i * cw).toFixed(2), w = +(10 + (i + 1) * cw - x0).toFixed(2);
            cells += `<rect x="${x0}" y="12" width="${w}" height="48" fill="${i < n ? col : "#fff"}" stroke="#1B2433" stroke-width="2.2"/>`;
          }
          svg = `<svg viewBox="0 0 220 72" width="220" height="72" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="똑같이 나눈 막대 그림">${cells}<rect x="10" y="12" width="200" height="48" fill="none" stroke="#1B2433" stroke-width="2.6"/></svg>`;
        } else {
          const r = 76;
          let slices = "";
          for (let i = 0; i < d; i++) {
            const a0 = (-90 + (360 * i) / d) * Math.PI / 180;
            const a1 = (-90 + (360 * (i + 1)) / d) * Math.PI / 180;
            const x0 = +(90 + r * Math.cos(a0)).toFixed(2), y0 = +(90 + r * Math.sin(a0)).toFixed(2);
            const x1 = +(90 + r * Math.cos(a1)).toFixed(2), y1 = +(90 + r * Math.sin(a1)).toFixed(2);
            slices += `<path d="M 90 90 L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z" fill="${i < n ? col : "#fff"}" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>`;
          }
          svg = `<svg viewBox="0 0 180 180" width="180" height="180" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="똑같이 나눈 원 그림">${slices}<circle cx="90" cy="90" r="${r}" fill="none" stroke="#1B2433" stroke-width="2.8"/></svg>`;
        }
        return { q: `${svg}색칠한 부분은 전체의 얼마인지 분수로 나타내세요.`, type: "frac", ans: [n, d], noReduce: true, why: `전체를 똑같이 ${d}칸으로 나눈 것 중 ${n}칸을 색칠했으므로 ${j(F(n, d), "이에요")}.` };
      }
      if (Math.random() < 0.5) {
        const d = R(3, 9), a = R(1, d - 1);
        let b; do { b = R(1, d - 1); } while (b === a);
        const [n1, n2] = shuffle([a, b]);
        const big = Math.max(n1, n2), small = Math.min(n1, n2);
        return {
          q: `두 분수 중 더 큰 분수는?${eq(`${F(n1, d)} , &nbsp; ${F(n2, d)}`)}`,
          type: "choice",
          ans: `${d}분의 ${big}`,
          choices: [`${d}분의 ${n1}`, `${d}분의 ${n2}`],
          why: `분모가 ${j(d, "으로")} 같을 때는 분자가 큰 분수가 더 커요. ${big} > ${small}이므로 ${j(F(big, d), "이가")} 더 커요.`
        };
      }
      const d1 = R(2, 9);
      let d2; do { d2 = R(2, 9); } while (d2 === d1);
      const [da, db] = shuffle([d1, d2]);
      const smallD = Math.min(da, db), bigD = Math.max(da, db);
      return {
        q: `두 분수 중 더 큰 분수는?${eq(`${F(1, da)} , &nbsp; ${F(1, db)}`)}`,
        type: "choice",
        ans: `${smallD}분의 1`,
        choices: [`${da}분의 1`, `${db}분의 1`],
        why: `단위분수는 분모가 작을수록 한 조각이 더 커요. ${smallD} < ${bigD}이므로 ${j(F(1, smallD), "이가")} 더 커요.`
      };
    },
    "g3-dec"() {
      const m = R(0, 4);
      if (m === 0) {
        const k = pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
        const val = k / 10;
        const why = k < 10
          ? `0.1이 ${k}개면 ${j(dec(val), "이에요")}.`
          : `0.1이 10개면 1이고, ${k - 10}개 더 있으면 ${j(dec(val), "이에요")}.`;
        return { q: `0.1이 ${k}개면 ${B}`, type: "dec", ans: val, why };
      }
      if (m === 1) {
        const k = pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25]);
        const val = dec(k / 10);
        const why = k < 10
          ? `${j(val, "은는")} 0.1이 ${k}개인 수예요.`
          : `1은 0.1이 10개이므로 ${j(val, "은는")} 0.1이 ${k}개예요.`;
        return num(`${j(val, "은는")} 0.1이 ${B}개예요.`, k, why);
      }
      if (m === 2) {
        if (Math.random() < 0.65) {
          const mm = R(1, 9);
          return { q: eq(`${mm} mm = ${B} cm`), type: "dec", ans: mm / 10, why: `1 mm = 0.1 cm이므로 ${mm} mm는 0.1 cm가 ${mm}개인 ${dec(mm / 10)} cm예요.` };
        }
        const cm = R(1, 5), mm = R(1, 9), val = (cm * 10 + mm) / 10;
        return { q: eq(`${cm} cm ${mm} mm = ${B} cm`), type: "dec", ans: val, why: `${mm} mm = ${dec(mm / 10)} cm이므로 ${cm} cm와 합치면 ${dec(val)} cm예요.` };
      }
      if (m === 4 && Math.random() < 0.5) {
        return { q: `0.1을 10개 모으면 ${B}`, type: "dec", ans: 1, why: `0.1이 10개 모이면 1이 돼요.` };
      }
      const start = pick([0, 1]), end = start + 1, k = R(1, 9), val = (start * 10 + k) / 10;
      let ticks = "";
      for (let i = 0; i <= 10; i++) {
        const x = +(18 + (184 * i) / 10).toFixed(1);
        const dy = i === 0 || i === 10 ? 11 : i === 5 ? 8 : 5;
        const sw = i === 0 || i === 10 ? 2.6 : i === 5 ? 2 : 1.6;
        ticks += `<line x1="${x}" y1="${56 - dy}" x2="${x}" y2="${56 + dy}" stroke="#1B2433" stroke-width="${sw}" stroke-linecap="round"/>`;
      }
      const ax = +(18 + (184 * k) / 10).toFixed(1);
      const svg = `<svg viewBox="0 0 220 96" width="220" height="96" style="display:block;margin:0 auto 10px;max-width:100%" role="img" aria-label="소수 수직선 그림">` +
        `<line x1="18" y1="56" x2="202" y2="56" stroke="#1B2433" stroke-width="2.8" stroke-linecap="round"/>${ticks}` +
        `<text x="18" y="84" font-size="17" font-weight="800" fill="#1B2433" text-anchor="middle">${start}</text>` +
        `<text x="202" y="84" font-size="17" font-weight="800" fill="#1B2433" text-anchor="middle">${end}</text>` +
        `<line x1="${ax}" y1="12" x2="${ax}" y2="39" stroke="#EA4335" stroke-width="3.2" stroke-linecap="round"/>` +
        `<polygon points="${ax},47 ${+(ax - 6).toFixed(1)},36 ${+(ax + 6).toFixed(1)},36" fill="#EA4335"/>` +
        `<circle cx="${ax}" cy="56" r="4" fill="#EA4335"/></svg>`;
      return { q: `${svg}화살표가 가리키는 수는 얼마일까요?`, type: "dec", ans: val, why: `${j(start, "과와")} ${end} 사이를 똑같이 10칸으로 나눈 것 중 ${start}에서 ${k}칸 갔으므로 ${j(dec(val), "이에요")}.` };
    },
    "g3-right"() {
      const m = R(0, 3);
      const rMark = (vx, vy, ax, ay, bx, by, s = 8) => {
        const la = Math.hypot(ax - vx, ay - vy), lb = Math.hypot(bx - vx, by - vy);
        const ux = (ax - vx) / la * s, uy = (ay - vy) / la * s;
        const wx = (bx - vx) / lb * s, wy = (by - vy) / lb * s;
        return `<polyline points="${+(vx + ux).toFixed(1)},${+(vy + uy).toFixed(1)} ${+(vx + ux + wx).toFixed(1)},${+(vy + uy + wy).toFixed(1)} ${+(vx + wx).toFixed(1)},${+(vy + wy).toFixed(1)}" fill="none" stroke="#EA4335" stroke-width="1.6"/>`;
      };
      const polySVG = (pts, marks = []) => {
        const pStr = pts.map(p => p.join(",")).join(" ");
        let ms = "";
        for (const i of marks) {
          const prev = pts[(i - 1 + pts.length) % pts.length], cur = pts[i], next = pts[(i + 1) % pts.length];
          ms += rMark(cur[0], cur[1], prev[0], prev[1], next[0], next[1], 8);
        }
        return `<polygon points="${pStr}" fill="#E3EDFE" stroke="#1B2433" stroke-width="2" stroke-linejoin="round"/>${ms}`;
      };
      if (m === 0) {
        // 도형 4개(가·나·다·라) 중 직각삼각형 / 직사각형 / 정사각형 고르기
        const ask = pick(["직각삼각형", "직사각형", "정사각형"]);
        let shapes;
        if (ask === "직각삼각형") {
          const rt = pick([
            { pts: [[-26, 22], [28, 22], [-26, -22]], marks: [0] },
            { pts: [[-28, 22], [26, 22], [26, -22]], marks: [1] },
            { pts: [[-26, -20], [28, -20], [-26, 24]], marks: [0] }
          ]);
          shapes = [
            { ok: true, draw: () => polySVG(rt.pts, rt.marks) },
            { ok: false, draw: () => polySVG([[0, -25], [-26, 21], [26, 21]]) }, // ~60,60,60
            { ok: false, draw: () => polySVG([[-36, 16], [36, 16], [-6, -4]]) }, // ~124,32,24
            { ok: false, draw: () => polySVG([[0, -26], [-22, 22], [22, 22]]) }  // ~49,65,65
          ];
        } else if (ask === "직사각형") {
          const rectPts = Math.random() < 0.5 ? [[-30, -18], [30, -18], [30, 18], [-30, 18]] : [[-18, -26], [18, -26], [18, 26], [-18, 26]];
          shapes = [
            { ok: true, draw: () => polySVG(rectPts, [0, 1, 2, 3]) },
            { ok: false, draw: () => polySVG([[-18, -18], [34, -18], [18, 18], [-34, 18]]) }, // 평행사변형 66°,114°
            { ok: false, draw: () => polySVG([[-14, -18], [14, -18], [34, 18], [-34, 18]]) }, // 사다리꼴 61°,119°
            { ok: false, draw: () => polySVG([[-26, -18], [8, -18], [30, 18], [-26, 18]], [0, 3]) } // 직각 2개뿐인 사다리꼴
          ];
        } else {
          shapes = [
            { ok: true, draw: () => polySVG([[-21, -21], [21, -21], [21, 21], [-21, 21]], [0, 1, 2, 3]) },
            { ok: false, draw: () => polySVG([[-34, -13], [34, -13], [34, 13], [-34, 13]], [0, 1, 2, 3]) }, // 긴 직사각형
            { ok: false, draw: () => polySVG([[0, -20], [34, 0], [0, 20], [-34, 0]]) }, // 마름모 61°,119°
            { ok: false, draw: () => polySVG([[-16, -18], [32, -18], [16, 18], [-32, 18]]) } // 평행사변형
          ];
        }
        const ordered = shuffle(shapes);
        const labels = ["가", "나", "다", "라"];
        const boxes = [[4, 4], [134, 4], [4, 98], [134, 98]];
        let inner = "";
        let ans = "";
        ordered.forEach((sh, i) => {
          const [bx, by] = boxes[i];
          if (sh.ok) ans = labels[i];
          inner += `<rect x="${bx}" y="${by}" width="122" height="88" rx="10" fill="#F8FAFD" stroke="#D5DCE6" stroke-width="1.4"/>`;
          inner += `<text x="${bx + 12}" y="${by + 18}" font-size="13" font-weight="800" fill="#1a56c4">${labels[i]}</text>`;
          inner += `<g transform="translate(${bx + 64} ${by + 48})">${sh.draw()}</g>`;
        });
        const svg = `<svg viewBox="0 0 260 190" width="260" height="190" style="display:block;margin:0 auto 8px;width:260px!important;max-width:100%!important;height:auto!important" role="img" aria-label="도형 네 개 그림">${inner}</svg>`;
        const whyMap = {
          "직각삼각형": `${j(ans, "은는")} 한 각이 직각인 삼각형이므로 직각삼각형이에요.`,
          "직사각형": `${j(ans, "은는")} 네 각이 모두 직각인 사각형이므로 직사각형이에요.`,
          "정사각형": `${j(ans, "은는")} 네 각이 모두 직각이고 네 변의 길이가 모두 같으므로 정사각형이에요.`
        };
        return { q: `${svg}다음 중 ${j(ask, "을를")} 고르세요.`, type: "choice", ans, choices: labels, why: whyMap[ask] };
      }
      if (m === 1) {
        // 직각 개수 세기 (직각 표시 없이 가로·세로 선으로)
        const bank = [
          { pts: [[50, 114], [174, 114], [50, 26]], ans: 1, name: "직각삼각형" },
          { pts: [[44, 28], [126, 28], [176, 112], [44, 112]], ans: 2, name: "도형" },
          { pts: [[50, 56], [110, 24], [170, 56], [170, 114], [50, 114]], ans: 2, name: "도형" },
          { pts: [[44, 28], [130, 28], [176, 74], [176, 112], [44, 112]], ans: 3, name: "도형" },
          { pts: [[42, 32], [178, 32], [178, 108], [42, 108]], ans: 4, name: "직사각형" }
        ];
        const it = pick(bank);
        const flipX = Math.random() < 0.5;
        const pts = it.pts.map(([x, y]) => [flipX ? 220 - x : x, y]);
        const svg = `<svg viewBox="0 0 220 140" width="220" height="140" style="display:block;margin:0 auto 8px;width:220px!important;max-width:100%!important;height:auto!important" role="img" aria-label="도형 그림">${polySVG(pts)}</svg>`;
        return num(`${svg}도형에 직각이 모두 몇 개일까요?`, it.ans, `가로 선과 세로 선이 반듯하게 만나는 꼭짓점을 세어 보면 직각이 ${it.ans}개예요.`);
      }
      if (m === 2) {
        // 직사각형 또는 정사각형 둘레
        if (Math.random() < 0.55) {
          const w = R(5, 15), h = R(2, w - 1);
          const ans = (w + h) * 2;
          const pts = [[38, 22], [174, 22], [174, 100], [38, 100]];
          const inner = polySVG(pts, [0, 1, 2, 3]) +
            `<text x="106" y="120" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${w} cm</text>` +
            `<text x="184" y="61" font-size="13.5" font-weight="800" fill="#1B2433" dominant-baseline="central">${h} cm</text>`;
          const svg = `<svg viewBox="0 0 240 136" width="240" height="136" style="display:block;margin:0 auto 8px;width:240px!important;max-width:100%!important;height:auto!important" role="img" aria-label="직사각형 그림">${inner}</svg>`;
          return num(`${svg}직사각형의 네 변의 길이의 합(둘레)은 몇 cm일까요?`, ans, `직사각형은 마주 보는 두 변의 길이가 같으므로 ${w} + ${h} + ${w} + ${h} = ${ans} cm예요.`);
        }
        const s = R(3, 15), ans = s * 4;
        const pts = [[76, 20], [160, 20], [160, 104], [76, 104]];
        const inner = polySVG(pts, [0, 1, 2, 3]) +
          `<text x="118" y="124" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${s} cm</text>`;
        const svg = `<svg viewBox="0 0 236 138" width="236" height="138" style="display:block;margin:0 auto 8px;width:236px!important;max-width:100%!important;height:auto!important" role="img" aria-label="정사각형 그림">${inner}</svg>`;
        return num(`${svg}정사각형의 네 변의 길이의 합(둘레)은 몇 cm일까요?`, ans, `정사각형은 네 변의 길이가 모두 같으므로 ${s} × 4 = ${ans} cm예요.`);
      }
      // 정사각형·직사각형·직각삼각형 성질 고르기
      const props = [
        {
          q: "정사각형에 대한 설명으로 알맞은 것은 어느 것일까요?",
          ans: "네 변의 길이가 모두 같고 네 각이 모두 직각이에요.",
          wrong: ["네 변의 길이는 모두 같지만 직각은 없어요.", "네 각은 모두 직각이지만 네 변의 길이는 다 달라요.", "세 변으로 이루어져 있고 한 각이 직각이에요."],
          why: "정사각형은 네 변의 길이가 모두 같고 네 각이 모두 직각인 사각형이에요."
        },
        {
          q: "직사각형에 대한 설명으로 알맞은 것은 어느 것일까요?",
          ans: "네 각이 모두 직각인 사각형이에요.",
          wrong: ["직각이 1개만 있는 사각형이에요.", "세 각이 모두 직각인 삼각형이에요.", "마주 보는 변의 길이가 서로 다른 사각형이에요."],
          why: "직사각형은 네 각이 모두 직각이고 마주 보는 두 변의 길이가 같은 사각형이에요."
        },
        {
          q: "직각삼각형에 대한 설명으로 알맞은 것은 어느 것일까요?",
          ans: "한 각이 직각인 삼각형이에요.",
          wrong: ["세 각이 모두 직각인 삼각형이에요.", "두 각이 직각인 삼각형이에요.", "네 각이 모두 직각인 도형이에요."],
          why: "직각삼각형은 세 각 중 한 각이 직각인 삼각형이에요."
        },
        {
          q: "정사각형과 직사각형의 공통점으로 알맞은 것은 어느 것일까요?",
          ans: "네 각이 모두 직각이에요.",
          wrong: ["네 변의 길이가 항상 모두 같아요.", "직각이 2개뿐이에요.", "변이 3개예요."],
          why: "정사각형과 직사각형은 둘 다 네 각이 모두 직각인 사각형이에요."
        }
      ];
      const it = pick(props);
      return { q: it.q, type: "choice", ans: it.ans, choices: shuffle([it.ans, ...it.wrong]), why: it.why };
    },
    "g3-unit"() {
      const m = R(0, 2), dir = R(0, 3);
      if (m === 0) {
        const cm = R(1, 15), mm = R(1, 9), tot = cm * 10 + mm;
        if (dir < 2) {
          return num(eq(`${cm} cm ${mm} mm = ${B} mm`), tot, `1 cm = 10 mm이므로 ${cm} cm는 ${cm * 10} mm예요. ${cm * 10}에 ${j(mm, "을를")} 더하면 ${tot} mm예요.`);
        }
        if (dir === 2) {
          return num(eq(`${tot} mm = ${cm} cm ${B} mm`), mm, `1 cm = 10 mm이므로 ${cm * 10} mm는 ${cm} cm예요. ${tot}에서 ${j(cm * 10, "을를")} 빼면 ${mm} mm가 남아요.`);
        }
        return num(eq(`${tot} mm = ${B} cm ${mm} mm`), cm, `1 cm = 10 mm이므로 ${cm * 10} mm는 ${cm} cm예요. 그래서 ${tot} mm = ${cm} cm ${mm} mm예요.`);
      }
      if (m === 1) {
        const km = R(1, 9);
        const mt = Math.random() < 0.25 ? 50 : pick([100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950]);
        const tot = km * 1000 + mt;
        if (dir < 2) {
          return num(eq(`${km} km ${mt} m = ${B} m`), tot, `1 km = 1000 m이므로 ${km} km는 ${km * 1000} m예요. ${km * 1000}에 ${j(mt, "을를")} 더하면 ${tot} m예요.`);
        }
        if (dir === 2) {
          return num(eq(`${tot} m = ${km} km ${B} m`), mt, `1 km = 1000 m이므로 ${km * 1000} m는 ${km} km예요. ${tot}에서 ${j(km * 1000, "을를")} 빼면 ${mt} m가 남아요.`);
        }
        return num(eq(`${tot} m = ${B} km ${mt} m`), km, `1 km = 1000 m이므로 ${km * 1000} m는 ${km} km예요. 그래서 ${tot} m = ${km} km ${mt} m예요.`);
      }
      const min = R(1, 5), sec = R(1, 59), tot = min * 60 + sec;
      if (dir < 2) {
        return num(eq(`${min}분 ${sec}초 = ${B}초`), tot, `1분 = 60초이므로 ${min}분은 ${min * 60}초예요. ${min * 60}에 ${j(sec, "을를")} 더하면 ${tot}초예요.`);
      }
      if (dir === 2) {
        return num(eq(`${tot}초 = ${min}분 ${B}초`), sec, `1분 = 60초이므로 ${min}분은 ${min * 60}초예요. ${tot}에서 ${j(min * 60, "을를")} 빼면 ${sec}초가 남아요.`);
      }
      return num(eq(`${tot}초 = ${B}분 ${sec}초`), min, `1분 = 60초이므로 ${min * 60}초는 ${min}분이에요. 그래서 ${tot}초 = ${min}분 ${sec}초예요.`);
    },
    "g3-circle"() {
      const m = R(0, 3);
      if (m === 0) {
        // 원 SVG에 반지름 또는 지름 표시하고 다른 쪽 구하기
        const r = R(2, 15), d = r * 2;
        const givenR = Math.random() < 0.5;
        let inner = `<circle cx="110" cy="77" r="56" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2"/>`;
        if (givenR) {
          inner += `<line x1="110" y1="77" x2="166" y2="77" stroke="#EA4335" stroke-width="2.8" stroke-linecap="round"/>` +
            `<circle cx="110" cy="77" r="3.6" fill="#1B2433"/>` +
            `<text x="100" y="81" font-size="12" font-weight="800" fill="#1B2433" text-anchor="end">ㅇ</text>` +
            `<text x="138" y="67" font-size="13.5" font-weight="800" fill="#EA4335" text-anchor="middle">${r} cm</text>`;
          const svg = `<svg viewBox="0 0 220 154" width="220" height="154" style="display:block;margin:0 auto 8px;width:220px!important;max-width:100%!important;height:auto!important" role="img" aria-label="원의 반지름 그림">${inner}</svg>`;
          return num(`${svg}이 원의 지름은 몇 cm일까요?`, d, `지름은 반지름의 2배예요. ${r} × 2 = ${d} cm예요.`);
        }
        inner += `<line x1="54" y1="77" x2="166" y2="77" stroke="#2B6CE4" stroke-width="2.8" stroke-linecap="round"/>` +
          `<circle cx="110" cy="77" r="3.6" fill="#1B2433"/>` +
          `<text x="110" y="94" font-size="12" font-weight="800" fill="#1B2433" text-anchor="middle">ㅇ</text>` +
          `<text x="110" y="65" font-size="13.5" font-weight="800" fill="#2B6CE4" text-anchor="middle">${d} cm</text>`;
        const svg = `<svg viewBox="0 0 220 154" width="220" height="154" style="display:block;margin:0 auto 8px;width:220px!important;max-width:100%!important;height:auto!important" role="img" aria-label="원의 지름 그림">${inner}</svg>`;
        return num(`${svg}이 원의 반지름은 몇 cm일까요?`, r, `반지름은 지름의 반이에요. ${d} ÷ 2 = ${r} cm예요.`);
      }
      if (m === 1) {
        // 글로만 반지름 ↔ 지름 묻기
        const r = R(2, 25), d = r * 2;
        if (Math.random() < 0.5) {
          return num(`반지름이 ${r} cm인 원의 지름은 몇 cm일까요?`, d, `지름은 반지름의 2배이므로 ${r} × 2 = ${d} cm예요.`);
        }
        return num(`지름이 ${d} cm인 원의 반지름은 몇 cm일까요?`, r, `반지름은 지름의 반이므로 ${d} ÷ 2 = ${r} cm예요.`);
      }
      if (m === 2) {
        // 같은 원 2~4개 맞닿게 그린 SVG에서 전체 길이 구하기
        const cnt = pick([2, 3, 4]);
        const r = R(2, 12), d = r * 2, total = d * cnt;
        const rPx = cnt === 2 ? 42 : cnt === 3 ? 35 : 30;
        const span = 2 * rPx * cnt;
        const startX = (260 - span) / 2, cy = 48;
        let inner = "";
        for (let i = 0; i < cnt; i++) {
          const cx = startX + rPx + i * 2 * rPx;
          inner += `<circle cx="${cx}" cy="${cy}" r="${rPx}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2"/>`;
        }
        const cx0 = startX + rPx;
        const fs = cnt === 2 ? 11.5 : cnt === 3 ? 11 : 10;
        const tx = +(cx0 + (cnt === 2 ? 11 : cnt === 3 ? 6 : 3)).toFixed(1);
        const ty = +(cy - (cnt === 2 ? 11 : cnt === 3 ? 10.5 : 9.5)).toFixed(1);
        const bw = cnt === 2 ? (r >= 10 ? 36 : 30) : cnt === 3 ? (r >= 10 ? 34 : 28) : (r >= 10 ? 32 : 26);
        const bh = cnt === 2 ? 15 : cnt === 3 ? 14.5 : 13.5;
        inner += `<line x1="${cx0}" y1="${cy}" x2="${cx0 + rPx}" y2="${cy}" stroke="#EA4335" stroke-width="2.5" stroke-linecap="round"/>` +
          `<circle cx="${cx0}" cy="${cy}" r="3" fill="#1B2433"/>` +
          `<rect x="${+(tx - bw / 2).toFixed(1)}" y="${+(ty - bh / 2).toFixed(1)}" width="${bw}" height="${bh}" rx="3" fill="#fff" fill-opacity="0.92"/>` +
          `<text x="${tx}" y="${ty}" font-size="${fs}" font-weight="800" fill="#EA4335" text-anchor="middle" dominant-baseline="central">${r} cm</text>`;
        const by = cy + rPx + 14;
        inner += `<line x1="${startX}" y1="${by}" x2="${startX + span}" y2="${by}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${startX}" y1="${by - 6}" x2="${startX}" y2="${by + 6}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<line x1="${startX + span}" y1="${by - 6}" x2="${startX + span}" y2="${by + 6}" stroke="#2B6CE4" stroke-width="1.8"/>` +
          `<text x="130" y="${by + 19}" font-size="13.5" font-weight="800" fill="#2B6CE4" text-anchor="middle">□ cm</text>`;
        const vh = by + 28;
        const svg = `<svg viewBox="0 0 260 ${vh}" width="260" height="${vh}" style="display:block;margin:0 auto 8px;width:260px!important;max-width:100%!important;height:auto!important" role="img" aria-label="맞닿은 원 그림">${inner}</svg>`;
        return num(`${svg}크기가 같은 원 ${cnt}개를 한 줄로 맞닿게 그렸습니다. 전체 길이(□)는 몇 cm일까요?`, total,
          `원 한 개의 지름은 ${r} × 2 = ${d} cm예요. 원이 ${cnt}개이므로 전체 길이는 ${d} × ${cnt} = ${total} cm예요.`);
      }
      // 원의 중심·반지름·지름 뜻 고르기
      const defs = [
        {
          q: "원의 중심과 원 위의 한 점을 이은 선분을 무엇이라고 할까요?",
          ans: "반지름",
          wrong: ["지름", "원의 중심", "둘레"],
          why: "원의 중심과 원 위의 한 점을 이은 선분을 반지름이라고 해요."
        },
        {
          q: "원의 중심을 지나고 원 위의 두 점을 이은 선분을 무엇이라고 할까요?",
          ans: "지름",
          wrong: ["반지름", "원의 중심", "변"],
          why: "원의 중심을 지나며 원 위의 두 점을 이은 선분을 지름이라고 해요."
        },
        {
          q: "원 안에 그을 수 있는 선분 중 가장 긴 선분은 무엇일까요?",
          ans: "지름",
          wrong: ["반지름", "원의 중심", "꼭짓점"],
          why: "원의 중심을 지나는 지름이 원 안에 그을 수 있는 가장 긴 선분이에요."
        },
        {
          q: "원에 대한 설명으로 옳은 것은 어느 것일까요?",
          ans: "한 원에서 반지름의 길이는 모두 같아요.",
          wrong: ["지름은 반지름보다 짧아요.", "한 원에는 지름을 1개만 그을 수 있어요.", "원의 중심은 원 바깥에 있어요."],
          why: "한 원에서 반지름은 어느 방향으로 그어도 길이가 모두 같아요."
        }
      ];
      const it = pick(defs);
      return { q: it.q, type: "choice", ans: it.ans, choices: shuffle([it.ans, ...it.wrong]), why: it.why };
    },
    "g3-weight"() {
      const m = R(0, 2);
      const uj = (isCap, t) => ({ 은는: isCap ? "는" : "은", 이가: isCap ? "가" : "이", 을를: isCap ? "를" : "을", 이에요: isCap ? "예요" : "이에요" }[t]);
      if (m === 0) {
        // 들이·무게 단위 바꾸기
        const isCap = Math.random() < 0.5;
        const U1 = isCap ? "L" : "kg", U2 = isCap ? "mL" : "g", end = uj(isCap, "이에요");
        const big = R(1, 9);
        const small = Math.random() < 0.25 ? pick([10, 20, 30, 40, 50, 60, 70, 80, 90])
          : pick([100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950]);
        const tot = big * 1000 + small;
        const dir = R(0, 2);
        if (dir === 0) {
          return num(eq(`${big} ${U1} ${small} ${U2} = ${B} ${U2}`), tot,
            `1 ${U1} = 1000 ${U2}이므로 ${big} ${U1}${uj(isCap, "은는")} ${big * 1000} ${U2}${end}. ${big * 1000}에 ${j(small, "을를")} 더하면 ${tot} ${U2}${end}.`);
        }
        if (dir === 1) {
          return num(eq(`${tot} ${U2} = ${big} ${U1} ${B} ${U2}`), small,
            `1 ${U1} = 1000 ${U2}이므로 ${big * 1000} ${U2}${uj(isCap, "은는")} ${big} ${U1}${end}. ${tot}에서 ${j(big * 1000, "을를")} 빼면 ${small} ${U2}${uj(isCap, "이가")} 남아요.`);
        }
        return num(eq(`${tot} ${U2} = ${B} ${U1} ${small} ${U2}`), big,
          `1 ${U1} = 1000 ${U2}이므로 ${big * 1000} ${U2}${uj(isCap, "은는")} ${big} ${U1}${end}. 그래서 ${tot} ${U2} = ${big} ${U1} ${small} ${U2}${end}.`);
      }
      if (m === 1) {
        // 들이·무게 덧셈과 뺄셈 (받아올림·받아내림 섞기)
        const isCap = Math.random() < 0.5;
        const U1 = isCap ? "L" : "kg", U2 = isCap ? "mL" : "g", end = uj(isCap, "이에요");
        if (Math.random() < 0.5) {
          const b1 = R(1, 4), b2 = R(1, 4);
          const carry = Math.random() < 0.6;
          let s1, s2;
          if (carry) {
            s1 = R(3, 9) * 100;
            s2 = R(11 - s1 / 100, 9) * 100;
          } else {
            s1 = R(1, 7) * 100;
            s2 = R(1, 9 - s1 / 100) * 100;
          }
          const ans = (b1 + b2) * 1000 + s1 + s2;
          const why = carry
            ? `${s1} + ${s2} = ${s1 + s2} ${U2}(1 ${U1} ${s1 + s2 - 1000} ${U2})이고, ${b1} + ${b2} + 1 = ${b1 + b2 + 1} ${U1}이므로 모두 ${ans} ${U2}${end}.`
            : `${b1} + ${b2} = ${b1 + b2} ${U1}, ${s1} + ${s2} = ${s1 + s2} ${U2}이므로 모두 ${ans} ${U2}${end}.`;
          return num(eq(`${b1} ${U1} ${s1} ${U2} + ${b2} ${U1} ${s2} ${U2} = ${B} ${U2}`), ans, why);
        }
        const borrow = Math.random() < 0.6;
        let b1, b2, s1, s2;
        if (borrow) {
          b1 = R(3, 8); b2 = R(1, b1 - 2);
          s1 = R(1, 6) * 100; s2 = R(s1 / 100 + 1, 9) * 100;
        } else {
          b1 = R(2, 8); b2 = R(1, b1 - 1);
          s2 = R(1, 7) * 100; s1 = R(s2 / 100 + 1, 9) * 100;
        }
        const tot1 = b1 * 1000 + s1, tot2 = b2 * 1000 + s2, ans = tot1 - tot2;
        const why = borrow
          ? `${s1}에서 ${j(s2, "을를")} 뺄 수 없으므로 1 ${U1}(1000 ${U2})${uj(isCap, "을를")} 받아내려 계산해요. ${tot1} − ${tot2} = ${ans} ${U2}${end}.`
          : `${b1} − ${b2} = ${b1 - b2} ${U1}, ${s1} − ${s2} = ${s1 - s2} ${U2}이므로 ${ans} ${U2}${end}.`;
        return num(eq(`${b1} ${U1} ${s1} ${U2} − ${b2} ${U1} ${s2} ${U2} = ${B} ${U2}`), ans, why);
      }
      // 저울 눈금 SVG (0~1 kg, 100 g 단위 눈금, 바늘)
      const kAns = pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const ans = kAns * 100;
      const cx = 110, cy = 122, rad = 80;
      let ticksSVG = "";
      for (let k = 0; k < 10; k++) {
        const ang = (-90 + k * 36) * Math.PI / 180;
        const major = k === 0 || k === 5;
        const rIn = major ? rad - 13 : rad - 9;
        const x1 = +(cx + rIn * Math.cos(ang)).toFixed(1), y1 = +(cy + rIn * Math.sin(ang)).toFixed(1);
        const x2 = +(cx + (rad - 2) * Math.cos(ang)).toFixed(1), y2 = +(cy + (rad - 2) * Math.sin(ang)).toFixed(1);
        ticksSVG += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? "#1B2433" : "#4A566B"}" stroke-width="${major ? 2.6 : 1.8}" stroke-linecap="round"/>`;
      }
      const nAng = (-90 + kAns * 36) * Math.PI / 180;
      const nx = +(cx + (rad - 18) * Math.cos(nAng)).toFixed(1), ny = +(cy + (rad - 18) * Math.sin(nAng)).toFixed(1);
      const inner =
        `<rect x="64" y="10" width="92" height="10" rx="5" fill="#4285F4" stroke="#1B2433" stroke-width="1.6"/>` +
        `<rect x="103" y="20" width="14" height="22" fill="#D5DCE6" stroke="#1B2433" stroke-width="1.6"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="#fff" stroke="#1B2433" stroke-width="2.4"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${rad - 2}" fill="none" stroke="#E3EDFE" stroke-width="3"/>` +
        ticksSVG +
        `<text x="${cx}" y="${cy - 54}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">0</text>` +
        `<text x="${cx}" y="${cy - 38}" font-size="11" font-weight="800" fill="#556072" text-anchor="middle" dominant-baseline="central">(1 kg)</text>` +
        `<text x="${cx}" y="${cy + 55}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">500 g</text>` +
        `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#EA4335" stroke-width="3.2" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${cy}" r="5.5" fill="#EA4335" stroke="#1B2433" stroke-width="1.6"/>`;
      const svg = `<svg viewBox="0 0 220 212" width="220" height="212" style="display:block;margin:0 auto 8px;width:220px!important;max-width:100%!important;height:auto!important" role="img" aria-label="1 kg 저울 그림">${inner}</svg>`;
      return num(`${svg}저울이 가리키는 무게는 몇 g일까요?`, ans,
        `0부터 1 kg(1000 g)까지 10칸이므로 눈금 한 칸은 100 g이에요. 바늘이 ${kAns}칸을 가리키므로 ${ans} g이에요.`);
    },
    "g3-pict"() {
      const themes = [
        {
          title: "마을별 사과 생산량", head: "마을", col2: "사과 수", noun: "사과", unit: "상자", icon: "apple",
          items: ["가 마을", "나 마을", "다 마을", "라 마을"],
          read: x => `${x}의 사과 생산량은 몇 상자일까요?`,
          ext: w => `사과 생산량이 가장 ${w ? "많은" : "적은"} 마을은 어디일까요?`,
          diff: (a, b) => `${j(a, "은는")} ${b}보다 사과를 몇 상자 더 많이 생산했을까요?`,
          sum: "그림그래프에 나타난 마을의 사과 생산량은 모두 몇 상자일까요?"
        },
        {
          title: "반별 빌린 책 수", head: "반", col2: "책 수", noun: "책", unit: "권", icon: "book",
          items: ["1반", "2반", "3반", "4반"],
          read: x => `${x}에서 빌린 책은 몇 권일까요?`,
          ext: w => `빌린 책이 가장 ${w ? "많은" : "적은"} 반은 어느 반일까요?`,
          diff: (a, b) => `${j(a, "은는")} ${b}보다 책을 몇 권 더 많이 빌렸을까요?`,
          sum: "그림그래프에 나타난 반에서 빌린 책은 모두 몇 권일까요?"
        },
        {
          title: "농장별 우유 양", head: "농장", col2: "우유 양", noun: "우유", unit: "병", icon: "milk",
          items: ["가 농장", "나 농장", "다 농장", "라 농장"],
          read: x => `${x}의 우유 양은 몇 병일까요?`,
          ext: w => `우유 양이 가장 ${w ? "많은" : "적은"} 농장은 어디일까요?`,
          diff: (a, b) => `${j(a, "은는")} ${b}보다 우유가 몇 병 더 많을까요?`,
          sum: "그림그래프에 나타난 농장의 우유 양은 모두 몇 병일까요?"
        },
        {
          title: "공원별 심은 나무 수", head: "공원", col2: "나무 수", noun: "나무", unit: "그루", icon: "tree",
          items: ["가 공원", "나 공원", "다 공원", "라 공원"],
          read: x => `${x}에 심은 나무는 몇 그루일까요?`,
          ext: w => `심은 나무가 가장 ${w ? "많은" : "적은"} 공원은 어디일까요?`,
          diff: (a, b) => `${j(a, "은는")} ${b}보다 나무를 몇 그루 더 많이 심었을까요?`,
          sum: "그림그래프에 나타난 공원에 심은 나무는 모두 몇 그루일까요?"
        },
        {
          title: "모둠별 받은 별 수", head: "모둠", col2: "별 수", noun: "별", unit: "개", icon: "star",
          items: ["1모둠", "2모둠", "3모둠", "4모둠"],
          read: x => `${j(x, "이가")} 받은 별은 몇 개일까요?`,
          ext: w => `받은 별이 가장 ${w ? "많은" : "적은"} 모둠은 어느 모둠일까요?`,
          diff: (a, b) => `${j(a, "은는")} ${b}보다 별을 몇 개 더 많이 받았을까요?`,
          sum: "그림그래프에 나타난 모둠이 받은 별은 모두 몇 개일까요?"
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

      const th = pick(themes);
      const cnt = pick([3, 4]);
      const items = th.items.slice(0, cnt);
      const pool = [];
      for (let v = 11; v <= 59; v++) pool.push(v);
      const vals = shuffle(pool).slice(0, cnt);

      const vw = 300, tx = 2, tw = 296, leftW = 68, rightX = tx + leftW, headY = 24, headH = 26;
      const bigSize = 24, bigStep = 26, smallSize = 12, smallStep = 14, padX = 8, maxIconW = tw - leftW - padX * 2;
      let curY = headY + headH;
      let rowsSVG = "";
      items.forEach((name, i) => {
        const tens = Math.floor(vals[i] / 10), ones = vals[i] % 10;
        const bigW = tens * bigSize + (tens - 1) * (bigStep - bigSize);
        const smallW = ones > 0 ? ones * smallSize + (ones - 1) * (smallStep - smallSize) : 0;
        const twoLine = ones > 0 && bigW + 8 + smallW > maxIconW;
        const rowH = twoLine ? 48 : 34;
        rowsSVG += `<rect x="${tx}" y="${curY}" width="${leftW}" height="${rowH}" fill="#F2F5FA"/>`;
        rowsSVG += `<rect x="${rightX}" y="${curY}" width="${tw - leftW}" height="${rowH}" fill="#fff"/>`;
        rowsSVG += `<line x1="${tx}" y1="${curY}" x2="${tx + tw}" y2="${curY}" stroke="#CDD5E1" stroke-width="1.5"/>`;
        rowsSVG += `<text x="${tx + leftW / 2}" y="${curY + rowH / 2}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${name}</text>`;
        const bigY = curY + 5;
        for (let b = 0; b < tens; b++) {
          rowsSVG += iconG(th.icon, rightX + padX + b * bigStep, bigY, bigSize);
        }
        const smallStartX = twoLine ? rightX + padX : rightX + padX + bigW + 8;
        const smallY = twoLine ? curY + 32 : curY + (rowH - smallSize) / 2;
        for (let s = 0; s < ones; s++) {
          rowsSVG += iconG(th.icon, smallStartX + s * smallStep, smallY, smallSize);
        }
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
      const graphHTML = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:300px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${th.title} 그림그래프">${svgInner}</svg>`;

      const m = R(0, 4);
      if (m === 0) {
        const idx = R(0, cnt - 1), v = vals[idx], tens = Math.floor(v / 10), ones = v % 10;
        const why = ones === 0
          ? `${j(items[idx], "은는")} 큰 그림이 ${tens}개이므로 10 × ${tens} = ${j(v + th.unit, "이에요")}.`
          : `${j(items[idx], "은는")} 큰 그림 ${tens}개(${tens * 10})와 작은 그림 ${ones}개(${ones})이므로 ${tens * 10} + ${ones} = ${j(v + th.unit, "이에요")}.`;
        return num(`${graphHTML}${th.read(items[idx])}`, v, why);
      }
      if (m === 1) {
        const wantMax = Math.random() < 0.5;
        const targetVal = wantMax ? Math.max(...vals) : Math.min(...vals);
        const ans = items[vals.indexOf(targetVal)];
        return {
          q: `${graphHTML}${th.ext(wantMax)}`,
          type: "choice",
          ans,
          choices: shuffle([...items]),
          why: `${j(ans, "이가")} ${j(targetVal + th.unit, "으로")} 가장 ${wantMax ? "많아요" : "적어요"}.`
        };
      }
      if (m === 2) {
        const pair = shuffle(Array.from({ length: cnt }, (_, i) => i)).slice(0, 2);
        const [hi, lo] = vals[pair[0]] > vals[pair[1]] ? pair : [pair[1], pair[0]];
        const diff = vals[hi] - vals[lo];
        return num(`${graphHTML}${th.diff(items[hi], items[lo])}`, diff,
          `${j(items[hi], "은는")} ${vals[hi]}${th.unit}, ${j(items[lo], "은는")} ${j(vals[lo] + th.unit, "이에요")}. ${vals[hi]} − ${vals[lo]} = ${j(diff, "이에요")}.`);
      }
      if (m === 3) {
        const sum = vals.reduce((a, b) => a + b, 0);
        return num(`${graphHTML}${th.sum}`, sum,
          `각 ${th.head}의 수를 모두 더해요. ${vals.join(" + ")} = ${j(sum + th.unit, "이에요")}.`);
      }
      const tens = R(1, 9);
      const ones = tens === 1 ? R(1, 9) : (Math.random() < 0.15 ? 0 : R(1, 9));
      const target = tens * 10 + ones;
      const why = ones === 0
        ? `큰 그림 1개가 10${th.unit}이므로 ${j(target + th.unit, "은는")} 큰 그림 ${tens}개로 나타내요.`
        : `큰 그림 1개는 10${th.unit}, 작은 그림 1개는 ${j("1" + th.unit, "이에요")}. ${j(target, "은는")} 10이 ${tens}개, 1이 ${ones}개이므로 큰 그림이 ${tens}개 필요해요.`;
      return num(`${graphHTML}이 그림그래프에 ${th.noun} ${j(target + th.unit, "을를")} 더 나타내려면 큰 그림이 몇 개 필요할까요?`, tens, why);
    },

    /* ---------- 4학년 ---------- */
    "g4-big"() {
      const m = R(0, 3);
      if (m === 0) { const w = R(1, 9), c = R(1, 9); return num(`10000이 ${w}개, 1000이 ${c}개인 수는?`, w * 10000 + c * 1000, `${com(w * 10000)} + ${com(c * 1000)} = ${com(w * 10000 + c * 1000)}`); }
      if (m === 1) { const k = R(1, 9); return num(`${k}억은 1000만이 몇 개인 수일까요?`, k * 10, `1억은 1000만이 10개예요. 그래서 ${k}억은 ${k * 10}개`); }
      if (m === 2) { const k = R(2, 9); return num(`${k}조는 1000억이 몇 개인 수일까요?`, k * 10, `1조는 1000억이 10개예요. 그래서 ${k}조는 ${k * 10}개`); }
      const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), n = +d.join(""), i = R(0, 4), p = 8 - i, v = d[i] * 10 ** p;
      const names = ["억", "천만", "백만", "십만", "만"];
      return num(`${com(n)}에서 숫자 ${j(d[i], "이가")} 나타내는 값은?`, v, `${j(d[i], "은는")} ${names[i]}의 자리 숫자라서 ${j(com(v), "을를")} 나타내요.`);
    },
    "g4-m32"() { const a = R(102, 999), b = R(12, 99); return num(eq(`${a} × ${b} = ${B}`), a * b, `${a} × ${b % 10} = ${com(a * (b % 10))}, ${a} × ${b - b % 10} = ${com(a * (b - b % 10))}, 더하면 ${com(a * b)}`); },
    "g4-d32"() {
      let a, b, q, r; do { b = R(12, 99); q = R(2, 9); r = R(0, b - 1); a = b * q + r; } while (a < 100 || a > 999);
      return { q: `${eq(`${a} ÷ ${b}`)}몫과 나머지를 구해요.`, type: "qr", ans: [q, r], why: `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r}. 몫 ${q}, 나머지 ${r}` };
    },
    "g4-fadd"() {
      const d = R(3, 12), a = R(1, d - 1), b = R(1, d - 1);
      return frac(`${eq(`${F(a, d)} + ${F(b, d)} = ${B}`)}`, a + b, d, `분모는 그대로 두고 분자끼리 더해요: ${a} + ${b} = ${a + b} → ${F(a + b, d)}${a + b > d ? ` = ${M(Math.floor((a + b) / d), (a + b) % d, d)}` : ""}`);
    },
    "g4-fsub"() {
      const d = R(3, 12);
      if (Math.random() < 0.6) { const a = R(2, d - 1), b = R(1, a - 1); return frac(eq(`${F(a, d)} − ${F(b, d)} = ${B}`), a - b, d, `분모는 그대로 두고 분자끼리 빼요: ${a} − ${b} = ${a - b} → ${F(a - b, d)}`); }
      const w1 = R(2, 5), w2 = R(1, w1 - 1), a = R(2, d - 1), b = R(1, a - 1);
      return frac(eq(`${M(w1, a, d)} − ${M(w2, b, d)} = ${B}`), (w1 - w2) * d + a - b, d, `자연수끼리 ${w1} − ${w2} = ${w1 - w2}, 분수끼리 ${F(a, d)} − ${F(b, d)} = ${F(a - b, d)} → ${M(w1 - w2, a - b, d)}`);
    },
    "g4-dadd"() {
      let A, B2; do { A = R(101, 999); B2 = R(101, 999); } while (A % 10 === 0 || B2 % 10 === 0);
      return { q: eq(`${dec(A / 100)} + ${dec(B2 / 100)} = ${B}`), type: "dec", ans: (A + B2) / 100, why: `소수점 자리를 맞추고 자연수처럼 더해요: ${dec((A + B2) / 100)}` };
    },
    "g4-dsub"() {
      let A, B2; do { A = R(150, 999); B2 = R(101, A - 20); } while (A % 10 === 0 || B2 % 10 === 0);
      return { q: eq(`${dec(A / 100)} − ${dec(B2 / 100)} = ${B}`), type: "dec", ans: (A - B2) / 100, why: `소수점 자리를 맞추고 자연수처럼 빼요: ${dec((A - B2) / 100)}` };
    },
    "g4-angle"() {
      const m = R(0, 4);
      if (m === 0) {
        // 1) 반원 각도기 읽기 (20~160도, 10도 단위, 오른쪽 또는 왼쪽 0도 시작)
        const ans = R(2, 16) * 10;
        const fromRight = Math.random() < 0.5;
        const cx = 160, cy = 168, rOut = 150, rInArc = 92;
        const pt = (degR, r) => {
          const rad = degR * Math.PI / 180;
          return [+(cx + r * Math.cos(rad)).toFixed(1), +(cy - r * Math.sin(rad)).toFixed(1)];
        };
        let ticks = "", nums = "";
        for (let d = 0; d <= 180; d += 5) {
          const major = d % 10 === 0;
          const [x1, y1] = pt(d, major ? rOut - 11 : rOut - 7);
          const [x2, y2] = pt(d, rOut);
          ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? "#1B2433" : "#6B778C"}" stroke-width="${major ? 1.6 : 1.1}" stroke-linecap="round"/>`;
          if (major) {
            const outVal = 180 - d; // 바깥쪽: 왼쪽 0 -> 오른쪽 180
            const inVal = d;        // 안쪽: 오른쪽 0 -> 왼쪽 180
            if (d === 0 || d === 180) {
              const sgn = d === 0 ? 1 : -1;
              const ox = +(cx + sgn * 130).toFixed(1), ix = +(cx + sgn * 107).toFixed(1), y0 = cy + 10;
              nums += `<text x="${ox}" y="${y0}" font-size="9.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${outVal}</text>`;
              nums += `<text x="${ix}" y="${y0}" font-size="8.8" font-weight="800" fill="#2B6CE4" text-anchor="middle" dominant-baseline="central">${inVal}</text>`;
            } else {
              const rot = +(90 - d).toFixed(1);
              const [ox, oy] = pt(d, 129);
              const [ix, iy] = pt(d, 108);
              nums += `<text x="${ox}" y="${oy}" font-size="9.3" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="#fff" stroke-width="2.8" transform="rotate(${rot} ${ox} ${oy})">${outVal}</text>`;
              nums += `<text x="${ix}" y="${iy}" font-size="8.5" font-weight="800" fill="#2B6CE4" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="#fff" stroke-width="2.6" transform="rotate(${rot} ${ix} ${iy})">${inVal}</text>`;
            }
          }
        }
        const baseDeg = fromRight ? 0 : 180;
        const rayDeg = fromRight ? ans : 180 - ans;
        const drawRay = deg => {
          const [xA, yA] = pt(deg, rInArc);
          const [xB, yB] = pt(deg, rOut - 12);
          const [xC, yC] = pt(deg, rOut + 3);
          return `<line x1="${cx}" y1="${cy}" x2="${xA}" y2="${yA}" stroke="#EA4335" stroke-width="3.6" stroke-linecap="round"/>` +
            `<line x1="${xA}" y1="${yA}" x2="${xB}" y2="${yB}" stroke="#EA4335" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.5"/>` +
            `<line x1="${xB}" y1="${yB}" x2="${xC}" y2="${yC}" stroke="#EA4335" stroke-width="3.4" stroke-linecap="round"/>`;
        };
        const rArc = 36;
        const [asx, asy] = pt(baseDeg, rArc);
        const [aex, aey] = pt(rayDeg, rArc);
        const sweep = fromRight ? 0 : 1;
        const wedge = `<path d="M ${cx} ${cy} L ${asx} ${asy} A ${rArc} ${rArc} 0 0 ${sweep} ${aex} ${aey} Z" fill="rgba(234,67,53,0.16)"/>` +
          `<path d="M ${asx} ${asy} A ${rArc} ${rArc} 0 0 ${sweep} ${aex} ${aey}" fill="none" stroke="#EA4335" stroke-width="2.4"/>`;
        const svg = `<svg viewBox="0 0 320 192" width="320" height="192" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="각도기 그림">` +
          `<path d="M ${cx - rOut} ${cy} A ${rOut} ${rOut} 0 0 1 ${cx + rOut} ${cy} Z" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.2"/>` +
          `<path d="M ${cx - rInArc} ${cy} A ${rInArc} ${rInArc} 0 0 1 ${cx + rInArc} ${cy}" fill="#fff" stroke="#D8E1EE" stroke-width="1.4"/>` +
          `<line x1="${cx - rOut}" y1="${cy}" x2="${cx + rOut}" y2="${cy}" stroke="#1B2433" stroke-width="2"/>` +
          `${wedge}${ticks}${drawRay(baseDeg)}${drawRay(rayDeg)}${nums}` +
          `<circle cx="${cx}" cy="${cy}" r="4.5" fill="#EA4335" stroke="#fff" stroke-width="1.5"/></svg>`;
        const why = fromRight
          ? `각의 한 변이 오른쪽 0° 눈금에 맞춰져 있으므로 안쪽(파란) 눈금을 읽어요. 다른 변이 ${ans}°를 가리키므로 ${ans}°예요.`
          : `각의 한 변이 왼쪽 0° 눈금에 맞춰져 있으므로 바깥쪽(검은) 눈금을 읽어요. 다른 변이 ${ans}°를 가리키므로 ${ans}°예요.`;
        return num(`${svg}각도는 몇 도일까요?`, ans, why);
      }
      if (m === 1) {
        // 2) 삼각형의 나머지 한 각 (세 각 모두 25도 이상, 5도 단위, 실제 각도에 맞는 SVG)
        let A, B2, C;
        do {
          A = R(5, 25) * 5;
          B2 = R(5, 25) * 5;
          C = 180 - A - B2;
        } while (C < 25 || C > 125);
        const radA = A * Math.PI / 180, radB = B2 * Math.PI / 180, radC = C * Math.PI / 180;
        const lenAC = Math.sin(radB) / Math.sin(radC);
        const raw = [
          { x: 0, y: 0, ang: A },
          { x: 1, y: 0, ang: B2 },
          { x: lenAC * Math.cos(radA), y: -lenAC * Math.sin(radA), ang: C }
        ];
        const xs = raw.map(p => p.x), ys = raw.map(p => p.y);
        const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        const vw = 264, vh = 182, padX = 52, padY = 36;
        const sc = Math.min((vw - padX * 2) / (maxX - minX), (vh - padY * 2) / (maxY - minY));
        const ox = (vw - (maxX - minX) * sc) / 2 - minX * sc;
        const oy = (vh - (maxY - minY) * sc) / 2 - minY * sc;
        const pts = raw.map(p => ({ x: +(p.x * sc + ox).toFixed(1), y: +(p.y * sc + oy).toFixed(1), ang: p.ang }));
        const hideIdx = R(0, 2);
        const ans = pts[hideIdx].ang;
        const known = pts.filter((_, i) => i !== hideIdx).map(p => p.ang);
        let arcs = "", labels = "";
        pts.forEach((P, i) => {
          const Q = pts[(i + 1) % 3], S = pts[(i + 2) % 3];
          const v1x = Q.x - P.x, v1y = Q.y - P.y, l1 = Math.hypot(v1x, v1y);
          const v2x = S.x - P.x, v2y = S.y - P.y, l2 = Math.hypot(v2x, v2y);
          const u1x = v1x / l1, u1y = v1y / l1, u2x = v2x / l2, u2y = v2y / l2;
          let bx = u1x + u2x, by = u1y + u2y;
          const bl = Math.hypot(bx, by) || 1;
          bx /= bl; by /= bl;
          const rA = Math.min(18, Math.max(12, Math.min(l1, l2) * 0.24));
          const a1x = +(P.x + u1x * rA).toFixed(1), a1y = +(P.y + u1y * rA).toFixed(1);
          const a2x = +(P.x + u2x * rA).toFixed(1), a2y = +(P.y + u2y * rA).toFixed(1);
          const cross = u1x * u2y - u1y * u2x;
          const sw = cross > 0 ? 1 : 0;
          const isHide = i === hideIdx;
          arcs += `<path d="M ${P.x} ${P.y} L ${a1x} ${a1y} A ${rA} ${rA} 0 0 ${sw} ${a2x} ${a2y} Z" fill="${isHide ? "rgba(234,67,53,0.18)" : "rgba(66,133,244,0.16)"}"/>` +
            `<path d="M ${a1x} ${a1y} A ${rA} ${rA} 0 0 ${sw} ${a2x} ${a2y}" fill="none" stroke="${isHide ? "#EA4335" : "#4285F4"}" stroke-width="2"/>`;
          const dist = 22;
          const lx = +(P.x - bx * dist).toFixed(1), ly = +(P.y - by * dist).toFixed(1);
          const txt = isHide ? "□°" : `${P.ang}°`;
          labels += `<text x="${lx}" y="${ly}" font-size="16" font-weight="900" fill="${isHide ? "#EA4335" : "#1B2433"}" text-anchor="middle" dominant-baseline="central">${txt}</text>`;
        });
        const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
        const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 10px;max-width:100%;height:auto" role="img" aria-label="삼각형 각도 그림">` +
          `<polygon points="${poly}" fill="#F8FAFD" stroke="#1B2433" stroke-width="2.6" stroke-linejoin="round"/>${arcs}${labels}</svg>`;
        const kSum = known[0] + known[1];
        return num(`${svg}삼각형에서 □에 알맞은 각도는 몇 도일까요?`, ans, `삼각형의 세 각의 합은 180°예요. 180° − (${known[0]}° + ${known[1]}°) = 180° − ${kSum}° = ${ans}°예요.`);
      }
      if (m === 2) {
        // 3) 사각형의 나머지 한 각 (모든 각 50~150도, 5도 단위)
        let a, b, c, d;
        do {
          a = R(10, 30) * 5;
          b = R(10, 30) * 5;
          c = R(10, 30) * 5;
          d = 360 - a - b - c;
        } while (d < 50 || d > 150);
        const s = a + b + c;
        return num(`사각형의 네 각 중 세 각이 ${a}°, ${b}°, ${c}°예요. 나머지 한 각은 몇 도일까요?`, d, `사각형의 네 각의 합은 360°예요. 360° − (${a}° + ${b}° + ${c}°) = 360° − ${s}° = ${d}°예요.`);
      }
      if (m === 3) {
        // 4) 각도의 합과 차
        if (Math.random() < 0.5) {
          const a = R(3, 23) * 5, b = R(3, Math.min(23, 35 - a / 5)) * 5;
          return num(eq(`${a}° + ${b}° = ${B}°`), a + b, `${a}°와 ${b}°를 더하면 ${a + b}°예요.`);
        }
        const a = R(14, 36) * 5, b = R(3, a / 5 - 3) * 5;
        return num(eq(`${a}° − ${b}° = ${B}°`), a - b, `${a}°에서 ${b}°를 빼면 ${a - b}°예요.`);
      }
      // 5) 예각·직각·둔각 고르기
      const kind = R(0, 2);
      const ang = kind === 0 ? R(15, 85) : kind === 1 ? 90 : R(95, 175);
      const ans = kind === 0 ? "예각" : kind === 1 ? "직각" : "둔각";
      const why = kind === 0
        ? `${ang}°는 0°보다 크고 90°보다 작으므로 예각이에요.`
        : kind === 1
          ? `90°인 각은 직각이에요.`
          : `${ang}°는 90°보다 크고 180°보다 작으므로 둔각이에요.`;
      return {
        q: `${eq(`${ang}°`)}이 각은 예각, 직각, 둔각 중 어느 것일까요?`,
        type: "choice",
        ans,
        choices: ["예각", "직각", "둔각"],
        why
      };
    },
    "g4-move"() {
      // 3x3 모눈 위 비대칭(8가지 D4 변환이 모두 다른) 도형들 + 색 점 표시
      const shapes = [
        { cells: [[0, 0], [0, 1], [0, 2], [1, 2]], dot: [1, 2] },               // L자
        { cells: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], dot: [2, 0] },       // F자
        { cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], dot: [1, 0] },       // 깃발(P자)
        { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [2, 1]], dot: [2, 1] } // 왼쪽 위가 꺾인 화살표/갈고리
      ];
      const M = 2; // 3x3 grid max index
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

      const m = R(0, 3);
      if (m <= 1) {
        // 1) 뒤집기·돌리기·밀기 결과 가·나·다·라 2x2 SVG에서 고르기
        const opsAll = ["id", "cw90", "cw180", "cw270", "flipH", "flipV", "flipD1", "flipD2"];
        const base = applyOp(pick(shapes), pick(opsAll));
        const moves = [
          { op: "flipH", ask: "왼쪽으로 뒤집었을 때", why: "왼쪽으로 뒤집으면 왼쪽과 오른쪽이 바뀌어요." },
          { op: "flipV", ask: "위쪽으로 뒤집었을 때", why: "위쪽으로 뒤집으면 위와 아래가 바뀌어요." },
          { op: "cw90", ask: "시계 방향으로 90° 돌렸을 때", why: "시계 방향으로 90° 돌리면 위쪽 부분이 오른쪽으로 돌아가요." },
          { op: "cw180", ask: "시계 방향으로 180° 돌렸을 때", why: "시계 방향으로 180° 돌리면 반 바퀴 돌아 위아래와 좌우가 모두 바뀌어요." },
          { op: "cw270", ask: "시계 방향으로 270° 돌렸을 때", why: "시계 방향으로 270° 돌리면 시계 반대 방향으로 90° 돌린 것과 같아 위쪽 부분이 왼쪽으로 돌아가요." },
          { op: "cw270", ask: "시계 반대 방향으로 90° 돌렸을 때", why: "시계 반대 방향으로 90° 돌리면 위쪽 부분이 왼쪽으로 돌아가요." },
          { op: "id", ask: "오른쪽으로 밀었을 때", why: "도형을 밀면 위치만 바뀌고 모양과 방향은 처음과 같아요." }
        ];
        const mv = pick(moves);
        const correctSh = applyOp(base, mv.op);
        const usedKeys = new Set([shapeKey(correctSh)]);
        const distractorOps = shuffle(["id", "cw90", "cw180", "cw270", "flipH", "flipV", "flipD1", "flipD2"].filter(o => o !== mv.op));
        const opts = [{ ok: true, sh: correctSh }];
        for (const op of distractorOps) {
          if (opts.length >= 4) break;
          const cand = applyOp(base, op);
          const k = shapeKey(cand);
          if (!usedKeys.has(k)) {
            usedKeys.add(k);
            opts.push({ ok: false, sh: cand });
          }
        }
        const ordered = shuffle(opts);
        const labels = ["가", "나", "다", "라"];
        const boxes = [[4, 102], [134, 102], [4, 186], [134, 186]];
        let inner =
          `<text x="130" y="13" font-size="12.5" font-weight="800" fill="#556072" text-anchor="middle">처음 도형</text>` +
          `<rect x="88" y="20" width="84" height="68" rx="10" fill="#EEF4FF" stroke="#4285F4" stroke-width="1.6"/>` +
          drawGrid(base, 103, 27, 18) +
          `<text x="130" y="98" font-size="11.5" font-weight="800" fill="#556072" text-anchor="middle">▼</text>`;
        let ans = "";
        ordered.forEach((o, i) => {
          const [bx, by] = boxes[i];
          if (o.ok) ans = labels[i];
          inner += `<rect x="${bx}" y="${by}" width="122" height="78" rx="10" fill="#F8FAFD" stroke="#D5DCE6" stroke-width="1.4"/>` +
            `<text x="${bx + 12}" y="${by + 20}" font-size="13.5" font-weight="800" fill="#1a56c4">${labels[i]}</text>` +
            drawGrid(o.sh, bx + 44, by + 12, 18);
        });
        const svg = `<svg viewBox="0 0 260 268" width="260" height="268" style="display:block;margin:0 auto 8px;width:260px!important;max-width:100%!important;height:auto!important" role="img" aria-label="처음 도형과 이동 결과 보기 가, 나, 다, 라">${inner}</svg>`;
        return {
          q: `${svg}처음 도형을 ${mv.ask}의 모양은 어느 것일까요?`,
          type: "choice",
          ans,
          choices: labels,
          why: `${mv.why} 따라서 알맞은 것은 ${j(ans, "이에요")}.`
        };
      }
      if (m === 2) {
        // 2) 밀기 문제: 모눈 칸 위치 구하기(num) 또는 밀기 뜻 고르기(choice)
        if (Math.random() < 0.65) {
          const toRight = Math.random() < 0.65;
          const startC = toRight ? R(1, 3) : R(4, 6);
          const move = toRight ? R(1, 6 - startC) : R(1, startC - 1);
          const ans = toRight ? startC + move : startC - move;
          const gx = 30, gy = 16, cs = 30;
          let inner = `<rect x="${gx}" y="${gy}" width="${cs * 6}" height="${cs * 3}" fill="#fff" stroke="#1B2433" stroke-width="1.8"/>`;
          for (let k = 1; k < 6; k++) inner += `<line x1="${gx + k * cs}" y1="${gy}" x2="${gx + k * cs}" y2="${gy + cs * 3}" stroke="#CDD5E1" stroke-width="1.2"/>`;
          for (let k = 1; k < 3; k++) inner += `<line x1="${gx}" y1="${gy + k * cs}" x2="${gx + cs * 6}" y2="${gy + k * cs}" stroke="#CDD5E1" stroke-width="1.2"/>`;
          for (let c = 1; c <= 6; c++) {
            inner += `<text x="${gx + (c - 0.5) * cs}" y="${gy + cs * 3 + 17}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle">${c}</text>`;
          }
          const px = gx + (startC - 0.5) * cs, py = gy + 1.5 * cs;
          inner += `<circle cx="${px}" cy="${py}" r="8" fill="#EA4335" stroke="#1B2433" stroke-width="1.6"/>`;
          const svg = `<svg viewBox="0 0 240 130" width="240" height="130" style="display:block;margin:0 auto 8px;width:240px!important;max-width:100%!important;height:auto!important" role="img" aria-label="모눈 위 점 이동 그림">${inner}</svg>`;
          const dir = toRight ? "오른쪽" : "왼쪽";
          const calc = toRight ? `${startC} + ${move} = ${ans}` : `${startC} − ${move} = ${ans}`;
          return num(`${svg}빨간 점을 ${dir}으로 ${move}칸 밀면 몇 번 칸에 놓일까요?`, ans,
            `${startC}번 칸에서 ${dir}으로 ${move}칸 밀면 ${calc}이므로 ${ans}번 칸이에요.`);
        }
        return {
          q: "도형을 오른쪽이나 위쪽으로 밀면 모양과 방향은 어떻게 될까요?",
          type: "choice",
          ans: "위치만 바뀌고 모양과 방향은 그대로예요.",
          choices: shuffle([
            "위치만 바뀌고 모양과 방향은 그대로예요.",
            "왼쪽과 오른쪽이 서로 바뀌어요.",
            "위와 아래가 서로 바뀌어요.",
            "도형의 크기가 더 커져요."
          ]),
          why: "도형을 밀면 자리(위치)만 옮겨지고 모양과 방향은 처음과 같아요."
        };
      }
      // 3) 같은 결과 각도(num) 또는 뒤집기·돌리기 성질 고르기(choice)
      if (Math.random() < 0.5) {
        const pairs = [
          {
            q: "도형을 시계 방향으로 90° 돌린 것과 같은 것은 시계 반대 방향으로 몇 도 돌린 것일까요?",
            ans: 270,
            why: "한 바퀴는 360°이므로 시계 방향으로 90° 돌린 것은 시계 반대 방향으로 360° − 90° = 270° 돌린 것과 같아요."
          },
          {
            q: "도형을 시계 방향으로 270° 돌린 것과 같은 것은 시계 반대 방향으로 몇 도 돌린 것일까요?",
            ans: 90,
            why: "한 바퀴는 360°이므로 시계 방향으로 270° 돌린 것은 시계 반대 방향으로 360° − 270° = 90° 돌린 것과 같아요."
          },
          {
            q: "도형을 시계 반대 방향으로 90° 돌린 것과 같은 것은 시계 방향으로 몇 도 돌린 것일까요?",
            ans: 270,
            why: "한 바퀴는 360°이므로 시계 반대 방향으로 90° 돌린 것은 시계 방향으로 360° − 90° = 270° 돌린 것과 같아요."
          },
          {
            q: "도형을 시계 방향으로 180° 돌린 것과 같은 것은 시계 반대 방향으로 몇 도 돌린 것일까요?",
            ans: 180,
            why: "180°는 반 바퀴이므로 시계 방향과 시계 반대 방향으로 180° 돌린 결과는 같아요."
          }
        ];
        const it = pick(pairs);
        return num(it.q, it.ans, it.why);
      }
      const props = [
        {
          q: "도형을 같은 방향으로 두 번 뒤집으면 어떻게 될까요?",
          ans: "처음 도형과 같아져요.",
          wrong: ["위와 아래가 반대가 돼요.", "왼쪽과 오른쪽이 반대가 돼요.", "시계 방향으로 90° 돌아간 모양이 돼요."],
          why: "도형을 같은 방향으로 두 번 뒤집으면 처음 모양으로 되돌아와요."
        },
        {
          q: "도형을 시계 방향으로 360° 돌리면 어떻게 될까요?",
          ans: "처음 도형과 같아져요.",
          wrong: ["위와 아래가 바뀌어요.", "왼쪽과 오른쪽이 바뀌어요.", "반 바퀴만 돌아간 모양이 돼요."],
          why: "360°는 한 바퀴이므로 처음 도형과 똑같은 모양이 돼요."
        },
        {
          q: "도형을 왼쪽으로 뒤집고 이어서 위쪽으로 뒤집은 결과와 같은 이동은 무엇일까요?",
          ans: "시계 방향으로 180° 돌리기",
          wrong: ["시계 방향으로 90° 돌리기", "오른쪽으로 밀기", "시계 반대 방향으로 90° 돌리기"],
          why: "좌우와 위아래가 모두 바뀌므로 반 바퀴(180°) 돌린 것과 같아요."
        },
        {
          q: "도형을 위쪽으로 뒤집었을 때와 같은 결과를 만드는 이동은 무엇일까요?",
          ans: "아래쪽으로 뒤집기",
          wrong: ["왼쪽으로 뒤집기", "시계 방향으로 90° 돌리기", "오른쪽으로 밀기"],
          why: "위쪽으로 뒤집기와 아래쪽으로 뒤집기는 둘 다 위와 아래가 바뀌어 결과가 같아요."
        }
      ];
      const it = pick(props);
      return { q: it.q, type: "choice", ans: it.ans, choices: shuffle([it.ans, ...it.wrong]), why: it.why };
    },
    "g4-tri"() {
      // 세 변 길이로 실제 모양 삼각형 SVG 그리기 (폭 240px)
      const triSVG = (base, left, right, labels, tickSides = []) => {
        const cosA = (left * left + base * base - right * right) / (2 * left * base);
        const sinA = Math.sqrt(Math.max(0.01, 1 - cosA * cosA));
        const raw = [
          { x: 0, y: 0 },
          { x: base, y: 0 },
          { x: left * cosA, y: -left * sinA }
        ];
        const xs = raw.map(p => p.x), ys = raw.map(p => p.y);
        const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        const vw = 240, vh = 152, padX = 56, padY = 26;
        const sc = Math.min((vw - padX * 2) / (maxX - minX), (vh - padY * 2) / (maxY - minY));
        const ox = (vw - (maxX - minX) * sc) / 2 - minX * sc;
        const oy = (vh - (maxY - minY) * sc) / 2 - minY * sc - 4;
        const pts = raw.map(p => ({ x: +(p.x * sc + ox).toFixed(1), y: +(p.y * sc + oy).toFixed(1) }));
        const gx = (pts[0].x + pts[1].x + pts[2].x) / 3;
        const gy = (pts[0].y + pts[1].y + pts[2].y) / 3;
        // edges: 0 = bottom (0-1), 1 = left (0-2), 2 = right (1-2)
        const edges = [[pts[0], pts[1]], [pts[0], pts[2]], [pts[1], pts[2]]];
        let extra = "";
        edges.forEach(([P, Q], ei) => {
          const dx = Q.x - P.x, dy = Q.y - P.y, len = Math.hypot(dx, dy) || 1;
          const mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2;
          let nx = -dy / len, ny = dx / len;
          if (nx * (gx - mx) + ny * (gy - my) > 0) { nx = -nx; ny = -ny; }
          if (tickSides.includes(ei)) {
            const tx1 = +(mx - nx * 5).toFixed(1), ty1 = +(my - ny * 5).toFixed(1);
            const tx2 = +(mx + nx * 5).toFixed(1), ty2 = +(my + ny * 5).toFixed(1);
            extra += `<line x1="${tx1}" y1="${ty1}" x2="${tx2}" y2="${ty2}" stroke="#EA4335" stroke-width="2.2" stroke-linecap="round"/>`;
          }
          const lbl = labels[ei];
          if (!lbl) return;
          const isBox = lbl.includes("□");
          const col = isBox ? "#EA4335" : "#1B2433";
          if (ei === 0) {
            extra += `<text x="${+mx.toFixed(1)}" y="${+(my + 17).toFixed(1)}" font-size="13.5" font-weight="800" fill="${col}" text-anchor="middle">${lbl}</text>`;
          } else {
            const anchor = nx < 0 ? "end" : "start";
            const dist = tickSides.includes(ei) ? 11 : 9;
            const lx = +(mx + nx * dist).toFixed(1), ly = +(my + ny * dist).toFixed(1);
            extra += `<text x="${lx}" y="${ly}" font-size="13.5" font-weight="800" fill="${col}" text-anchor="${anchor}" dominant-baseline="central">${lbl}</text>`;
          }
        });
        const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="삼각형 그림"><polygon points="${poly}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>${extra}</svg>`;
      };

      const m = R(0, 3);
      if (m === 0) {
        // 1) 세 변의 길이(cm)로 이름 고르기 (SVG 섞기)
        const kind = R(0, 2); // 0: 정삼각형, 1: 이등변삼각형, 2: 어느 것도 아님
        let base, left, right, ans, why;
        if (kind === 0) {
          const s = R(4, 15);
          base = left = right = s;
          ans = "정삼각형";
          why = `세 변의 길이가 모두 ${s} cm로 같으므로 가장 알맞은 이름은 정삼각형이에요.`;
        } else if (kind === 1) {
          const a = R(5, 14);
          let b;
          do { b = R(Math.max(4, Math.ceil(a * 0.6)), Math.min(18, Math.floor(a * 1.55))); } while (b === a);
          base = b; left = a; right = a;
          ans = "이등변삼각형";
          why = `두 변의 길이가 ${a} cm로 같고 나머지 한 변은 ${b} cm이므로 이등변삼각형이에요.`;
        } else {
          const triples = [
            [6, 8, 10], [5, 7, 9], [6, 9, 11], [7, 9, 12], [6, 7, 10],
            [7, 8, 11], [8, 10, 13], [5, 8, 10], [6, 10, 12], [7, 10, 13]
          ];
          const [s1, s2, s3] = pick(triples);
          base = s3; left = s1; right = s2;
          ans = "어느 것도 아님";
          why = `세 변의 길이가 ${s1} cm, ${s2} cm, ${s3} cm로 모두 다르므로 정삼각형도 이등변삼각형도 아니에요.`;
        }
        const choices = ["정삼각형", "이등변삼각형", "어느 것도 아님"];
        if (Math.random() < 0.6) {
          const svg = triSVG(base, left, right, [`${base} cm`, `${left} cm`, `${right} cm`]);
          return { q: `${svg}이 삼각형의 가장 알맞은 이름은 무엇일까요?`, type: "choice", ans, choices, why };
        }
        const shown = shuffle([base, left, right]);
        return {
          q: `세 변의 길이가 ${shown[0]} cm, ${shown[1]} cm, ${shown[2]} cm인 삼각형의 가장 알맞은 이름은 무엇일까요?`,
          type: "choice", ans, choices, why
        };
      }
      if (m === 1) {
        // 2) 세 각의 크기로 예각·직각·둔각삼각형 고르기
        const kind = R(0, 2);
        let angs, ans, why;
        if (kind === 0) {
          let a, b, c;
          do {
            a = R(8, 16) * 5;
            b = R(8, 16) * 5;
            c = 180 - a - b;
          } while (c < 30 || c > 85);
          angs = shuffle([a, b, c]);
          ans = "예각삼각형";
          why = `세 각(${angs[0]}°, ${angs[1]}°, ${angs[2]}°)이 모두 90°보다 작은 예각이므로 예각삼각형이에요.`;
        } else if (kind === 1) {
          const a = R(4, 14) * 5, b = 90 - a;
          angs = shuffle([90, a, b]);
          ans = "직각삼각형";
          why = `세 각 중 한 각이 90°(직각)이므로 직각삼각형이에요.`;
        } else {
          const o = R(20, 27) * 5; // 100..135
          const a = R(4, (180 - o) / 5 - 4) * 5, b = 180 - o - a;
          angs = shuffle([o, a, b]);
          ans = "둔각삼각형";
          why = `세 각 중 ${o}°가 90°보다 큰 둔각이므로 둔각삼각형이에요.`;
        }
        return {
          q: `세 각의 크기가 ${angs[0]}°, ${angs[1]}°, ${angs[2]}°인 삼각형은 무엇일까요?`,
          type: "choice",
          ans,
          choices: ["예각삼각형", "직각삼각형", "둔각삼각형"],
          why
        };
      }
      if (m === 2) {
        // 3) 이등변삼각형 나머지 한 각 / 정삼각형의 한 각(60°)
        const sub = R(0, 2);
        if (sub === 0) {
          const s = R(5, 14);
          const svg = triSVG(s, s, s, [`${s} cm`, `${s} cm`, `${s} cm`]);
          return num(`${svg}정삼각형의 한 각의 크기는 몇 도일까요?`, 60,
            `정삼각형은 세 각의 크기가 모두 같으므로 180° ÷ 3 = 60°예요.`);
        }
        let base;
        do { base = R(7, 15) * 5; } while (base === 60);
        const top = 180 - 2 * base;
        if (sub === 1) {
          return num(`이등변삼각형의 두 각이 ${base}°, ${base}°일 때, 나머지 한 각은 몇 도일까요?`, top,
            `삼각형의 세 각의 합은 180°예요. 180° − (${base}° + ${base}°) = ${top}°예요.`);
        }
        return num(`이등변삼각형에서 길이가 같은 두 변 사이의 각이 ${top}°일 때, 나머지 한 각(밑각)은 몇 도일까요?`, base,
          `이등변삼각형은 두 밑각의 크기가 같아요. (180° − ${top}°) ÷ 2 = ${180 - top}° ÷ 2 = ${base}°예요.`);
      }
      // 4) 이등변삼각형 둘레로 나머지 한 변 구하기 (SVG)
      const a = R(5, 14);
      let b;
      do { b = R(Math.max(4, Math.ceil(a * 0.6)), Math.min(16, Math.floor(a * 1.55))); } while (b === a);
      const perim = 2 * a + b;
      if (Math.random() < 0.5) {
        const svg = triSVG(b, a, a, ["□ cm", `${a} cm`, `${a} cm`], [1, 2]);
        return num(`${svg}둘레가 ${perim} cm인 이등변삼각형에서 □에 알맞은 길이는 몇 cm일까요?`, b,
          `길이가 같은 두 변의 합은 ${a} + ${a} = ${2 * a} cm예요. 둘레에서 빼면 ${perim} − ${2 * a} = ${b} cm예요.`);
      }
      const svg = triSVG(b, a, a, [`${b} cm`, "□ cm", ""], [1, 2]);
      return num(`${svg}둘레가 ${perim} cm인 이등변삼각형에서 길이가 같은 한 변(□)은 몇 cm일까요?`, a,
        `둘레에서 밑변을 빼면 ${perim} − ${b} = ${2 * a} cm예요. 길이가 같은 두 변으로 나누면 ${2 * a} ÷ 2 = ${a} cm예요.`);
    },
    "g4-para"() {
      const m = R(0, 3);
      if (m === 0) {
        // 1) 도형 SVG에서 서로 평행한 변은 몇 쌍인가요
        const onePair = [
          {
            name: "사다리꼴", pts: [[76, 26], [164, 26], [202, 114], [38, 114]],
            why: "사다리꼴은 위아래 한 쌍의 변만 서로 평행해요. 그래서 1쌍이에요."
          },
          {
            name: "직각사다리꼴", pts: [[56, 26], [142, 26], [194, 114], [56, 114]],
            why: "위아래 한 쌍의 변만 서로 평행하고 왼쪽과 오른쪽 변은 길게 늘이면 만나므로 1쌍이에요."
          },
          {
            name: "사다리꼴", pts: [[64, 20], [176, 48], [176, 114], [64, 114]],
            why: "왼쪽과 오른쪽 한 쌍의 변만 서로 평행해요. 그래서 1쌍이에요."
          }
        ];
        const twoPair = [
          {
            name: "직사각형", pts: [[42, 28], [198, 28], [198, 112], [42, 112]],
            why: "직사각형은 마주 보는 두 쌍의 변이 모두 서로 평행해요. 그래서 2쌍이에요."
          },
          {
            name: "정사각형", pts: [[76, 24], [164, 24], [164, 112], [76, 112]],
            why: "정사각형은 마주 보는 두 쌍의 변이 모두 서로 평행해요. 그래서 2쌍이에요."
          },
          {
            name: "평행사변형", pts: [[70, 28], [204, 28], [170, 112], [36, 112]],
            why: "평행사변형은 마주 보는 두 쌍의 변이 모두 서로 평행해요. 그래서 2쌍이에요."
          },
          {
            name: "마름모", pts: [[120, 20], [194, 70], [120, 120], [46, 70]],
            why: "마름모는 마주 보는 두 쌍의 변이 모두 서로 평행해요. 그래서 2쌍이에요."
          }
        ];
        const isOne = Math.random() < 0.5;
        const sh = pick(isOne ? onePair : twoPair);
        const ans = isOne ? 1 : 2;
        const poly = sh.pts.map(p => `${p[0]},${p[1]}`).join(" ");
        const svg = `<svg viewBox="0 0 240 138" width="240" height="138" style="display:block;margin:0 auto 8px;width:240px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${sh.name} 그림"><polygon points="${poly}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
        return num(`${svg}이 도형에서 서로 평행한 변은 몇 쌍일까요?`, ans, sh.why);
      }
      if (m === 1) {
        // 2) 평행선 두 줄과 그 사이 선분 여러 개 SVG에서 평행선 사이의 거리(cm)
        const d = R(3, 9);
        const d1 = d + R(1, 2), d2 = d1 + R(1, 3);
        const segs = shuffle([
          { kind: "perp", len: d, dx: 0 },
          { kind: "slant", len: d1, dx: 24 },
          { kind: "slant", len: d2, dx: -36 }
        ]);
        const yTop = 28, yBot = 110;
        const slots = [56, 130, 202];
        let inner =
          `<line x1="12" y1="${yTop}" x2="248" y2="${yTop}" stroke="#1B2433" stroke-width="2.4"/>` +
          `<line x1="12" y1="${yBot}" x2="248" y2="${yBot}" stroke="#1B2433" stroke-width="2.4"/>` +
          `<text x="16" y="${yTop - 8}" font-size="12.5" font-weight="800" fill="#1a56c4">가</text>` +
          `<text x="16" y="${yBot + 17}" font-size="12.5" font-weight="800" fill="#1a56c4">나</text>`;
        segs.forEach((sg, i) => {
          const cx = slots[i];
          const x1 = cx - sg.dx / 2, x2 = cx + sg.dx / 2;
          const isPerp = sg.kind === "perp";
          const col = "#4285F4";
          inner += `<line x1="${x1}" y1="${yTop}" x2="${x2}" y2="${yBot}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
          if (isPerp) {
            inner += `<path d="M ${x2} ${yBot - 10} L ${x2 + 10} ${yBot - 10} L ${x2 + 10} ${yBot}" fill="none" stroke="${col}" stroke-width="1.8"/>`;
          }
          const ly = (yTop + yBot) / 2;
          inner += `<rect x="${cx - 21}" y="${ly - 10}" width="42" height="20" rx="4" fill="#fff" fill-opacity="0.94"/>` +
            `<text x="${cx}" y="${ly}" font-size="12.5" font-weight="800" fill="${col}" text-anchor="middle" dominant-baseline="central">${sg.len} cm</text>`;
        });
        const svg = `<svg viewBox="0 0 260 136" width="260" height="136" style="display:block;margin:0 auto 8px;width:260px!important;max-width:100%!important;height:auto!important" role="img" aria-label="평행선 사이의 거리 그림">${inner}</svg>`;
        return num(`${svg}직선 가와 직선 나가 서로 평행할 때, 평행선 사이의 거리는 몇 cm일까요?`, d,
          `평행선 사이의 거리는 두 평행선에 수직으로 그은 가장 짧은 선분의 길이이므로 ${d} cm예요.`);
      }
      if (m === 2) {
        // 3) 수선·평행선 뜻 보기 고르기
        const bank = [
          {
            q: "두 직선이 만나서 이루는 각이 직각일 때, 한 직선을 다른 직선에 대한 무엇이라고 할까요?",
            ans: "수선",
            wrong: ["평행선", "대각선", "반지름"],
            why: "두 직선이 만나 직각을 이룰 때, 한 직선을 다른 직선에 대한 수선이라고 해요."
          },
          {
            q: "한 직선에 수직인 두 직선을 그었을 때, 아무리 길게 늘여도 만나지 않는 두 직선을 무엇이라고 할까요?",
            ans: "평행선",
            wrong: ["수선", "대각선", "꼭짓점"],
            why: "서로 만나지 않는 두 직선을 평행하다고 하며, 이 두 직선을 평행선이라고 해요."
          },
          {
            q: "평행선에 대한 설명으로 알맞은 것은 어느 것일까요?",
            ans: "아무리 길게 늘여도 서로 만나지 않아요.",
            wrong: ["길게 늘이면 한 점에서 꼭 만나요.", "두 직선이 만나서 직각을 이루어요.", "평행선 사이의 거리는 재는 곳에 따라 달라요."],
            why: "평행선은 아무리 길게 늘여도 만나지 않고, 평행선 사이의 거리는 어느 곳에서 재어도 같아요."
          },
          {
            q: "평행선 사이의 거리에 대한 설명으로 알맞은 것은 어느 것일까요?",
            ans: "한 직선에서 다른 직선에 수직으로 그은 선분의 길이에요.",
            wrong: ["두 평행선 사이에 비스듬히 그은 가장 긴 선분의 길이에요.", "두 평행선을 길게 늘인 전체 길이에요.", "재는 자리에 따라 거리가 계속 달라져요."],
            why: "평행선 사이의 거리는 평행선에 수직으로 그은 선분의 길이로, 두 평행선 사이에 그을 수 있는 가장 짧은 선분이에요."
          }
        ];
        const it = pick(bank);
        return { q: it.q, type: "choice", ans: it.ans, choices: shuffle([it.ans, ...it.wrong]), why: it.why };
      }
      // 4) 직선 가와 나가 수직일 때 생기는 각은 몇 도 (90)
      const svg = `<svg viewBox="0 0 220 124" width="220" height="124" style="display:block;margin:0 auto 8px;width:220px!important;max-width:100%!important;height:auto!important" role="img" aria-label="서로 수직인 두 직선 그림">` +
        `<line x1="24" y1="78" x2="196" y2="78" stroke="#1B2433" stroke-width="2.4"/>` +
        `<line x1="110" y1="14" x2="110" y2="112" stroke="#1B2433" stroke-width="2.4"/>` +
        `<path d="M 110 64 L 124 64 L 124 78" fill="none" stroke="#EA4335" stroke-width="2"/>` +
        `<text x="184" y="96" font-size="13" font-weight="800" fill="#1a56c4">가</text>` +
        `<text x="120" y="26" font-size="13" font-weight="800" fill="#1a56c4">나</text>` +
        `<text x="132" y="58" font-size="14" font-weight="900" fill="#EA4335">□°</text></svg>`;
      return num(`${svg}직선 가와 직선 나가 서로 수직일 때, 두 직선이 만나서 생기는 각은 몇 도일까요?`, 90,
        `서로 수직인 두 직선이 만나면 직각이 생기므로 90°예요.`);
    },
    "g4-poly"() {
      // 정n각형 SVG (폭 220px)
      const regPolySVG = (n, lbl, showDots) => {
        const vw = 220, vh = lbl ? 156 : 144, cx = 110, cy = lbl ? 68 : 72, rad = 52;
        const startAng = n % 2 === 0 ? -Math.PI / 2 + Math.PI / n : -Math.PI / 2;
        const pts = Array.from({ length: n }, (_, i) => {
          const ang = startAng + (2 * Math.PI * i) / n;
          return [+(cx + rad * Math.cos(ang)).toFixed(1), +(cy + rad * Math.sin(ang)).toFixed(1)];
        });
        let inner = `<polygon points="${pts.map(p => `${p[0]},${p[1]}`).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>`;
        if (showDots) {
          pts.forEach(([x, y]) => {
            inner += `<circle cx="${x}" cy="${y}" r="3.4" fill="#4285F4"/>`;
          });
        }
        if (lbl) {
          const maxY = Math.max(...pts.map(p => p[1]));
          const col = lbl.includes("□") ? "#EA4335" : "#1B2433";
          inner += `<text x="${cx}" y="${+(maxY + 20).toFixed(1)}" font-size="14" font-weight="800" fill="${col}" text-anchor="middle">${lbl}</text>`;
        }
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="다각형 그림">${inner}</svg>`;
      };

      const m = R(0, 3);
      if (m === 0) {
        // 1) 변의 수 또는 다각형 SVG 보고 이름(오·육·칠·팔각형) 고르기
        const polys = [
          { n: 5, name: "오각형" },
          { n: 6, name: "육각형" },
          { n: 7, name: "칠각형" },
          { n: 8, name: "팔각형" }
        ];
        const it = pick(polys);
        const choices = polys.map(p => p.name);
        if (Math.random() < 0.6) {
          const svg = regPolySVG(it.n, "", true);
          return {
            q: `${svg}이 다각형의 이름은 무엇일까요?`,
            type: "choice", ans: it.name, choices,
            why: `변의 수를 세어 보면 ${it.n}개이므로 ${it.name}이에요.`
          };
        }
        const askEdge = Math.random() < 0.5;
        return {
          q: `${askEdge ? "변" : "꼭짓점"}이 ${it.n}개인 다각형의 이름은 무엇일까요?`,
          type: "choice", ans: it.name, choices,
          why: `${askEdge ? "변" : "꼭짓점"}이 ${it.n}개인 다각형은 ${it.name}이에요.`
        };
      }
      if (m === 1) {
        // 2) 정다각형 한 변과 이름으로 둘레 구하기 / 둘레와 이름으로 한 변 구하기
        const regs = [
          { n: 3, name: "정삼각형" },
          { n: 4, name: "정사각형" },
          { n: 5, name: "정오각형" },
          { n: 6, name: "정육각형" },
          { n: 8, name: "정팔각형" }
        ];
        const it = pick(regs);
        const s = R(3, 15), perim = s * it.n;
        if (Math.random() < 0.5) {
          const svg = regPolySVG(it.n, `${s} cm`, false);
          return num(`${svg}한 변의 길이가 ${s} cm인 ${it.name}의 둘레는 몇 cm일까요?`, perim,
            `${it.name}은 길이가 같은 변이 ${it.n}개이므로 ${s} × ${it.n} = ${perim} cm예요.`);
        }
        const svg = regPolySVG(it.n, "□ cm", false);
        return num(`${svg}둘레가 ${perim} cm인 ${it.name}의 한 변의 길이는 몇 cm일까요?`, s,
          `${it.name}은 길이가 같은 변이 ${it.n}개이므로 ${perim} ÷ ${it.n} = ${s} cm예요.`);
      }
      if (m === 2) {
        // 3) 사각형·오각형·육각형의 대각선 수 (2, 5, 9)
        const diags = [
          { n: 4, name: "사각형", ans: 2, why: "사각형은 마주 보는 꼭짓점끼리 이으면 대각선을 모두 2개 그을 수 있어요." },
          { n: 5, name: "오각형", ans: 5, why: "오각형은 한 꼭짓점에서 2개씩 그을 수 있고 겹치는 것을 나누면 대각선이 모두 5개예요." },
          { n: 6, name: "육각형", ans: 9, why: "육각형은 한 꼭짓점에서 3개씩 그을 수 있고 겹치는 것을 나누면 대각선이 모두 9개예요." }
        ];
        const it = pick(diags);
        const svg = regPolySVG(it.n, "", true);
        return num(`${svg}${it.name}에 그을 수 있는 대각선은 모두 몇 개일까요?`, it.ans, it.why);
      }
      // 4) 정사각형·마름모·직사각형·대각선 성질 보기 고르기
      const props = [
        {
          q: "두 대각선의 길이가 같고 서로 수직으로 만나는 사각형은 어느 것일까요?",
          ans: "정사각형",
          wrong: ["직사각형", "마름모", "평행사변형"],
          why: "정사각형은 두 대각선의 길이가 같고 서로 수직으로 만나며 서로를 똑같이 둘로 나누어요."
        },
        {
          q: "두 대각선이 서로 수직으로 만나지만, 두 대각선의 길이는 다를 수 있는 사각형은 어느 것일까요?",
          ans: "마름모",
          wrong: ["직사각형", "사다리꼴", "정삼각형"],
          why: "마름모는 네 변의 길이가 모두 같고, 두 대각선이 서로 수직으로 만나요."
        },
        {
          q: "두 대각선의 길이가 같지만, 서로 수직으로 만나지 않을 수 있는 사각형은 어느 것일까요?",
          ans: "직사각형",
          wrong: ["마름모", "사다리꼴", "오각형"],
          why: "직사각형은 두 대각선의 길이가 같고 서로를 똑같이 둘로 나누어요."
        },
        {
          q: "다각형에서 '대각선'의 뜻으로 알맞은 것은 어느 것일까요?",
          ans: "서로 이웃하지 않는 두 꼭짓점을 이은 선분이에요.",
          wrong: ["서로 이웃한 두 꼭짓점을 이은 변이에요.", "도형의 둘레를 모두 더한 길이예요.", "항상 서로 수직으로 만나는 두 직선이에요."],
          why: "대각선은 다각형에서 서로 이웃하지 않는 두 꼭짓점을 이은 선분이에요."
        }
      ];
      const it = pick(props);
      return { q: it.q, type: "choice", ans: it.ans, choices: shuffle([it.ans, ...it.wrong]), why: it.why };
    },
    "g4-seq"() {
      const m = R(0, 3);
      if (m === 0) {
        // 1) 수 배열표 (4줄×4칸 HTML 표, 세 자리~다섯 자리 수)
        const [dx, dy] = pick([
          [10, 100], [100, 10], [100, 1000], [1000, 100], [10, 1000], [1000, 10],
          [50, 200], [200, 50], [100, 500], [500, 100], [200, 1000], [1000, 200],
          [500, 1000], [1000, 500], [1000, 10000]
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
        const br = R(0, 3), bc = R(0, 3);
        const ans = val(br, bc);
        const tStyle = 'margin:10px auto;border-collapse:collapse;font-size:clamp(12px,3.5vw,17px);font-weight:800;width:min(100%,336px);table-layout:fixed;font-variant-numeric:tabular-nums';
        const tdBase = 'padding:7px 2px;border:1.5px solid #CDD5E1;text-align:center';
        const rowsHTML = Array.from({ length: 4 }, (_, r) =>
          `<tr>` + Array.from({ length: 4 }, (_, c) =>
            r === br && c === bc
              ? `<td style="${tdBase};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
              : `<td style="${tdBase};background:${(r + c) % 2 ? "#F8FAFD" : "#fff"}">${val(r, c)}</td>`
          ).join("") + `</tr>`
        ).join("");
        const tbl = `<table style="${tStyle}" aria-label="수 배열표">${rowsHTML}</table>`;
        let calc;
        if (bc > 0) calc = `왼쪽 칸 ${val(br, bc - 1)}에 ${j(dx, "을를")} 더하면 ${val(br, bc - 1)} + ${dx} = ${j(ans, "이에요")}.`;
        else if (br > 0) calc = `위쪽 칸 ${val(br - 1, bc)}에 ${j(dy, "을를")} 더하면 ${val(br - 1, bc)} + ${dy} = ${j(ans, "이에요")}.`;
        else calc = `오른쪽 칸 ${val(0, 1)}에서 ${j(dx, "을를")} 빼면 ${val(0, 1)} − ${dx} = ${j(ans, "이에요")}.`;
        return num(`수 배열표의 규칙을 찾아 □에 알맞은 수를 쓰세요.${tbl}`, ans, `오른쪽으로 ${dx}씩, 아래로 ${dy}씩 커지는 규칙이에요. ${calc}`);
      }
      if (m === 1) {
        // 2) 한 줄 수 배열에서 일정하게 커지거나 작아지는 규칙 (세 자리~다섯 자리, 수 5개 이상 보여 줌)
        const tier = R(0, 2);
        const d = tier === 0 ? pick([10, 20, 25, 30, 50, 100, 110, 120, 150])
          : tier === 1 ? pick([100, 200, 250, 300, 500, 1000, 1100, 1200])
          : pick([1000, 2000, 2500, 3000, 5000, 10000]);
        const dir = Math.random() < 0.5 ? 1 : -1;
        const len = 6; // 빈칸 1개 제외하고 수 5개 보임
        const lo = tier === 0 ? 100 : tier === 1 ? 1000 : 10000;
        const hi = tier === 0 ? 999 : tier === 1 ? 9999 : 99999;
        const span = d * (len - 1);
        const start = dir === 1 ? R(lo, hi - span) : R(lo + span, hi);
        const seq = Array.from({ length: len }, (_, i) => start + dir * d * i);
        const pos = R(1, len - 1);
        const ans = seq[pos];
        const disp = seq.map((n, i) => (i === pos ? B : n)).join(", ");
        const why = dir === 1
          ? `${d}씩 커지는 규칙이에요. ${seq[pos - 1]} + ${d} = ${j(ans, "이에요")}.`
          : `${d}씩 작아지는 규칙이에요. ${seq[pos - 1]} − ${d} = ${j(ans, "이에요")}.`;
        return num(`규칙을 찾아 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:normal;line-height:1.5;font-size:clamp(17px,4.4vw,24px)">${disp}</div>`, ans, why);
      }
      if (m === 2) {
        // 3) 곱하거나 나누는 규칙 (2·3·4·5배, 모든 수 자연수, 10000 이하)
        const k = pick([2, 3, 4, 5]);
        const len = 5;
        const maxBase = Math.floor(10000 / (k ** (len - 1)));
        const base = R(1, Math.min(maxBase, k === 2 ? 40 : 25));
        const up = Array.from({ length: len }, (_, i) => base * (k ** i));
        const isMul = Math.random() < 0.5;
        const seq = isMul ? up : [...up].reverse();
        const pos = R(1, len - 1);
        const ans = seq[pos];
        const disp = seq.map((n, i) => (i === pos ? B : n)).join(", ");
        const why = isMul
          ? `앞의 수에 ${j(k, "을를")} 곱하는 규칙이에요. ${seq[pos - 1]} × ${k} = ${j(ans, "이에요")}.`
          : `앞의 수를 ${j(k, "으로")} 나누는 규칙이에요. ${seq[pos - 1]} ÷ ${k} = ${j(ans, "이에요")}.`;
        return num(`규칙을 찾아 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:normal;line-height:1.5;font-size:clamp(18px,4.6vw,25px)">${disp}</div>`, ans, why);
      }
      // 4) 커지는 수가 1씩 또는 2씩 늘어나는 규칙
      const dd = pick([1, 2]);
      const d0 = R(1, 4);
      const start = R(1, 15);
      const len = 6;
      const seq = [start];
      for (let i = 1; i < len; i++) seq.push(seq[i - 1] + d0 + dd * (i - 1));
      const pos = pick([4, 5]);
      const ans = seq[pos];
      const add = d0 + dd * (pos - 1);
      const disp = seq.map((n, i) => (i === pos ? B : n)).join(", ");
      const why = `커지는 수가 ${d0}, ${d0 + dd}, ${d0 + 2 * dd}…처럼 ${dd}씩 늘어나는 규칙이에요. ${seq[pos - 1]} + ${add} = ${j(ans, "이에요")}.`;
      return num(`규칙을 찾아 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:normal;line-height:1.5;font-size:clamp(18px,4.6vw,25px)">${disp}</div>`, ans, why);
    },
    "g4-calc"() {
      const m = R(0, 4);
      const linesHTML = rows => `<div style="display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;margin:8px auto 6px;padding:10px 14px;background:#F8FAFD;border:1.5px solid #D8E1EE;border-radius:14px;max-width:100%;font-size:clamp(18px,6vw,28px);font-weight:900;line-height:1.35;font-variant-numeric:tabular-nums">${rows.map(r => `<div style="white-space:nowrap">${r}</div>`).join("")}</div>`;
      if (m === 0) {
        // 1) 덧셈 배열
        const k = R(0, 2), d = pick([10, 100, 1000]);
        if (k === 0) {
          const a0 = d === 10 ? R(1, 20) * 10 : d === 100 ? R(1, 15) * 100 : 1000;
          const b0 = d === 10 ? R(1, 20) * 10 : d === 100 ? R(1, 15) * 100 : R(1, 2) * 1000;
          const rows = [0, 1, 2, 3].map(i => `${a0 + i * d} + ${b0 + i * d} = ${i < 3 ? a0 + b0 + 2 * i * d : B}`);
          const ans = a0 + b0 + 6 * d;
          return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `더하는 두 수가 모두 ${d}씩 커지므로 합은 ${2 * d}씩 커져요. ${ans - 2 * d} + ${2 * d} = ${j(ans, "이에요")}.`);
        }
        if (k === 1) {
          const first = Math.random() < 0.5;
          const a0 = d === 10 ? R(10, 50) * 10 : d === 100 ? R(1, 35) * 100 : R(1, 3) * 1000;
          const b0 = d === 10 ? R(10, 40) * 10 : d === 100 ? R(1, 25) * 100 : R(1, 3) * 1000;
          const rows = [0, 1, 2, 3].map(i => {
            const a = first ? a0 + i * d : a0, b = first ? b0 : b0 + i * d;
            return `${a} + ${b} = ${i < 3 ? a + b : B}`;
          });
          const ans = a0 + b0 + 3 * d;
          return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `더하는 두 수 중 ${first ? "앞의 수만" : "뒤의 수만"} ${d}씩 커지므로 합도 ${d}씩 커져요. ${ans - d} + ${d} = ${j(ans, "이에요")}.`);
        }
        const a0 = d === 10 ? R(10, 40) * 10 : d === 100 ? R(1, 30) * 100 : R(1, 4) * 1000;
        const b0 = d === 10 ? R(4, 15) * 10 : d === 100 ? R(4, 15) * 100 : R(4, 5) * 1000;
        const ans = a0 + b0;
        const rows = [0, 1, 2, 3].map(i => `${a0 + i * d} + ${b0 - i * d} = ${i < 3 ? ans : B}`);
        return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `앞의 수는 ${d}씩 커지고 뒤의 수는 ${d}씩 작아져서 합이 항상 같아요. 그래서 답은 ${j(ans, "이에요")}.`);
      }
      if (m === 1) {
        // 2) 뺄셈 배열
        const k = R(0, 2), d = pick([10, 100, 1000]);
        if (k === 0) {
          const b = d === 10 ? R(10, 30) * 10 : d === 100 ? R(1, 9) * 100 : R(1, 3) * 1000;
          const a0 = b + (d === 10 ? R(4, 20) * 10 : d === 100 ? R(4, 15) * 100 : R(4, 6) * 1000);
          const rows = [0, 1, 2, 3].map(i => `${a0 - i * d} − ${b} = ${i < 3 ? a0 - i * d - b : B}`);
          const ans = a0 - 3 * d - b;
          return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `빼는 수는 같고 앞의 수만 ${d}씩 작아지므로 차도 ${d}씩 작아져요. ${ans + d} − ${d} = ${j(ans, "이에요")}.`);
        }
        if (k === 1) {
          const b = d === 10 ? R(10, 30) * 10 : d === 100 ? R(1, 9) * 100 : R(1, 3) * 1000;
          const a0 = b + (d === 10 ? R(2, 15) * 10 : d === 100 ? R(2, 12) * 100 : R(1, 3) * 1000);
          const rows = [0, 1, 2, 3].map(i => `${a0 + i * d} − ${b} = ${i < 3 ? a0 + i * d - b : B}`);
          const ans = a0 + 3 * d - b;
          return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `빼는 수는 같고 앞의 수만 ${d}씩 커지므로 차도 ${d}씩 커져요. ${ans - d} + ${d} = ${j(ans, "이에요")}.`);
        }
        const b0 = d === 10 ? R(10, 40) * 10 : d === 100 ? R(1, 20) * 100 : R(1, 3) * 1000;
        const diff = d === 10 ? R(10, 40) * 10 : d === 100 ? R(1, 25) * 100 : R(1, 3) * 1000;
        const a0 = b0 + diff;
        const rows = [0, 1, 2, 3].map(i => `${a0 + i * d} − ${b0 + i * d} = ${i < 3 ? diff : B}`);
        return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, diff, `앞의 수와 빼는 수가 모두 ${d}씩 커지므로 차가 항상 같아요. 그래서 답은 ${j(diff, "이에요")}.`);
      }
      if (m === 2) {
        // 3) 곱셈 배열
        const b = pick([11, 12, 15, 25, 101]);
        let step, a0;
        if (b === 101) {
          step = pick([1, 10]);
          a0 = R(1, 6) * step;
        } else if (b === 25) {
          step = pick([4, 10]);
          a0 = R(1, 6) * step;
        } else {
          step = pick([10, 10, 20]);
          a0 = R(1, 5) * step;
        }
        const rows = [0, 1, 2, 3].map(i => `${a0 + i * step} × ${b} = ${i < 3 ? (a0 + i * step) * b : B}`);
        const ans = (a0 + 3 * step) * b, delta = step * b;
        return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `곱하는 수 ${j(b, "은는")} 같고 앞의 수가 ${step}씩 커지므로 곱은 ${delta}씩 커져요. ${ans - delta} + ${delta} = ${j(ans, "이에요")}.`);
      }
      if (m === 3) {
        // 4) 나눗셈 배열
        if (Math.random() < 0.5) {
          const div = pick([11, 12, 15, 20, 25, 30]);
          const qStep = pick([10, 10, 20]);
          const q0 = R(1, qStep === 20 ? 3 : 5) * qStep;
          const rows = [0, 1, 2, 3].map(i => {
            const q = q0 + i * qStep;
            return `${q * div} ÷ ${div} = ${i < 3 ? q : B}`;
          });
          const ans = q0 + 3 * qStep, dStep = div * qStep;
          return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, ans, `나누는 수 ${j(div, "은는")} 같고 나누어지는 수가 ${dStep}씩 커지므로 몫은 ${qStep}씩 커져요. ${ans - qStep} + ${qStep} = ${j(ans, "이에요")}.`);
        }
        const dbl = Math.random() < 0.5;
        const mults = dbl ? [1, 2, 4, 8] : [1, 2, 3, 4];
        const q = R(3, dbl ? 15 : 25), d0 = R(2, dbl ? 12 : 15), a0 = q * d0;
        const rows = mults.map((f, i) => `${a0 * f} ÷ ${d0 * f} = ${i < 3 ? q : B}`);
        const why = dbl
          ? `나누어지는 수와 나누는 수가 함께 2배씩 커지므로 몫은 항상 같아요. 그래서 답은 ${j(q, "이에요")}.`
          : `나누어지는 수와 나누는 수가 함께 2배, 3배, 4배가 되므로 몫은 항상 같아요. 그래서 답은 ${j(q, "이에요")}.`;
        return num(`계산식의 규칙을 찾아 □에 알맞은 수를 쓰세요.<div>${linesHTML(rows)}</div>`, q, why);
      }
      // 5) 크기가 같은 식 (등호)
      const k = R(0, 2);
      if (k === 0) {
        const delta = pick([2, 3, 4, 5, 10, 20, 30, 50, 100]);
        let a, b;
        if (delta <= 5) { a = R(15, 80); b = R(delta + 3, 60); }
        else if (delta <= 30) { a = R(40, 200); b = R(delta + 10, 150); }
        else { a = R(3, 15) * 50; b = R(delta / 50 + 2, 12) * 50; }
        const up = Math.random() < 0.5;
        const c = up ? a + delta : a - delta;
        const ans = up ? b - delta : b + delta;
        const why = up
          ? `앞의 수가 ${a}에서 ${j(c, "으로")} ${delta}만큼 커졌으므로 뒤의 수는 ${delta}만큼 작아져야 양쪽이 같아요. ${b} − ${delta} = ${j(ans, "이에요")}.`
          : `앞의 수가 ${a}에서 ${j(c, "으로")} ${delta}만큼 작아졌으므로 뒤의 수는 ${delta}만큼 커져야 양쪽이 같아요. ${b} + ${delta} = ${j(ans, "이에요")}.`;
        return num(`양쪽 식의 크기가 같도록 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:nowrap;font-size:clamp(20px,6.6vw,34px)">${a} + ${b} = ${c} + ${B}</div>`, ans, why);
      }
      if (k === 1) {
        const delta = pick([2, 3, 5, 10, 20, 50, 100]);
        let a, b;
        if (delta <= 5) { b = R(delta + 4, 40); a = b + R(10, 60); }
        else if (delta <= 20) { b = R(delta + 10, 90); a = b + R(20, 120); }
        else { b = R(delta / 50 + 2, 10) * 50; a = b + R(2, 12) * 50; }
        const up = Math.random() < 0.5;
        const c = up ? a + delta : a - delta;
        const ans = up ? b + delta : b - delta;
        const why = up
          ? `앞의 수가 ${delta}만큼 커졌으므로 빼는 수도 ${delta}만큼 커져야 차가 같아요. ${b} + ${delta} = ${j(ans, "이에요")}.`
          : `앞의 수가 ${delta}만큼 작아졌으므로 빼는 수도 ${delta}만큼 작아져야 차가 같아요. ${b} − ${delta} = ${j(ans, "이에요")}.`;
        return num(`양쪽 식의 크기가 같도록 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:nowrap;font-size:clamp(20px,6.6vw,34px)">${a} − ${b} = ${c} − ${B}</div>`, ans, why);
      }
      const f = pick([2, 3, 4]);
      const up = Math.random() < 0.5;
      let a, b, c, ans;
      if (up) { a = R(3, 25); ans = R(2, 12); b = ans * f; c = a * f; }
      else { c = R(3, 25); a = c * f; b = R(2, 12); ans = b * f; }
      const why = up
        ? `앞의 수가 ${f}배가 되었으므로 뒤의 수는 ${j(f, "으로")} 나누어야 곱이 같아요. ${b} ÷ ${f} = ${j(ans, "이에요")}.`
        : `앞의 수가 ${j(f, "으로")} 나누어졌으므로 뒤의 수는 ${f}배가 되어야 곱이 같아요. ${b} × ${f} = ${j(ans, "이에요")}.`;
      return num(`양쪽 식의 크기가 같도록 □에 알맞은 수를 쓰세요.<div class="eq" style="white-space:nowrap;font-size:clamp(20px,6.6vw,34px)">${a} × ${b} = ${c} × ${B}</div>`, ans, why);
    },
    "g4-bar"() {
      const themes = [
        {
          title: "좋아하는 운동별 학생 수", unit: "명",
          items: () => shuffle(["축구", "피구", "수영", "농구", "달리기", "줄넘기"]).slice(0, 4),
          stepQ: "세로 눈금 한 칸은 몇 명을 나타낼까요?",
          readQ: x => `${j(x, "을를")} 좋아하는 학생은 몇 명일까요?`,
          diffQ: (a, b) => `${j(a, "을를")} 좋아하는 학생은 ${b}보다 몇 명 더 많을까요?`,
          extQ: w => `좋아하는 학생이 가장 ${w ? "많은" : "적은"} 운동은 무엇일까요?`,
          sumQ: "조사한 학생은 모두 몇 명일까요?"
        },
        {
          title: "좋아하는 과일별 학생 수", unit: "명",
          items: () => shuffle(["사과", "딸기", "수박", "포도", "복숭아", "바나나"]).slice(0, 4),
          stepQ: "세로 눈금 한 칸은 몇 명을 나타낼까요?",
          readQ: x => `${j(x, "을를")} 좋아하는 학생은 몇 명일까요?`,
          diffQ: (a, b) => `${j(a, "을를")} 좋아하는 학생은 ${b}보다 몇 명 더 많을까요?`,
          extQ: w => `좋아하는 학생이 가장 ${w ? "많은" : "적은"} 과일은 무엇일까요?`,
          sumQ: "조사한 학생은 모두 몇 명일까요?"
        },
        {
          title: "반별 모은 빈 병 수", unit: "개",
          items: () => ["1반", "2반", "3반", "4반"],
          stepQ: "세로 눈금 한 칸은 몇 개를 나타낼까요?",
          readQ: x => `${j(x, "이가")} 모은 빈 병은 몇 개일까요?`,
          diffQ: (a, b) => `${j(a, "은는")} ${b}보다 빈 병을 몇 개 더 많이 모았을까요?`,
          extQ: w => `빈 병을 가장 ${w ? "많이" : "적게"} 모은 반은 어느 반일까요?`,
          sumQ: "네 반이 모은 빈 병은 모두 몇 개일까요?"
        },
        {
          title: "요일별 읽은 책 쪽수", unit: "쪽",
          items: () => ["월요일", "화요일", "수요일", "목요일"],
          stepQ: "세로 눈금 한 칸은 몇 쪽을 나타낼까요?",
          readQ: x => `${x}에 읽은 책은 몇 쪽일까요?`,
          diffQ: (a, b) => `${a}에는 ${b}보다 책을 몇 쪽 더 많이 읽었을까요?`,
          extQ: w => `책을 가장 ${w ? "많이" : "적게"} 읽은 요일은 언제일까요?`,
          sumQ: "네 요일 동안 읽은 책은 모두 몇 쪽일까요?"
        },
        {
          title: "마을별 심은 나무 수", unit: "그루",
          items: () => ["가 마을", "나 마을", "다 마을", "라 마을"],
          stepQ: "세로 눈금 한 칸은 몇 그루를 나타낼까요?",
          readQ: x => `${x}에 심은 나무는 몇 그루일까요?`,
          diffQ: (a, b) => `${j(a, "은는")} ${b}보다 나무를 몇 그루 더 많이 심었을까요?`,
          extQ: w => `나무를 가장 ${w ? "많이" : "적게"} 심은 마을은 어디일까요?`,
          sumQ: "네 마을에 심은 나무는 모두 몇 그루일까요?"
        }
      ];
      const th = pick(themes);
      const items = th.items();
      const step = pick([1, 2, 5, 10]);
      const maxTick = 10;
      let ticks;
      do {
        ticks = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4);
      } while (Math.max(...ticks) < 6);
      const vals = ticks.map(t => t * step);

      const vw = 300, vh = 218, plotX = 46, plotY = 44, plotW = 244, tickH = 14, plotH = maxTick * tickH;
      const colW = plotW / 4, barW = 30;
      let gridSVG = `<rect x="${plotX}" y="${plotY}" width="${plotW}" height="${plotH}" fill="#fff"/>`;
      for (let k = 1; k <= maxTick; k++) {
        const y = plotY + plotH - k * tickH;
        const major = k % 5 === 0;
        gridSVG += `<line x1="${plotX}" y1="${y}" x2="${plotX + plotW}" y2="${y}" stroke="${major ? "#9AA6B8" : "#D5DCE6"}" stroke-width="${major ? 1.4 : 1.1}"/>`;
      }
      let yLabels = `<text x="${plotX - 4}" y="${plotY - 12}" font-size="12" font-weight="800" fill="#556072" text-anchor="end">(${th.unit})</text>`;
      for (let k = 0; k <= maxTick; k += 5) {
        const y = plotY + plotH - k * tickH;
        yLabels += `<text x="${plotX - 7}" y="${y}" font-size="12" font-weight="800" fill="#1B2433" text-anchor="end" dominant-baseline="central">${k * step}</text>`;
      }
      let barsSVG = "", xLabels = "";
      items.forEach((name, i) => {
        const cx = plotX + i * colW + colW / 2;
        const bh = ticks[i] * tickH;
        const by = plotY + plotH - bh;
        barsSVG += `<rect x="${+(cx - barW / 2).toFixed(1)}" y="${by}" width="${barW}" height="${bh}" fill="#4285F4" stroke="#1A56C4" stroke-width="1.4"/>`;
        xLabels += `<text x="${+cx.toFixed(1)}" y="${plotY + plotH + 18}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${name}</text>`;
      });
      const axesSVG = `<line x1="${plotX}" y1="${plotY}" x2="${plotX}" y2="${plotY + plotH}" stroke="#1B2433" stroke-width="1.8"/>` +
        `<line x1="${plotX}" y1="${plotY + plotH}" x2="${plotX + plotW}" y2="${plotY + plotH}" stroke="#1B2433" stroke-width="1.8"/>`;
      const svgInner =
        `<text x="${vw / 2}" y="16" font-size="13.5" font-weight="800" fill="#556072" text-anchor="middle">&lt;${th.title}&gt;</text>` +
        gridSVG + barsSVG + axesSVG + yLabels + xLabels;
      const graphHTML = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:300px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${th.title} 막대그래프">${svgInner}</svg>`;

      const m = R(0, 4);
      if (m === 0) {
        return num(`${graphHTML}${th.stepQ}`, step,
          `눈금 5칸이 ${5 * step}${th.unit}이므로 한 칸은 ${5 * step} ÷ 5 = ${j(step + th.unit, "이에요")}.`);
      }
      if (m === 1) {
        const idx = R(0, 3), tk = ticks[idx], v = vals[idx];
        const why = step === 1
          ? `눈금 한 칸이 1${th.unit}이고, ${items[idx]} 막대가 ${tk}칸이므로 ${j(v + th.unit, "이에요")}.`
          : `눈금 한 칸이 ${step}${th.unit}이고, ${items[idx]} 막대가 ${tk}칸이므로 ${step} × ${tk} = ${j(v + th.unit, "이에요")}.`;
        return num(`${graphHTML}${th.readQ(items[idx])}`, v, why);
      }
      if (m === 2) {
        const pair = shuffle([0, 1, 2, 3]).slice(0, 2);
        const [hi, lo] = vals[pair[0]] > vals[pair[1]] ? pair : [pair[1], pair[0]];
        const diff = vals[hi] - vals[lo];
        return num(`${graphHTML}${th.diffQ(items[hi], items[lo])}`, diff,
          `${j(items[hi], "은는")} ${vals[hi]}${th.unit}, ${j(items[lo], "은는")} ${j(vals[lo] + th.unit, "이에요")}. ${vals[hi]} − ${vals[lo]} = ${j(diff, "이에요")}.`);
      }
      if (m === 3) {
        const wantMax = Math.random() < 0.5;
        const targetVal = wantMax ? Math.max(...vals) : Math.min(...vals);
        const ans = items[vals.indexOf(targetVal)];
        return {
          q: `${graphHTML}${th.extQ(wantMax)}`,
          type: "choice",
          ans,
          choices: shuffle([...items]),
          why: `${j(ans, "이가")} 막대가 가장 ${wantMax ? "길어" : "짧아"} ${j(targetVal + th.unit, "으로")} 가장 ${wantMax ? "많아요" : "적어요"}.`
        };
      }
      const sum = vals.reduce((a, b) => a + b, 0);
      return num(`${graphHTML}${th.sumQ}`, sum,
        `네 항목의 값을 모두 더해요. ${vals.join(" + ")} = ${j(sum + th.unit, "이에요")}.`);
    },
    "g4-line"() {
      const themes = [
        {
          title: "교실 온도 변화", unit: "°C", uSp: "", end: "예요", uro: "로",
          steps: [2, 5], grow: false,
          items: ["8시", "9시", "10시", "11시", "12시"],
          minT: s => s === 5 ? 2 : 4, maxT: s => s === 5 ? 6 : 10,
          stepQ: "세로 눈금 한 칸은 몇 °C를 나타낼까요?",
          readQ: x => `${x}의 교실 온도는 몇 °C일까요?`,
          diffQ: (a, b) => `${a}의 교실 온도는 ${b}보다 몇 °C 더 높을까요?`,
          maxIncQ: "교실 온도가 앞 시각보다 가장 많이 올라간 때는 언제일까요?",
          incVerb: "올라가"
        },
        {
          title: "강아지 무게 변화", unit: "kg", uSp: " ", end: "이에요", uro: "으로",
          steps: [1, 2], grow: true,
          items: ["3월", "4월", "5월", "6월", "7월"],
          stepQ: "세로 눈금 한 칸은 몇 kg을 나타낼까요?",
          readQ: x => `${x}의 강아지 무게는 몇 kg일까요?`,
          diffQ: (a, b) => `${a}의 강아지 무게는 ${b}보다 몇 kg 더 무거울까요?`,
          maxIncQ: "강아지 무게가 앞 달보다 가장 많이 늘어난 때는 언제일까요?",
          incVerb: "늘어나"
        },
        {
          title: "식물의 키 변화", unit: "cm", uSp: " ", end: "예요", uro: "로",
          steps: [1, 2, 5, 10], grow: true,
          items: ["3월", "4월", "5월", "6월", "7월"],
          stepQ: "세로 눈금 한 칸은 몇 cm를 나타낼까요?",
          readQ: x => `${x}의 식물 키는 몇 cm일까요?`,
          diffQ: (a, b) => `${a}의 식물 키는 ${b}보다 몇 cm 더 클까요?`,
          maxIncQ: "식물의 키가 앞 달보다 가장 많이 자란 때는 언제일까요?",
          incVerb: "자라"
        },
        {
          title: "요일별 줄넘기 횟수 변화", unit: "회", uSp: "", end: "예요", uro: "로",
          steps: [2, 5, 10], grow: false,
          items: ["월요일", "화요일", "수요일", "목요일", "금요일"],
          stepQ: "세로 눈금 한 칸은 몇 회를 나타낼까요?",
          readQ: x => `${x}의 줄넘기 횟수는 몇 회일까요?`,
          diffQ: (a, b) => `${a}에는 ${b}보다 줄넘기를 몇 회 더 많이 했을까요?`,
          maxIncQ: "줄넘기 횟수가 앞 요일보다 가장 많이 늘어난 때는 언제일까요?",
          incVerb: "늘어나"
        },
        {
          title: "시각별 도서관 학생 수", unit: "명", uSp: "", end: "이에요", uro: "으로",
          steps: [1, 2, 5, 10], grow: false,
          items: ["1시", "2시", "3시", "4시", "5시"],
          stepQ: "세로 눈금 한 칸은 몇 명을 나타낼까요?",
          readQ: x => `${x}에 도서관에 있던 학생은 몇 명일까요?`,
          diffQ: (a, b) => `${a}에는 ${b}보다 도서관 학생이 몇 명 더 많았을까요?`,
          maxIncQ: "도서관 학생 수가 앞 시각보다 가장 많이 늘어난 때는 언제일까요?",
          incVerb: "늘어나"
        }
      ];
      const step = pick([1, 2, 5, 10]);
      const th = pick(themes.filter(t => t.steps.includes(step)));
      const items = th.items;
      const maxTick = 10;
      const loT = th.minT ? th.minT(step) : 1;
      const hiT = th.maxT ? th.maxT(step) : maxTick;
      const u = th.uSp + th.unit;

      let ticks, deltas, maxD;
      if (th.grow) {
        const win = R(0, 3);
        let inc, totalInc;
        do {
          const big = R(2, 4);
          inc = [0, 1, 2, 3].map(i => (i === win ? big : R(0, big - 1)));
          totalInc = inc.reduce((a, b) => a + b, 0);
        } while (totalInc < 3 || loT + totalInc > hiT);
        const start = R(Math.max(loT, 6 - totalInc), hiT - totalInc);
        ticks = [start];
        for (let i = 0; i < 4; i++) ticks.push(ticks[i] + inc[i]);
        deltas = inc;
        maxD = Math.max(...deltas);
      } else {
        do {
          ticks = Array.from({ length: 5 }, () => R(loT, hiT));
          deltas = [0, 1, 2, 3].map(i => ticks[i + 1] - ticks[i]);
          maxD = Math.max(...deltas);
        } while (
          Math.max(...ticks) < 6 ||
          maxD < 1 ||
          deltas.filter(d => d === maxD).length !== 1 ||
          !deltas.some(d => d < 0)
        );
      }
      const vals = ticks.map(t => t * step);

      const vw = 300, vh = 218, plotX = 46, plotY = 44, plotW = 244, tickH = 14, plotH = maxTick * tickH;
      const colW = plotW / 5;
      let gridSVG = `<rect x="${plotX}" y="${plotY}" width="${plotW}" height="${plotH}" fill="#fff"/>`;
      for (let k = 1; k <= maxTick; k++) {
        const y = plotY + plotH - k * tickH;
        const major = k % 5 === 0;
        gridSVG += `<line x1="${plotX}" y1="${y}" x2="${plotX + plotW}" y2="${y}" stroke="${major ? "#9AA6B8" : "#D5DCE6"}" stroke-width="${major ? 1.4 : 1.1}"/>`;
      }
      const pts = ticks.map((tk, i) => ({
        x: +(plotX + i * colW + colW / 2).toFixed(1),
        y: plotY + plotH - tk * tickH
      }));
      pts.forEach(p => {
        gridSVG += `<line x1="${p.x}" y1="${plotY}" x2="${p.x}" y2="${plotY + plotH}" stroke="#E2E8F0" stroke-width="1.1"/>`;
      });
      let yLabels = `<text x="${plotX - 4}" y="${plotY - 12}" font-size="12" font-weight="800" fill="#556072" text-anchor="end">(${th.unit})</text>`;
      for (let k = 0; k <= maxTick; k += 5) {
        const y = plotY + plotH - k * tickH;
        yLabels += `<text x="${plotX - 7}" y="${y}" font-size="12" font-weight="800" fill="#1B2433" text-anchor="end" dominant-baseline="central">${k * step}</text>`;
      }
      const axesSVG = `<line x1="${plotX}" y1="${plotY}" x2="${plotX}" y2="${plotY + plotH}" stroke="#1B2433" stroke-width="1.8"/>` +
        `<line x1="${plotX}" y1="${plotY + plotH}" x2="${plotX + plotW}" y2="${plotY + plotH}" stroke="#1B2433" stroke-width="1.8"/>`;
      const lineSVG = `<polyline points="${pts.map(p => `${p.x},${p.y}`).join(" ")}" fill="none" stroke="#4285F4" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
      let dotsSVG = "", xLabels = "";
      pts.forEach((p, i) => {
        dotsSVG += `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#4285F4" stroke="#1A56C4" stroke-width="1.5"/>`;
        xLabels += `<text x="${p.x}" y="${plotY + plotH + 18}" font-size="12" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${items[i]}</text>`;
      });
      const svgInner =
        `<text x="${vw / 2}" y="16" font-size="13.5" font-weight="800" fill="#556072" text-anchor="middle">&lt;${th.title}&gt;</text>` +
        gridSVG + axesSVG + lineSVG + dotsSVG + yLabels + xLabels;
      const graphHTML = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:300px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${th.title} 꺾은선그래프">${svgInner}</svg>`;

      const m = R(0, 3);
      if (m === 0) {
        return num(`${graphHTML}${th.stepQ}`, step,
          `눈금 5칸이 ${5 * step}${u}이므로 한 칸은 ${5 * step} ÷ 5 = ${step}${u}${th.end}.`);
      }
      if (m === 1) {
        const idx = R(0, 4), tk = ticks[idx], v = vals[idx];
        const why = step === 1
          ? `눈금 한 칸이 1${u}이고, ${items[idx]} 점이 ${tk}칸에 있으므로 ${v}${u}${th.end}.`
          : `눈금 한 칸이 ${step}${u}이고, ${items[idx]} 점이 ${tk}칸에 있으므로 ${step} × ${tk} = ${v}${u}${th.end}.`;
        return num(`${graphHTML}${th.readQ(items[idx])}`, v, why);
      }
      if (m === 2) {
        let pair;
        do {
          pair = shuffle([0, 1, 2, 3, 4]).slice(0, 2);
        } while (vals[pair[0]] === vals[pair[1]]);
        const [hi, lo] = vals[pair[0]] > vals[pair[1]] ? pair : [pair[1], pair[0]];
        const diff = vals[hi] - vals[lo];
        return num(`${graphHTML}${th.diffQ(items[hi], items[lo])}`, diff,
          `${j(items[hi], "은는")} ${vals[hi]}${u}, ${j(items[lo], "은는")} ${vals[lo]}${u}${th.end}. ${vals[hi]} − ${vals[lo]} = ${j(diff, "이에요")}.`);
      }
      const intervals = [0, 1, 2, 3].map(i => `${items[i]}~${items[i + 1]}`);
      const win = deltas.indexOf(maxD);
      const ans = intervals[win];
      const incVal = vals[win + 1] - vals[win];
      return {
        q: `${graphHTML}${th.maxIncQ}`,
        type: "choice",
        ans,
        choices: intervals,
        why: `${ans}에 ${vals[win]}${u}에서 ${vals[win + 1]}${u}${th.uro} ${incVal}${u} ${th.incVerb} 선이 가장 가파르게 올라갔어요.`
      };
    },

    /* ---------- 5학년 ---------- */
    "g5-mix"() {
      const m = R(0, 3), c = R(2, 9);
      if (m === 0) { const a = R(5, 40), b = R(2, 9); return num(eq(`${a} + ${b} × ${c} = ${B}`), a + b * c, `곱셈 먼저: ${b} × ${c} = ${b * c}, 그다음 ${a} + ${b * c} = ${a + b * c}`); }
      if (m === 1) { const a = R(2, 20), b = R(2, 20); return num(eq(`(${a} + ${b}) × ${c} = ${B}`), (a + b) * c, `괄호 먼저: ${a} + ${b} = ${a + b}, 그다음 ${a + b} × ${c} = ${(a + b) * c}`); }
      if (m === 2) { const k = R(2, 9), a = R(k + 1, 60); return num(eq(`${a} − ${c * k} ÷ ${c} = ${B}`), a - k, `나눗셈 먼저: ${c * k} ÷ ${c} = ${k}, 그다음 ${a} − ${k} = ${a - k}`); }
      const k = R(2, 9), a = R(1, 30), b = a + c * k; return num(eq(`(${b} − ${a}) ÷ ${c} = ${B}`), k, `괄호 먼저: ${b} − ${a} = ${b - a}, 그다음 ${b - a} ÷ ${c} = ${k}`);
    },
    "g5-fact"() {
      const m = R(0, 2);
      if (m === 0) {
        const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48]), ds = []; for (let i = 1; i <= n; i++) if (n % i === 0) ds.push(i);
        return num(`${n}의 약수는 모두 몇 개일까요?`, ds.length, `${n}의 약수: ${ds.join(", ")} → ${ds.length}개`);
      }
      if (m === 1) { const k = R(3, 9), t = R(3, 9); return num(`${k}의 배수를 작은 수부터 쓸 때 ${t}번째 수는?`, k * t, `${k} × ${t} = ${k * t}`); }
      const n = pick([18, 24, 30, 36, 40, 42, 48]), ds = [], no = [];
      for (let i = 2; i < n; i++) (n % i === 0 ? ds : no).push(i);
      const right = pick(ds), wrong = shuffle(no.filter(x => x < 20)).slice(0, 3);
      return { q: `다음 중 ${n}의 약수인 것은?`, type: "choice", ans: String(right), choices: shuffle([right, ...wrong].map(String)), why: `${n} ÷ ${right} = ${n / right} 이라서 나누어떨어져요.` };
    },
    "g5-gcd"() {
      let x, y; do { x = R(1, 7); y = R(1, 7); } while (x === y || gcd(x, y) !== 1);
      const g = R(2, 8), a = g * x, b = g * y;
      if (Math.random() < 0.5) return num(`${j(a, "과와")} ${b}의 최대공약수는?`, g, `둘을 모두 나누어떨어지게 하는 가장 큰 수: ${a} = ${g} × ${x}, ${b} = ${g} × ${y} → ${g}`);
      return num(`${j(a, "과와")} ${b}의 최소공배수는?`, lcm(a, b), `${g} × ${x} × ${y} = ${lcm(a, b)}`);
    },
    "g5-red"() {
      if (Math.random() < 0.6) {
        let n, d; do { d = R(3, 12); n = R(1, d - 1); } while (gcd(n, d) !== 1);
        const k = R(2, 6);
        return frac(`${j(F(n * k, d * k), "을를")} 기약분수로 나타내요.`, n, d, `분모와 분자를 ${j(k, "으로")} 나누면 ${F(n, d)}`, true);
      }
      let d1, d2; do { d1 = R(2, 12); d2 = R(2, 12); } while (d1 === d2 || lcm(d1, d2) === d1 * d2 && Math.random() < 0.5);
      return num(`${j(F(1, d1), "과와")} ${j(F(1, d2), "을를")} 가장 작은 공통분모로 통분하면 공통분모는?`, lcm(d1, d2), `${j(d1, "과와")} ${d2}의 최소공배수는 ${lcm(d1, d2)}`);
    },
    "g5-fadd"() {
      let d1, d2; do { d1 = R(2, 10); d2 = R(2, 10); } while (d1 === d2);
      let n1 = R(1, d1 - 1), n2 = R(1, d2 - 1), L = lcm(d1, d2), a = n1 * L / d1, b = n2 * L / d2;
      if (Math.random() < 0.5) return frac(eq(`${F(n1, d1)} + ${F(n2, d2)} = ${B}`), a + b, L, `통분하면 ${F(a, L)} + ${F(b, L)} = ${F(a + b, L)} → ${nice(a + b, L)}`);
      if (a < b) { [n1, n2, d1, d2, a, b] = [n2, n1, d2, d1, b, a]; }
      if (a === b) return G["g5-fadd"]();
      return frac(eq(`${F(n1, d1)} − ${F(n2, d2)} = ${B}`), a - b, L, `통분하면 ${F(a, L)} − ${F(b, L)} = ${F(a - b, L)} → ${nice(a - b, L)}`);
    },
    "g5-fmul"() {
      const d = R(2, 9), n = R(1, d - 1);
      if (Math.random() < 0.5) { const k = R(2, 9); return frac(eq(`${F(n, d)} × ${k} = ${B}`), n * k, d, `분자에 ${j(k, "을를")} 곱해요: ${F(n * k, d)} → ${nice(n * k, d)}`); }
      const d2 = R(2, 9), n2 = R(1, d2 - 1);
      return frac(eq(`${F(n, d)} × ${F(n2, d2)} = ${B}`), n * n2, d * d2, `분자끼리, 분모끼리 곱해요: ${F(n * n2, d * d2)} → ${nice(n * n2, d * d2)}`);
    },
    "g5-dmul"() {
      const m = R(0, 2);
      if (m === 0) { const A = R(11, 99), k = R(2, 9); return { q: eq(`${dec(A / 10)} × ${k} = ${B}`), type: "dec", ans: A * k / 10, why: `${A} × ${k} = ${A * k}, 소수 한 자리라서 ${dec(A * k / 10)}` }; }
      if (m === 1) { const A = R(11, 49), B2 = R(2, 9); return { q: eq(`${dec(A / 10)} × ${dec(B2 / 10)} = ${B}`), type: "dec", ans: A * B2 / 100, why: `${A} × ${B2} = ${A * B2}, 소수점 아래 자리가 모두 2개라서 ${dec(A * B2 / 100)}` }; }
      const A = R(101, 499), k = R(2, 9); return { q: eq(`${dec(A / 100)} × ${k} = ${B}`), type: "dec", ans: A * k / 100, why: `${A} × ${k} = ${A * k}, 소수 두 자리라서 ${dec(A * k / 100)}` };
    },
    "g5-round"() {
      let n; do { n = R(1001, 9999); } while (n % 10 === 0);
      const [pn, p] = pick([["십", 10], ["백", 100], ["천", 1000]]), way = pick(["올림", "버림", "반올림"]);
      const ans = way === "올림" ? Math.ceil(n / p) * p : way === "버림" ? Math.floor(n / p) * p : Math.round(n / p) * p;
      const hint = way === "올림" ? `${pn}의 자리 아래 수를 올려요` : way === "버림" ? `${pn}의 자리 아래 수를 버려요` : `${pn}의 자리 바로 아래 숫자가 5 이상이면 올리고, 4 이하면 버려요`;
      return num(`${j(com(n), "을를")} ${way}하여 ${pn}의 자리까지 나타내면?`, ans, `${hint} → ${com(ans)}`);
    },
    "g5-corr"() {
      const themes = [
        { op: "mul", r1: "의자 수", r2: "다리 수", ks: [4], x0: 1 },
        { op: "mul", r1: "자전거 수", r2: "바퀴 수", ks: [2], x0: 1 },
        { op: "mul", r1: "세발자전거 수", r2: "바퀴 수", ks: [3], x0: 1 },
        { op: "mul", r1: "자동차 수", r2: "바퀴 수", ks: [4], x0: 1 },
        { op: "mul", r1: "상자 수", r2: "사탕 수", ks: [5, 6, 8], x0: 1 },
        { op: "mul", r1: "묶음 수", r2: "연필 수", ks: [3, 6, 7], x0: 1 },
        { op: "add", r1: "동생 나이", r2: "형 나이", ks: [2, 3, 4, 5, 6], x0: 5 },
        { op: "add", r1: "동생 나이", r2: "누나 나이", ks: [2, 3, 4, 5], x0: 6 },
        { op: "add", r1: "동생 나이", r2: "언니 나이", ks: [2, 3, 4, 5], x0: 5 },
        { op: "add", r1: "물 무게", r2: "전체 무게", ks: [2, 3, 5, 8], x0: 3, unit: "kg" },
        { op: "sub", r1: "형 나이", r2: "동생 나이", ks: [2, 3, 4, 5], x0: 8 },
        { op: "sub", r1: "누나 나이", r2: "동생 나이", ks: [2, 3, 4, 5], x0: 9 },
        { op: "sub", r1: "전체 사탕", r2: "남은 사탕", ks: [3, 4, 5, 6], x0: 10 },
        { op: "sub", r1: "만든 쿠키", r2: "남은 쿠키", ks: [2, 4, 5, 7], x0: 10 }
      ];
      const opPick = pick(["mul", "add", "sub"]);
      const th = pick(themes.filter(t => t.op === opPick));
      const k = pick(th.ks);
      const cnt = pick([4, 5]);
      const start = th.op === "mul" ? R(1, 3) : Math.max(th.op === "sub" ? k + 2 : 1, R(th.x0, th.x0 + 4));
      const xs = Array.from({ length: cnt }, (_, i) => start + i);
      const calc = x => (th.op === "mul" ? x * k : th.op === "add" ? x + k : x - k);
      const ys = xs.map(calc);
      const u = th.unit ? ` ${th.unit}` : "";
      const uHasBatchim = th.unit === "kg" || th.unit === "g";
      const kObj = th.unit ? `${k} ${th.unit}${uHasBatchim ? "을" : "를"}` : j(k, "을를");
      const ansEnd = v => (th.unit ? `${v} ${th.unit}${uHasBatchim ? "이에요" : "예요"}` : j(v, "이에요"));

      const makeTable = (blankIdx, showSym) => {
        const tStyle = 'margin:8px auto 10px;border-collapse:collapse;font-size:clamp(13px,3.5vw,16px);font-weight:800;width:min(100%,340px);table-layout:fixed;font-variant-numeric:tabular-nums';
        const cell = 'padding:6px 2px;border:1.5px solid #CDD5E1;text-align:center;word-break:keep-all';
        const h1 = showSym
          ? (th.unit ? `${th.r1}(△, ${th.unit})` : `${th.r1}(△)`)
          : (th.unit ? `${th.r1}(${th.unit})` : th.r1);
        const h2 = showSym
          ? (th.unit ? `${th.r2}(□, ${th.unit})` : `${th.r2}(□)`)
          : (th.unit ? `${th.r2}(${th.unit})` : th.r2);
        const colW = `<colgroup><col style="width:36%">${xs.map(() => `<col style="width:${(64 / cnt).toFixed(2)}%">`).join("")}</colgroup>`;
        const r1 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">${h1}</th>` +
          xs.map(x => `<td style="${cell};background:#F8FAFD">${x}</td>`).join("") + `</tr>`;
        const r2 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">${h2}</th>` +
          ys.map((y, i) => i === blankIdx
            ? `<td style="${cell};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${cell};background:#fff">${y}</td>`
          ).join("") + `</tr>`;
        return `<table style="${tStyle}" aria-label="${th.r1}와 ${th.r2} 대응 관계 표">${colW}${r1}${r2}</table>`;
      };

      const m = R(0, 2);
      if (m === 0) {
        // 1) 표의 빈칸 하나(□) 구하기
        const bi = R(1, cnt - 1);
        const x = xs[bi], ans = ys[bi];
        const tbl = makeTable(bi, false);
        const why = th.op === "mul"
          ? `${j(th.r2, "은는")} ${th.r1}의 ${k}배예요. ${x} × ${k} = ${ansEnd(ans)}.`
          : th.op === "add"
            ? `${j(th.r2, "은는")} ${th.r1}보다 항상 ${k}${u}만큼 커요. ${x} + ${k} = ${ansEnd(ans)}.`
            : `${j(th.r2, "은는")} ${th.r1}보다 항상 ${k}${u}만큼 작아요. ${x} − ${k} = ${ansEnd(ans)}.`;
        return num(`${tbl}표의 대응 관계를 보고 □에 알맞은 수를 구하세요.`, ans, why);
      }
      if (m === 1) {
        // 2) 표에 없는 큰 수 구하기
        const bigX = th.op === "mul"
          ? pick([8, 9, 10, 12, 15, 20].filter(v => !xs.includes(v)))
          : xs[cnt - 1] + R(6, 15);
        const ans = calc(bigX);
        const tbl = makeTable(-1, false);
        const valWord = th.unit ? "값이에요" : "수예요";
        const why = th.op === "mul"
          ? `${j(th.r2, "은는")} ${th.r1}에 ${j(k, "을를")} 곱한 ${valWord}. ${bigX} × ${k} = ${ansEnd(ans)}.`
          : th.op === "add"
            ? `${j(th.r2, "은는")} ${th.r1}에 ${kObj} 더한 ${valWord}. ${bigX} + ${k} = ${ansEnd(ans)}.`
            : `${j(th.r2, "은는")} ${th.r1}에서 ${kObj} 뺀 ${valWord}. ${bigX} − ${k} = ${ansEnd(ans)}.`;
        const ask = th.unit
          ? `${tbl}표의 대응 관계에서 ${j(th.r1, "이가")} ${bigX} ${th.unit}일 때, ${j(th.r2, "은는")} 몇 ${th.unit}일까요?`
          : `${tbl}표의 대응 관계에서 ${j(th.r1, "이가")} ${bigX}일 때, ${j(th.r2, "은는")} 얼마일까요?`;
        return num(ask, ans, why);
      }
      // 3) 대응 관계를 식으로 나타낸 것 보기 4개에서 고르기
      const tbl = makeTable(-1, true);
      let ans, wrong, ruleText;
      const valNoun = th.unit ? "값" : "수";
      if (th.op === "mul") {
        ans = `□ = △ × ${k}`;
        wrong = [`□ = △ + ${k}`, `□ = △ ÷ ${k}`, `△ = □ × ${k}`];
        ruleText = `${th.r2}(□)는 ${th.r1}(△)에 항상 ${j(k, "을를")} 곱한 ${valNoun}`;
      } else if (th.op === "add") {
        ans = `□ = △ + ${k}`;
        wrong = [`□ = △ − ${k}`, `□ = △ × ${k}`, `△ = □ + ${k}`];
        ruleText = `${th.r2}(□)는 ${th.r1}(△)에 항상 ${kObj} 더한 ${valNoun}`;
      } else {
        ans = `□ = △ − ${k}`;
        wrong = [`□ = △ + ${k}`, `□ = △ ÷ ${k}`, `△ = □ − ${k}`];
        ruleText = `${th.r2}(□)는 ${th.r1}(△)에서 항상 ${kObj} 뺀 ${valNoun}`;
      }
      return {
        q: `${tbl}두 양 사이의 대응 관계를 식으로 알맞게 나타낸 것은 어느 것일까요?`,
        type: "choice",
        ans,
        choices: shuffle([ans, ...wrong]),
        why: `${ruleText}이므로 ${j(ans, "이가")} 맞아요.`
      };
    },
    "g5-area"() {
      const wrap = (vw, vh, aria, inner) =>
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${aria}">${inner}</svg>`;
      const rightMark = (x, y, dx, dy) =>
        `<path d="M ${x + dx} ${y} L ${x + dx} ${y + dy} L ${x} ${y + dy}" fill="none" stroke="#4A566B" stroke-width="1.6"/>`;
      const rectSVG = (w, h, aria) => {
        const vw = 248, vh = 148;
        const sc = Math.min(136 / w, 88 / h);
        const pw = +(w * sc).toFixed(1), ph = +(h * sc).toFixed(1);
        const x0 = +((vw - 34 - pw) / 2).toFixed(1), y0 = +((vh - 28 - ph) / 2 + 4).toFixed(1);
        const inner =
          `<rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4"/>` +
          rightMark(x0, y0 + ph, 9, -9) +
          `<text x="${+(x0 + pw / 2).toFixed(1)}" y="${+(y0 + ph + 18).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${w} cm</text>` +
          `<text x="${+(x0 + pw + 8).toFixed(1)}" y="${+(y0 + ph / 2).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" dominant-baseline="central">${h} cm</text>`;
        return wrap(vw, vh, aria, inner);
      };

      const m = R(0, 6);
      if (m === 0) {
        // 1) 직사각형 넓이
        const w = R(5, 14);
        let h; do { h = R(3, 10); } while (h === w);
        const svg = rectSVG(w, h, "직사각형 그림");
        return num(`${svg}직사각형의 넓이는 몇 cm²일까요?`, w * h,
          `직사각형의 넓이는 가로 × 세로예요. ${w} × ${h} = ${w * h} cm²예요.`);
      }
      if (m === 1) {
        // 2) 정사각형 넓이
        const s = R(3, 12);
        const svg = rectSVG(s, s, "정사각형 그림");
        return num(`${svg}정사각형의 넓이는 몇 cm²일까요?`, s * s,
          `정사각형의 넓이는 한 변 × 한 변이에요. ${s} × ${s} = ${s * s} cm²예요.`);
      }
      if (m === 2) {
        // 3) 평행사변형 넓이 (높이 점선 + 직각 표시, 빗변 길이 안 적음)
        const b = R(6, 14);
        const h = R(3, Math.min(9, b));
        const vw = 250, vh = 148;
        const slantRatio = 0.3;
        const sc = Math.min(176 / (b + h * slantRatio), 86 / h);
        const pw = +(b * sc).toFixed(1), ph = +(h * sc).toFixed(1);
        const sl = +Math.min(pw * 0.36, h * slantRatio * sc).toFixed(1);
        const xBL = +((vw - (pw + sl)) / 2).toFixed(1);
        const xTL = +(xBL + sl).toFixed(1);
        const yBot = +((vh + ph) / 2 - 8).toFixed(1), yTop = +(yBot - ph).toFixed(1);
        const pts = `${xTL},${yTop} ${+(xTL + pw).toFixed(1)},${yTop} ${+(xBL + pw).toFixed(1)},${yBot} ${xBL},${yBot}`;
        const ly = +(yTop + ph * 0.44).toFixed(1);
        const inner =
          `<polygon points="${pts}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<line x1="${xTL}" y1="${yTop}" x2="${xTL}" y2="${yBot}" stroke="#4A566B" stroke-width="1.9" stroke-dasharray="4 3"/>` +
          rightMark(xTL, yBot, 8, -8) +
          `<text x="${+(xTL + 7).toFixed(1)}" y="${ly}" font-size="13" font-weight="800" fill="#1B2433" dominant-baseline="central">${h} cm</text>` +
          `<text x="${+(xBL + pw / 2).toFixed(1)}" y="${+(yBot + 18).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${b} cm</text>`;
        const svg = wrap(vw, vh, "평행사변형 그림", inner);
        return num(`${svg}평행사변형의 넓이는 몇 cm²일까요?`, b * h,
          `평행사변형의 넓이는 밑변 × 높이예요. ${b} × ${h} = ${b * h} cm²예요.`);
      }
      if (m === 3) {
        // 4) 삼각형 넓이 (자연수, 높이 점선 + 직각 표시, 빗변 길이 안 적음)
        let b, h;
        do {
          b = R(6, 14);
          h = R(4, Math.min(10, b));
        } while ((b * h) % 2 !== 0);
        const vw = 250, vh = 148;
        const sc = Math.min(168 / b, 90 / h);
        const pw = +(b * sc).toFixed(1), ph = +(h * sc).toFixed(1);
        const xL = +((vw - pw) / 2).toFixed(1), xR = +(xL + pw).toFixed(1);
        const yBot = +((vh + ph) / 2 - 8).toFixed(1), yTop = +(yBot - ph).toFixed(1);
        const xApex = +(xL + pw * pick([0.42, 0.46, 0.54, 0.58])).toFixed(1);
        const ly = +(yBot - Math.max(22, ph * 0.28)).toFixed(1);
        const bw = h >= 10 ? 38 : 32;
        const pts = `${xApex},${yTop} ${xR},${yBot} ${xL},${yBot}`;
        const inner =
          `<polygon points="${pts}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<line x1="${xApex}" y1="${yTop}" x2="${xApex}" y2="${yBot}" stroke="#4A566B" stroke-width="1.9" stroke-dasharray="4 3"/>` +
          rightMark(xApex, yBot, xApex < (xL + xR) / 2 ? 8 : -8, -8) +
          `<rect x="${+(xApex - bw / 2).toFixed(1)}" y="${+(ly - 9).toFixed(1)}" width="${bw}" height="18" rx="4" fill="#EEF4FF"/>` +
          `<text x="${xApex}" y="${ly}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${h} cm</text>` +
          `<text x="${+((xL + xR) / 2).toFixed(1)}" y="${+(yBot + 18).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${b} cm</text>`;
        const svg = wrap(vw, vh, "삼각형 그림", inner);
        const ans = (b * h) / 2;
        return num(`${svg}삼각형의 넓이는 몇 cm²일까요?`, ans,
          `삼각형의 넓이는 밑변 × 높이 ÷ 2예요. ${b} × ${h} ÷ 2 = ${ans} cm²예요.`);
      }
      if (m === 4) {
        // 5) 사다리꼴 넓이 (자연수, 높이 점선 + 직각 표시, 빗변 길이 안 적음)
        let t, b, h;
        do {
          t = R(3, 8);
          b = R(Math.max(t + 2, 7), 14);
          h = R(4, Math.min(9, b - 1));
        } while (((t + b) * h) % 2 !== 0);
        const vw = 250, vh = 156;
        const sc = Math.min(168 / b, 84 / h);
        const pb = +(b * sc).toFixed(1), pt = +(t * sc).toFixed(1), ph = +(h * sc).toFixed(1);
        const xBL = +((vw - pb) / 2).toFixed(1), xBR = +(xBL + pb).toFixed(1);
        const xTL = +(xBL + (pb - pt) * 0.42).toFixed(1), xTR = +(xTL + pt).toFixed(1);
        const yBot = +((vh + ph) / 2 - 4).toFixed(1), yTop = +(yBot - ph).toFixed(1);
        const ly = +(yTop + ph * 0.52).toFixed(1);
        const pts = `${xTL},${yTop} ${xTR},${yTop} ${xBR},${yBot} ${xBL},${yBot}`;
        const inner =
          `<polygon points="${pts}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<line x1="${xTL}" y1="${yTop}" x2="${xTL}" y2="${yBot}" stroke="#4A566B" stroke-width="1.9" stroke-dasharray="4 3"/>` +
          rightMark(xTL, yBot, 8, -8) +
          `<text x="${+((xTL + xTR) / 2).toFixed(1)}" y="${+(yTop - 8).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${t} cm</text>` +
          `<text x="${+(xTL + 7).toFixed(1)}" y="${ly}" font-size="13" font-weight="800" fill="#1B2433" dominant-baseline="central">${h} cm</text>` +
          `<text x="${+((xBL + xBR) / 2).toFixed(1)}" y="${+(yBot + 18).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${b} cm</text>`;
        const svg = wrap(vw, vh, "사다리꼴 그림", inner);
        const ans = ((t + b) * h) / 2;
        return num(`${svg}사다리꼴의 넓이는 몇 cm²일까요?`, ans,
          `사다리꼴의 넓이는 (윗변 + 아랫변) × 높이 ÷ 2예요. (${t} + ${b}) × ${h} ÷ 2 = ${ans} cm²예요.`);
      }
      if (m === 5) {
        // 6) 마름모 넓이 (두 대각선 점선 + 직각 표시 + 바깥 치수선으로 전체 대각선 길이 표시)
        let d1, d2;
        do {
          d1 = R(6, 14);
          d2 = R(4, 12);
        } while (d1 === d2 || (d1 * d2) % 2 !== 0 || d1 / d2 > 1.8 || d2 / d1 > 1.5);
        const vw = 256, vh = 160;
        const sc = Math.min(144 / d1, 96 / d2);
        const pw = +(d1 * sc).toFixed(1), ph = +(d2 * sc).toFixed(1);
        const cx = +((vw - 44) / 2).toFixed(1), cy = +((vh - 30) / 2 + 2).toFixed(1);
        const xL = +(cx - pw / 2).toFixed(1), xR = +(cx + pw / 2).toFixed(1);
        const yT = +(cy - ph / 2).toFixed(1), yB = +(cy + ph / 2).toFixed(1);
        const dimY = +(yB + 12).toFixed(1), dimX = +(xR + 12).toFixed(1);
        const pts = `${cx},${yT} ${xR},${cy} ${cx},${yB} ${xL},${cy}`;
        const inner =
          `<polygon points="${pts}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<line x1="${xL}" y1="${cy}" x2="${xR}" y2="${cy}" stroke="#4A566B" stroke-width="1.8" stroke-dasharray="4 3"/>` +
          `<line x1="${cx}" y1="${yT}" x2="${cx}" y2="${yB}" stroke="#4A566B" stroke-width="1.8" stroke-dasharray="4 3"/>` +
          rightMark(cx, cy, 8, -8) +
          `<line x1="${xL}" y1="${dimY}" x2="${xR}" y2="${dimY}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<line x1="${xL}" y1="${dimY - 4}" x2="${xL}" y2="${dimY + 4}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<line x1="${xR}" y1="${dimY - 4}" x2="${xR}" y2="${dimY + 4}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<text x="${cx}" y="${+(dimY + 15).toFixed(1)}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="middle">${d1} cm</text>` +
          `<line x1="${dimX}" y1="${yT}" x2="${dimX}" y2="${yB}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<line x1="${dimX - 4}" y1="${yT}" x2="${dimX + 4}" y2="${yT}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<line x1="${dimX - 4}" y1="${yB}" x2="${dimX + 4}" y2="${yB}" stroke="#4A566B" stroke-width="1.5"/>` +
          `<text x="${+(dimX + 7).toFixed(1)}" y="${cy}" font-size="13" font-weight="800" fill="#1B2433" dominant-baseline="central">${d2} cm</text>`;
        const svg = wrap(vw, vh, "마름모 그림", inner);
        const ans = (d1 * d2) / 2;
        return num(`${svg}마름모의 넓이는 몇 cm²일까요?`, ans,
          `마름모의 넓이는 한 대각선 × 다른 대각선 ÷ 2예요. ${d1} × ${d2} ÷ 2 = ${ans} cm²예요.`);
      }
      // 7) 직사각형 또는 정다각형 둘레
      if (Math.random() < 0.5) {
        const w = R(5, 15);
        let h; do { h = R(3, 10); } while (h === w);
        const svg = rectSVG(w, h, "직사각형 그림");
        const ans = (w + h) * 2;
        return num(`${svg}직사각형의 둘레는 몇 cm일까요?`, ans,
          `직사각형의 둘레는 (가로 + 세로) × 2예요. (${w} + ${h}) × 2 = ${ans} cm예요.`);
      }
      const regs = [
        { n: 3, name: "정삼각형" },
        { n: 4, name: "정사각형" },
        { n: 5, name: "정오각형" },
        { n: 6, name: "정육각형" }
      ];
      const it = pick(regs);
      const s = R(3, 14);
      const vw = 220, vh = 148, cx = 110, cy = 64, rad = 48;
      const startAng = it.n % 2 === 0 ? -Math.PI / 2 + Math.PI / it.n : -Math.PI / 2;
      const pts = Array.from({ length: it.n }, (_, i) => {
        const ang = startAng + (2 * Math.PI * i) / it.n;
        return [+(cx + rad * Math.cos(ang)).toFixed(1), +(cy + rad * Math.sin(ang)).toFixed(1)];
      });
      const maxY = Math.max(...pts.map(p => p[1]));
      const inner =
        `<polygon points="${pts.map(p => `${p[0]},${p[1]}`).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<text x="${cx}" y="${+(maxY + 20).toFixed(1)}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${s} cm</text>`;
      const svg = wrap(vw, vh, `${it.name} 그림`, inner);
      const ans = s * it.n;
      return num(`${svg}${it.name}의 둘레는 몇 cm일까요?`, ans,
        `${it.name}의 둘레는 한 변 × ${j(it.n, "이에요")}. ${s} × ${it.n} = ${ans} cm예요.`);
    },
    "g5-cong"() {
      const wrap = (vw, vh, aria, inner) =>
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${aria}">${inner}</svg>`;
      const centroid = pts => [
        pts.reduce((s, p) => s + p[0], 0) / pts.length,
        pts.reduce((s, p) => s + p[1], 0) / pts.length
      ];
      const fitPoly = (raw, cx, cy, maxW, maxH) => {
        const xs = raw.map(p => p[0]), ys = raw.map(p => p[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        const sc = Math.min(maxW / (maxX - minX || 1), maxH / (maxY - minY || 1));
        const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
        return raw.map(([x, y]) => [+(cx + (x - mx) * sc).toFixed(1), +(cy + (y - my) * sc).toFixed(1)]);
      };
      const transformRaw = (raw, kind) => {
        if (kind === "flipX") return raw.map(([x, y]) => [-x, y]);
        if (kind === "flipY") return raw.map(([x, y]) => [x, -y]);
        return raw.map(([x, y]) => [-x, -y]); // rot180
      };
      const vLabelsSVG = (pts, names, dist) => {
        const [gx, gy] = centroid(pts);
        return pts.map(([x, y], i) => {
          const dx = x - gx, dy = y - gy, len = Math.hypot(dx, dy) || 1;
          const lx = +(x + (dx / len) * dist).toFixed(1);
          const ly = +(y + (dy / len) * dist).toFixed(1);
          return `<text x="${lx}" y="${ly}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${names[i]}</text>`;
        }).join("");
      };
      const edgeLabelSVG = (pts, i1, i2, text, dist) => {
        const [gx, gy] = centroid(pts);
        const [x1, y1] = pts[i1], [x2, y2] = pts[i2];
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        let nx = -(y2 - y1), ny = x2 - x1;
        const len = Math.hypot(nx, ny) || 1;
        nx /= len; ny /= len;
        if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; }
        const extraX = Math.abs(nx) * (text.length >= 5 ? 9 : 6);
        const lx = +(mx + nx * (dist + extraX)).toFixed(1);
        const ly = +(my + ny * dist).toFixed(1);
        return `<text x="${lx}" y="${ly}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${text}</text>`;
      };
      const angleMarkSVG = (pts, idx, degText, arcR, txtDist) => {
        const n = pts.length;
        const P = pts[idx], A = pts[(idx - 1 + n) % n], B = pts[(idx + 1) % n];
        let u1x = A[0] - P[0], u1y = A[1] - P[1];
        let u2x = B[0] - P[0], u2y = B[1] - P[1];
        const l1 = Math.hypot(u1x, u1y) || 1, l2 = Math.hypot(u2x, u2y) || 1;
        u1x /= l1; u1y /= l1; u2x /= l2; u2y /= l2;
        const a1 = Math.atan2(u1y, u1x), a2 = Math.atan2(u2y, u2x);
        let diff = a2 - a1;
        while (diff <= -Math.PI) diff += 2 * Math.PI;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        const sweep = diff > 0 ? 1 : 0;
        const sx = +(P[0] + u1x * arcR).toFixed(1), sy = +(P[1] + u1y * arcR).toFixed(1);
        const ex = +(P[0] + u2x * arcR).toFixed(1), ey = +(P[1] + u2y * arcR).toFixed(1);
        let bx = u1x + u2x, by = u1y + u2y;
        const bl = Math.hypot(bx, by) || 1;
        bx /= bl; by /= bl;
        const tx = +(P[0] + bx * txtDist).toFixed(1), ty = +(P[1] + by * txtDist).toFixed(1);
        const arc = `<path d="M ${sx} ${sy} A ${arcR} ${arcR} 0 0 ${sweep} ${ex} ${ey}" fill="none" stroke="#4A566B" stroke-width="1.5"/>`;
        return degText
          ? arc + `<text x="${tx}" y="${ty}" font-size="11" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${degText}</text>`
          : arc;
      };
      const rightCornerSVG = (pts, idx, sz) => {
        const n = pts.length;
        const P = pts[idx], A = pts[(idx - 1 + n) % n], B = pts[(idx + 1) % n];
        let u1x = A[0] - P[0], u1y = A[1] - P[1];
        let u2x = B[0] - P[0], u2y = B[1] - P[1];
        const l1 = Math.hypot(u1x, u1y) || 1, l2 = Math.hypot(u2x, u2y) || 1;
        u1x = (u1x / l1) * sz; u1y = (u1y / l1) * sz;
        u2x = (u2x / l2) * sz; u2y = (u2y / l2) * sz;
        const p1x = +(P[0] + u1x).toFixed(1), p1y = +(P[1] + u1y).toFixed(1);
        const p2x = +(P[0] + u1x + u2x).toFixed(1), p2y = +(P[1] + u1y + u2y).toFixed(1);
        const p3x = +(P[0] + u2x).toFixed(1), p3y = +(P[1] + u2y).toFixed(1);
        return `<path d="M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y}" fill="none" stroke="#4A566B" stroke-width="1.5"/>`;
      };

      const m = R(0, 4);
      if (m === 0) {
        // 1) 합동인 두 삼각형 — 대응변 길이 구하기
        const sets = [
          [6, 8, 10], [5, 7, 9], [6, 8, 11], [5, 8, 10], [6, 9, 11], [7, 9, 12], [6, 10, 12]
        ];
        const [sCA, sBC, sAB] = pick(sets);
        // ㄱ=(0,0), ㄴ=(sAB,0), ㄷ computed by law of cosines (note SVG y goes down so ㄷ at -y)
        const cosA = (sAB * sAB + sCA * sCA - sBC * sBC) / (2 * sAB * sCA);
        const cx3 = sCA * cosA, cy3 = -sCA * Math.sqrt(Math.max(0.01, 1 - cosA * cosA));
        const raw = [[0, 0], [sAB, 0], [cx3, cy3]];
        const kind = pick(["flipX", "rot180"]);
        const p1 = fitPoly(raw, 65, 76, 74, 68);
        const p2 = fitPoly(transformRaw(raw, kind), 195, 76, 74, 68);
        const n1 = ["ㄱ", "ㄴ", "ㄷ"], n2 = ["ㄹ", "ㅁ", "ㅂ"];
        const edges = [
          { i1: 0, i2: 1, len: sAB, e1: "ㄱㄴ", e2: "ㄹㅁ" },
          { i1: 1, i2: 2, len: sBC, e1: "ㄴㄷ", e2: "ㅁㅂ" },
          { i1: 0, i2: 2, len: sCA, e1: "ㄱㄷ", e2: "ㄹㅂ" }
        ];
        const ask = pick(edges);
        const inner =
          `<polygon points="${p1.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<polygon points="${p2.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          vLabelsSVG(p1, n1, 12) + vLabelsSVG(p2, n2, 12) +
          edges.map(e => edgeLabelSVG(p1, e.i1, e.i2, `${e.len} cm`, 12)).join("");
        const svg = wrap(260, 148, "합동인 두 삼각형 그림", inner);
        return num(
          `${svg}삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 합동이에요. 변 ${ask.e2}의 길이는 몇 cm일까요?`,
          ask.len,
          `합동인 두 도형에서는 대응변의 길이가 같아요. 변 ${ask.e2}의 대응변은 변 ${ask.e1}이므로 ${ask.len} cm예요.`
        );
      }
      if (m === 1) {
        // 2) 합동인 두 삼각형 — 대응각 크기 구하기
        const sets = [
          [50, 60, 70], [45, 65, 70], [45, 60, 75], [50, 55, 75], [40, 65, 75], [45, 55, 80]
        ];
        const [A, B, C] = pick(sets);
        const rad = d => (d * Math.PI) / 180;
        const sAB = 10;
        const sCA = (sAB * Math.sin(rad(B))) / Math.sin(rad(C));
        const raw = [[0, 0], [sAB, 0], [sCA * Math.cos(rad(A)), -sCA * Math.sin(rad(A))]];
        const kind = pick(["flipX", "rot180"]);
        const p1 = fitPoly(raw, 65, 76, 86, 76);
        const p2 = fitPoly(transformRaw(raw, kind), 195, 76, 86, 76);
        const n1 = ["ㄱ", "ㄴ", "ㄷ"], n2 = ["ㄹ", "ㅁ", "ㅂ"];
        const degs = [A, B, C];
        // Show 2 angles on triangle 1 (always pick two vertices so labels stay roomy), ask one of them on triangle 2
        const shown = pick([[0, 1], [0, 2], [1, 2]]);
        const askIdx = pick(shown);
        const inner =
          `<polygon points="${p1.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<polygon points="${p2.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          shown.map(idx => angleMarkSVG(p1, idx, `${degs[idx]}°`, 12, degs[idx] <= 45 ? 25 : 22)).join("") +
          angleMarkSVG(p2, askIdx, "□", 12, degs[askIdx] <= 45 ? 25 : 22) +
          vLabelsSVG(p1, n1, 12) + vLabelsSVG(p2, n2, 12);
        const svg = wrap(260, 148, "합동인 두 삼각형 각도 그림", inner);
        return num(
          `${svg}삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 합동이에요. 각 ${n2[askIdx]}의 크기(□)는 몇 도일까요?`,
          degs[askIdx],
          `합동인 두 도형에서는 대응각의 크기가 같아요. 각 ${n2[askIdx]}의 대응각은 각 ${n1[askIdx]}이므로 ${degs[askIdx]}°예요.`
        );
      }
      if (m === 2) {
        // 3) 합동인 두 사각형 — 대응변 길이 또는 대응각 크기 구하기
        if (Math.random() < 0.6) {
          // 대응변 (피타고라스 직각사다리꼴 — 네 변 길이 모두 서로 다른 자연수, 윗변 비율 ≥ 0.53)
          const quads = [
            { t: 6, h: 8, b: 12, s: 10 },
            { t: 10, h: 12, b: 15, s: 13 },
            { t: 7, h: 8, b: 13, s: 10 },
            { t: 9, h: 8, b: 15, s: 10 },
            { t: 11, h: 8, b: 17, s: 10 },
            { t: 9, h: 12, b: 14, s: 13 }
          ];
          const q = pick(quads);
          // ㄱ=top-left, ㄴ=bottom-left, ㄷ=bottom-right, ㄹ=top-right
          const raw = [[0, 0], [0, q.h], [q.b, q.h], [q.t, 0]];
          const kind = pick(["flipX", "rot180"]);
          const p1 = fitPoly(raw, 74, 76, 68, 66);
          const p2 = fitPoly(transformRaw(raw, kind), 200, 76, 68, 66);
          const n1 = ["ㄱ", "ㄴ", "ㄷ", "ㄹ"], n2 = ["ㅁ", "ㅂ", "ㅅ", "ㅇ"];
          const edges = [
            { i1: 0, i2: 1, len: q.h, e1: "ㄱㄴ", e2: "ㅁㅂ" },
            { i1: 1, i2: 2, len: q.b, e1: "ㄴㄷ", e2: "ㅂㅅ" },
            { i1: 2, i2: 3, len: q.s, e1: "ㄷㄹ", e2: "ㅅㅇ" },
            { i1: 3, i2: 0, len: q.t, e1: "ㄱㄹ", e2: "ㅁㅇ" }
          ];
          const ask = pick(edges);
          const inner =
            `<polygon points="${p1.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<polygon points="${p2.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
            rightCornerSVG(p1, 0, 7) + rightCornerSVG(p1, 1, 7) +
            rightCornerSVG(p2, 0, 7) + rightCornerSVG(p2, 1, 7) +
            vLabelsSVG(p1, n1, 12) + vLabelsSVG(p2, n2, 12) +
            edges.map(e => edgeLabelSVG(p1, e.i1, e.i2, `${e.len} cm`, 13)).join("");
          const svg = wrap(260, 148, "합동인 두 사각형 그림", inner);
          return num(
            `${svg}사각형 ㄱㄴㄷㄹ과 사각형 ㅁㅂㅅㅇ은 합동이에요. 변 ${ask.e2}의 길이는 몇 cm일까요?`,
            ask.len,
            `합동인 두 도형에서는 대응변의 길이가 같아요. 변 ${ask.e2}의 대응변은 변 ${ask.e1}이므로 ${ask.len} cm예요.`
          );
        }
        // 대응각 (직각사다리꼴 — 예각·둔각 정확히 일치)
        const angPairs = [[60, 120], [55, 125], [65, 115], [70, 110]];
        const [ac, ob] = pick(angPairs);
        const h = 6, t = 5, b = t + h / Math.tan((ac * Math.PI) / 180);
        const raw = [[0, 0], [0, h], [b, h], [t, 0]];
        const kind = pick(["flipX", "rot180"]);
        const p1 = fitPoly(raw, 65, 76, 82, 68);
        const p2 = fitPoly(transformRaw(raw, kind), 195, 76, 82, 68);
        const n1 = ["ㄱ", "ㄴ", "ㄷ", "ㄹ"], n2 = ["ㅁ", "ㅂ", "ㅅ", "ㅇ"];
        const askIdx = pick([2, 3]);
        const ans = askIdx === 2 ? ac : ob;
        const inner =
          `<polygon points="${p1.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<polygon points="${p2.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2" stroke-linejoin="round"/>` +
          rightCornerSVG(p1, 0, 7) + rightCornerSVG(p1, 1, 7) +
          rightCornerSVG(p2, 0, 7) + rightCornerSVG(p2, 1, 7) +
          angleMarkSVG(p1, 2, `${ac}°`, 12, 23) +
          angleMarkSVG(p1, 3, `${ob}°`, 12, 21) +
          angleMarkSVG(p2, askIdx, "□", 12, askIdx === 2 ? 23 : 21) +
          vLabelsSVG(p1, n1, 13) + vLabelsSVG(p2, n2, 13);
        const svg = wrap(260, 148, "합동인 두 사각형 각도 그림", inner);
        return num(
          `${svg}사각형 ㄱㄴㄷㄹ과 사각형 ㅁㅂㅅㅇ은 합동이에요. 각 ${n2[askIdx]}의 크기(□)는 몇 도일까요?`,
          ans,
          `합동인 두 도형에서는 대응각의 크기가 같아요. 각 ${n2[askIdx]}의 대응각은 각 ${n1[askIdx]}이므로 ${ans}°예요.`
        );
      }
      if (m === 3) {
        // 4) 선대칭도형 — 한쪽 변의 길이로 반대쪽 대응변 길이 구하기 (정확한 비율의 대칭 육각형)
        const [s1, s2, s3] = pick([[5, 7, 6], [6, 8, 5], [7, 6, 8], [8, 5, 7], [5, 8, 6], [6, 9, 7]]);
        const a1 = (56 * Math.PI) / 180, a3 = (54 * Math.PI) / 180;
        const wUp = s1 * Math.sin(a1), wDn = s3 * Math.sin(a3);
        const yUp = s1 * Math.cos(a1);
        const dyMid = Math.sqrt(Math.max(1, s2 * s2 - (wDn - wUp) * (wDn - wUp)));
        const yDn = yUp + dyMid, yBot = yDn + s3 * Math.cos(a3);
        const raw = [[0, 0], [-wUp, yUp], [-wDn, yDn], [0, yBot], [wDn, yDn], [wUp, yUp]];
        const cx = 124;
        const pts = fitPoly(raw, cx, 76, 136, 114);
        const names = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ"];
        const pairs = [
          { l1: 0, l2: 1, r1: 0, r2: 5, len: s1, le: "ㄱㄴ", re: "ㄱㅂ" },
          { l1: 1, l2: 2, r1: 5, r2: 4, len: s2, le: "ㄴㄷ", re: "ㅂㅁ" },
          { l1: 2, l2: 3, r1: 4, r2: 3, len: s3, le: "ㄷㄹ", re: "ㅁㄹ" }
        ];
        const ask = pick(pairs);
        const vOff = [
          [+(pts[0][0] + 12).toFixed(1), +(pts[0][1] - 4).toFixed(1)],
          [+(pts[1][0] - 12).toFixed(1), +(pts[1][1] - 2).toFixed(1)],
          [+(pts[2][0] - 12).toFixed(1), +(pts[2][1] + 3).toFixed(1)],
          [+(pts[3][0] + 12).toFixed(1), +(pts[3][1] + 5).toFixed(1)],
          [+(pts[4][0] + 12).toFixed(1), +(pts[4][1] + 3).toFixed(1)],
          [+(pts[5][0] + 12).toFixed(1), +(pts[5][1] - 2).toFixed(1)]
        ];
        const inner =
          `<polygon points="${pts.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.3" stroke-linejoin="round"/>` +
          `<line x1="${cx}" y1="6" x2="${cx}" y2="146" stroke="#4A566B" stroke-width="1.8" stroke-dasharray="5 3"/>` +
          vOff.map(([x, y], i) => `<text x="${x}" y="${y}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${names[i]}</text>`).join("") +
          pairs.map(pr2 => edgeLabelSVG(pts, pr2.l1, pr2.l2, `${pr2.len} cm`, 13)).join("") +
          edgeLabelSVG(pts, ask.r1, ask.r2, "□", 12);
        const svg = wrap(248, 152, "선대칭도형 그림", inner);
        return num(
          `${svg}선대칭도형에서 점선은 대칭축이에요. 변 ${ask.re}의 길이(□)는 몇 cm일까요?`,
          ask.len,
          `선대칭도형에서는 대응변의 길이가 같아요. 변 ${ask.re}의 대응변은 변 ${ask.le}이므로 ${ask.len} cm예요.`
        );
      }
      // 5) 선대칭도형 — 대응점을 잇는 선분이 대칭축에서 반으로 나누어짐
      const half = R(3, 9);
      const full = half * 2;
      const askFull = Math.random() < 0.5;
      const cx = 124, yTop = 18, yUp = 52, yDn = 108, yBot = 136;
      const wMid = 72;
      const pts = [
        [cx, yTop],
        [cx - wMid, yUp],
        [cx - wMid, yDn],
        [cx, yBot],
        [cx + wMid, yDn],
        [cx + wMid, yUp]
      ];
      const names = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ"];
      const vOff = [
        [cx + 12, yTop - 3],
        [cx - wMid - 12, yUp],
        [cx - wMid - 12, yDn],
        [cx + 12, yBot + 4],
        [cx + wMid + 12, yDn],
        [cx + wMid + 12, yUp]
      ];
      const segDimY = 82;
      const lenLabels = askFull
        ? `<text x="${cx - wMid / 2}" y="${yUp + 16}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${half} cm</text>`
        : `<line x1="${cx - wMid}" y1="${segDimY}" x2="${cx + wMid}" y2="${segDimY}" stroke="#4A566B" stroke-width="1.4"/>` +
          `<line x1="${cx - wMid}" y1="${segDimY - 4}" x2="${cx - wMid}" y2="${segDimY + 4}" stroke="#4A566B" stroke-width="1.4"/>` +
          `<line x1="${cx + wMid}" y1="${segDimY - 4}" x2="${cx + wMid}" y2="${segDimY + 4}" stroke="#4A566B" stroke-width="1.4"/>` +
          `<rect x="${cx - 22}" y="${segDimY + 5}" width="44" height="17" rx="4" fill="#EEF4FF"/>` +
          `<text x="${cx}" y="${segDimY + 14}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${full} cm</text>`;
      const inner =
        `<polygon points="${pts.map(p => p.join(",")).join(" ")}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.3" stroke-linejoin="round"/>` +
        `<line x1="${cx}" y1="6" x2="${cx}" y2="146" stroke="#4A566B" stroke-width="1.8" stroke-dasharray="5 3"/>` +
        `<line x1="${cx - wMid}" y1="${yUp}" x2="${cx + wMid}" y2="${yUp}" stroke="#4A566B" stroke-width="1.7" stroke-dasharray="4 3"/>` +
        `<path d="M ${cx + 8} ${yUp} L ${cx + 8} ${yUp - 8} L ${cx} ${yUp - 8}" fill="none" stroke="#4A566B" stroke-width="1.5"/>` +
        `<circle cx="${cx}" cy="${yUp}" r="2.8" fill="#1B2433"/>` +
        `<text x="${cx + 11}" y="${yUp + 11}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">ㅇ</text>` +
        vOff.map(([x, y], i) => `<text x="${x}" y="${y}" font-size="12.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${names[i]}</text>`).join("") +
        lenLabels;
      const svg = wrap(248, 152, "선대칭도형 대칭축과 대응점 그림", inner);
      if (askFull) {
        return num(
          `${svg}선대칭도형에서 점선은 대칭축이고, 점 ㅇ은 대칭축과 선분 ㄴㅂ이 만나는 점이에요. 선분 ㄴㅇ이 ${half} cm일 때, 선분 ㄴㅂ의 길이는 몇 cm일까요?`,
          full,
          `선대칭도형에서 대응점을 이은 선분은 대칭축에 의해 반으로 나누어져요. ${half} × 2 = ${full} cm예요.`
        );
      }
      return num(
        `${svg}선대칭도형에서 점선은 대칭축이고, 점 ㅇ은 대칭축과 선분 ㄴㅂ이 만나는 점이에요. 선분 ㄴㅂ이 ${full} cm일 때, 선분 ㄴㅇ의 길이는 몇 cm일까요?`,
        half,
        `선대칭도형에서 대응점을 이은 선분은 대칭축에 의해 반으로 나누어져요. ${full} ÷ 2 = ${half} cm예요.`
      );
    },
    "g5-cuboid"() {
      const m = R(0, 3);
      if (m === 0) {
        // 1) 직육면체·정육면체의 면·모서리·꼭짓점 수
        const isCube = Math.random() < 0.4;
        const name = isCube ? "정육면체" : "직육면체";
        const svg = isCube ? cuboidSVG(6, 6, 6, { noLabels: true }) : cuboidSVG(9, 5, 6, { noLabels: true });
        const it = pick([
          { q: `${name}의 면은 모두 몇 개일까요?`, ans: 6, why: `${name}는 위·아래·앞·뒤·왼쪽·오른쪽 모두 6개의 면으로 이루어져 있어요.` },
          { q: `${name}의 모서리는 모두 몇 개일까요?`, ans: 12, why: `${name}의 모서리는 윗면의 모서리 4개, 아랫면의 모서리 4개, 위와 아래를 잇는 모서리 4개로 모두 12개예요.` },
          { q: `${name}의 꼭짓점은 모두 몇 개일까요?`, ans: 8, why: `${name}의 꼭짓점은 위에 4개, 아래에 4개로 모두 8개예요.` }
        ]);
        return num(`${svg}${it.q}`, it.ans, it.why);
      }
      if (m === 1) {
        // 2) 겨냥도에서 보이는/보이지 않는 모서리·꼭짓점·면 수
        const isCube = Math.random() < 0.35;
        const name = isCube ? "정육면체" : "직육면체";
        const svg = isCube
          ? cuboidSVG(6, 6, 6, { noLabels: true })
          : cuboidSVG(10, 5, 6, { noLabels: true });
        const it = pick([
          { q: `${name}의 겨냥도에서 보이는 모서리(실선)는 몇 개일까요?`, ans: 9, why: `${name}의 모서리 12개 중 겨냥도에서 보이는 모서리(실선)는 9개예요.` },
          { q: `${name}의 겨냥도에서 보이지 않는 모서리(점선)는 몇 개일까요?`, ans: 3, why: "겨냥도에서 보이지 않는 모서리는 점선으로 그리며, 모두 3개예요." },
          { q: `${name}의 겨냥도에서 보이지 않는 꼭짓점은 몇 개일까요?`, ans: 1, why: `${name}의 꼭짓점 8개 중 겨냥도에서 보이지 않는 뒤쪽 꼭짓점은 1개예요.` },
          { q: `${name}의 겨냥도에서 보이는 면은 몇 개일까요?`, ans: 3, why: `${name}의 면 6개 중 겨냥도에서 보이는 면은 앞면·윗면·옆면 모두 3개예요.` }
        ]);
        return num(`${svg}${it.q}`, it.ans, it.why);
      }
      if (m === 2) {
        // 3) 직육면체의 모든 모서리의 길이의 합
        const [w, d, h] = pickCuboidDims();
        const svg = cuboidSVG(w, d, h);
        const ans = (w + d + h) * 4;
        return num(
          `${svg}직육면체의 모든 모서리의 길이의 합은 몇 cm일까요?`,
          ans,
          `직육면체는 가로·세로·높이가 각각 4개씩 있어요. (${w} + ${d} + ${h}) × 4 = ${w + d + h} × 4 = ${ans} cm예요.`
        );
      }
      // 4) 정육면체의 모든 모서리의 길이의 합
      const s = R(2, 12);
      const svg = cuboidSVG(s, s, s);
      const ans = s * 12;
      return num(
        `${svg}정육면체의 모든 모서리의 길이의 합은 몇 cm일까요?`,
        ans,
        `정육면체는 길이가 같은 모서리가 12개 있어요. ${s} × 12 = ${ans} cm예요.`
      );
    },
    "g5-avg"() {
      const themes = [
        {
          title: "하루 독서 시간", head: "요일", row2: "시간", unit: "분", uSp: "", end: "이에요",
          items: ["월", "화", "수", "목", "금"], avgMin: 20, avgMax: 45, spread: 10, maxV: 90,
          missQ: nm => `${nm}요일의 독서 시간(□)은 몇 분일까요?`
        },
        {
          title: "공 던지기 기록", head: "학생", row2: "기록", unit: "m", uSp: " ", end: "예요",
          items: ["민수", "지우", "서준", "하은", "도윤"], avgMin: 14, avgMax: 32, spread: 6, maxV: 60,
          missQ: nm => `${nm}의 기록(□)은 몇 m일까요?`
        },
        {
          title: "줄넘기 기록", head: "학생", row2: "횟수", unit: "회", uSp: "", end: "예요",
          items: ["민수", "지우", "서준", "하은", "도윤"], avgMin: 30, avgMax: 70, spread: 12, maxV: 120,
          missQ: nm => `${nm}의 기록(□)은 몇 회일까요?`
        },
        {
          title: "모둠별 모은 책 수", head: "모둠", row2: "책 수", unit: "권", uSp: "", end: "이에요",
          items: ["1모둠", "2모둠", "3모둠", "4모둠", "5모둠"], avgMin: 10, avgMax: 24, spread: 5, maxV: 50,
          missQ: nm => `${nm}이 모은 책(□)은 몇 권일까요?`
        },
        {
          title: "수학 쪽지시험 점수", head: "학생", row2: "점수", unit: "점", uSp: "", end: "이에요",
          items: ["민수", "지우", "서준", "하은", "도윤"], avgMin: 74, avgMax: 92, spread: 8, maxV: 100,
          missQ: nm => `${nm}의 점수(□)는 몇 점일까요?`
        }
      ];
      const th = pick(themes);
      const cnt = pick([4, 5]);
      const items = th.items.slice(0, cnt);
      const avg = R(th.avgMin, th.avgMax);
      const u = th.uSp + th.unit;

      let vals;
      do {
        const ds = Array.from({ length: cnt - 1 }, () => R(-th.spread, th.spread));
        const lastD = -ds.reduce((a, b) => a + b, 0);
        ds.push(lastD);
        vals = shuffle(ds.map(d => avg + d));
      } while (
        vals.some(v => v < 2 || v > th.maxV) ||
        new Set(vals).size < 3
      );
      const sum = avg * cnt;

      const makeTable = blankIdx => {
        const tStyle = 'margin:8px auto 10px;border-collapse:collapse;font-size:clamp(13px,3.5vw,16px);font-weight:800;width:min(100%,340px);table-layout:fixed;font-variant-numeric:tabular-nums';
        const cell = 'padding:6px 2px;border:1.5px solid #CDD5E1;text-align:center;word-break:keep-all';
        const colW = `<colgroup><col style="width:28%">${items.map(() => `<col style="width:${(72 / cnt).toFixed(2)}%">`).join("")}</colgroup>`;
        const r1 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">${th.head}</th>` +
          items.map(it => `<th style="${cell};background:#F2F5FA">${it}</th>`).join("") + `</tr>`;
        const r2 = `<tr><th style="${cell};background:#E3EDFE;color:#1a56c4">${th.row2}(${th.unit})</th>` +
          vals.map((v, i) => i === blankIdx
            ? `<td style="${cell};background:#FFF4D6;color:#4285F4;font-weight:900">□</td>`
            : `<td style="${cell};background:#fff">${v}</td>`
          ).join("") + `</tr>`;
        return `<div style="font-size:clamp(13px,3.5vw,15px);font-weight:800;color:#556072;margin-bottom:2px">&lt;${th.title}&gt;</div><table style="${tStyle}" aria-label="${th.title} 표">${colW}${r1}${r2}</table>`;
      };

      if (Math.random() < 0.7) {
        // 1) 평균 구하기
        const tbl = makeTable(-1);
        return num(`${tbl}표의 ${th.title} 평균은 몇 ${th.unit}일까요?`, avg,
          `자료를 모두 더하면 ${vals.join(" + ")} = ${sum}이고, 자료 수 ${j(cnt, "으로")} 나누면 ${sum} ÷ ${cnt} = ${avg}${u}${th.end}.`);
      }
      // 2) 평균이 주어졌을 때 빠진 한 자료 구하기
      const bi = R(0, cnt - 1);
      const ans = vals[bi];
      const restVals = vals.filter((_, i) => i !== bi);
      const restSum = sum - ans;
      const tbl = makeTable(bi);
      return num(`${tbl}${th.title}의 평균이 ${avg}${u}일 때, ${th.missQ(items[bi])}`, ans,
        `평균이 ${avg}${u}이므로 전체 합은 ${avg} × ${cnt} = ${j(sum, "이에요")}. 나머지 합(${restVals.join(" + ")} = ${restSum})을 빼면 ${sum} − ${restSum} = ${ans}${u}${th.end}.`);
    },
    "g5-chance"() {
      const WORDS = ["불가능하다", "~아닐 것 같다", "반반이다", "~일 것 같다", "확실하다"];
      const wordChoices = ans => shuffle([ans, ...shuffle(WORDS.filter(w => w !== ans)).slice(0, 3)]);
      const bagSVG = balls => {
        const vw = 220, vh = 82;
        const n = balls.length;
        const topN = Math.ceil(n / 2), botN = n - topN;
        const gap = 32;
        const drawRow = (arr, y) => {
          const sx = (vw - (arr.length - 1) * gap) / 2;
          return arr.map((b, i) =>
            `<circle cx="${+(sx + i * gap).toFixed(1)}" cy="${y}" r="11" fill="${b.fill}" stroke="${b.stroke}" stroke-width="1.6"/>`
          ).join("");
        };
        const circles = botN > 0
          ? drawRow(balls.slice(0, topN), 27) + drawRow(balls.slice(topN), 55)
          : drawRow(balls, 41);
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="주머니 속 공 그림"><rect x="12" y="8" width="196" height="66" rx="14" fill="#F8FAFD" stroke="#8A96A8" stroke-width="2"/>${circles}</svg>`;
      };
      const COLORS = [
        { name: "빨간 공", fill: "#EA4335", stroke: "#C5221F" },
        { name: "파란 공", fill: "#4285F4", stroke: "#1A56C4" },
        { name: "노란 공", fill: "#FBBC05", stroke: "#C98A00" }
      ];

      const mode = R(0, 9);
      if (mode <= 1) {
        // 1) 가능성을 수로 나타내기 (0, 1/2, 1)
        const c1 = pick(COLORS);
        const c2 = pick(COLORS.filter(c => c.name !== c1.name));
        const nHalf = pick([3, 4, 5]);
        const nOnly = pick([6, 8]);
        const numItems = [
          {
            q: "주사위 한 개를 굴릴 때, 7의 눈이 나올 가능성을 수로 나타내면?",
            ans: "0",
            why: "주사위에는 1부터 6까지의 눈만 있어서 7은 나올 수 없어요. 불가능한 일의 가능성은 0이에요."
          },
          {
            q: `${bagSVG(Array(nOnly).fill(c2))}${c2.name}만 ${nOnly}개 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성을 수로 나타내면?`,
            ans: "0",
            why: `${c1.name}이 하나도 없으므로 나올 수 없어요. 불가능한 일의 가능성은 0이에요.`
          },
          {
            q: "짝수(2, 4, 6, 8)만 적힌 카드 4장에서 한 장을 뽑을 때, 홀수가 나올 가능성을 수로 나타내면?",
            ans: "0",
            why: "카드에 홀수가 하나도 없으므로 불가능해요. 불가능한 일의 가능성은 0이에요."
          },
          {
            q: "동전 한 개를 던질 때, 앞면이 나올 가능성을 수로 나타내면?",
            ans: "1/2",
            why: "동전은 앞면과 뒷면 두 가지가 나올 가능성이 같으므로 반반, 즉 1/2이에요."
          },
          {
            q: "주사위 한 개를 굴릴 때, 짝수의 눈이 나올 가능성을 수로 나타내면?",
            ans: "1/2",
            why: "주사위 눈 6개 중 짝수(2, 4, 6)가 3개로 절반이므로 가능성은 1/2이에요."
          },
          {
            q: `${bagSVG([...Array(nHalf).fill(c1), ...Array(nHalf).fill(c2)])}${c1.name} ${nHalf}개, ${c2.name} ${nHalf}개가 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성을 수로 나타내면?`,
            ans: "1/2",
            why: `${c1.name}과 ${c2.name}의 수가 ${nHalf}개로 같아서 반반이므로 가능성은 1/2이에요.`
          },
          {
            q: "주사위 한 개를 굴릴 때, 6 이하의 눈이 나올 가능성을 수로 나타내면?",
            ans: "1",
            why: "주사위의 눈(1~6)은 모두 6 이하이므로 확실해요. 확실한 일의 가능성은 1이에요."
          },
          {
            q: `${bagSVG(Array(nOnly).fill(c1))}${c1.name}만 ${nOnly}개 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성을 수로 나타내면?`,
            ans: "1",
            why: `모두 ${c1.name}이라서 꺼내면 언제나 ${c1.name}이 나와요. 확실한 일의 가능성은 1이에요.`
          },
          {
            q: "1부터 6까지의 수 카드에서 한 장을 뽑을 때, 1 이상의 수가 나올 가능성을 수로 나타내면?",
            ans: "1",
            why: "카드에 적힌 수가 모두 1 이상이므로 확실해요. 확실한 일의 가능성은 1이에요."
          }
        ];
        const it = pick(numItems);
        return { q: it.q, type: "choice", ans: it.ans, choices: ["0", "1/2", "1"], why: it.why };
      }

      if (mode <= 6) {
        // 2) 주머니 속 공 그림 (5가지 가능성 모두 출제)
        const c1 = pick(COLORS);
        const c2 = pick(COLORS.filter(c => c.name !== c1.name));
        const kind = R(0, 4);
        if (kind === 0) {
          const n = R(6, 10);
          return {
            q: `${bagSVG(Array(n).fill(c2))}${c2.name}만 ${n}개 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성은?`,
            type: "choice",
            ans: "불가능하다",
            choices: wordChoices("불가능하다"),
            why: `주머니에 ${c1.name}이 하나도 없으므로 '불가능하다'예요.`
          };
        }
        if (kind === 1) {
          const [a, b] = pick([[1, 9], [2, 8], [1, 7], [2, 7], [1, 6]]);
          return {
            q: `${bagSVG([...Array(a).fill(c1), ...Array(b).fill(c2)])}${c1.name} ${a}개, ${c2.name} ${b}개가 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성은?`,
            type: "choice",
            ans: "~아닐 것 같다",
            choices: wordChoices("~아닐 것 같다"),
            why: `${c1.name}(${a}개)이 ${c2.name}(${b}개)보다 훨씬 적어서 나오지 않을 가능성이 높으므로 '~아닐 것 같다'예요.`
          };
        }
        if (kind === 2) {
          const k = R(3, 5);
          return {
            q: `${bagSVG([...Array(k).fill(c1), ...Array(k).fill(c2)])}${c1.name} ${k}개, ${c2.name} ${k}개가 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성은?`,
            type: "choice",
            ans: "반반이다",
            choices: wordChoices("반반이다"),
            why: `${c1.name}과 ${c2.name}이 각각 ${k}개로 수가 같으므로 '반반이다'예요.`
          };
        }
        if (kind === 3) {
          const [a, b] = pick([[9, 1], [8, 2], [7, 1], [7, 2], [6, 1]]);
          return {
            q: `${bagSVG([...Array(a).fill(c1), ...Array(b).fill(c2)])}${c1.name} ${a}개, ${c2.name} ${b}개가 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성은?`,
            type: "choice",
            ans: "~일 것 같다",
            choices: wordChoices("~일 것 같다"),
            why: `${c1.name}(${a}개)이 ${c2.name}(${b}개)보다 훨씬 많지만 ${c2.name}도 있으므로 '~일 것 같다'예요.`
          };
        }
        const n = R(6, 10);
        return {
          q: `${bagSVG(Array(n).fill(c1))}${c1.name}만 ${n}개 들어 있는 주머니에서 공을 1개 꺼낼 때, ${c1.name}이 나올 가능성은?`,
          type: "choice",
          ans: "확실하다",
          choices: wordChoices("확실하다"),
          why: `주머니에 모두 ${c1.name}만 들어 있으므로 '확실하다'예요.`
        };
      }

      // 3) 동전·주사위·수 카드 등 수학적으로 분명한 상황
      const mathItems = [
        { q: "주사위 한 개를 굴릴 때, 눈의 수가 7이 나올 가능성은?", ans: "불가능하다", why: "주사위의 눈은 1부터 6까지뿐이므로 7은 나올 수 없어 '불가능하다'예요." },
        { q: "1부터 6까지의 수 카드에서 한 장을 뽑을 때, 10이 나올 가능성은?", ans: "불가능하다", why: "카드에 10이 없으므로 '불가능하다'예요." },
        { q: "짝수(2, 4, 6, 8)만 적힌 카드 4장에서 한 장을 뽑을 때, 홀수가 나올 가능성은?", ans: "불가능하다", why: "홀수가 적힌 카드가 하나도 없으므로 '불가능하다'예요." },
        { q: "주사위 한 개를 굴릴 때, 눈의 수가 1이 나올 가능성은?", ans: "~아닐 것 같다", why: "주사위 눈 6개 중 1은 하나뿐이라서 절반보다 훨씬 적어 '~아닐 것 같다'예요." },
        { q: "1부터 10까지의 수 카드에서 한 장을 뽑을 때, 10이 나올 가능성은?", ans: "~아닐 것 같다", why: "10장 중 10은 1장뿐이라서 절반보다 훨씬 적어 '~아닐 것 같다'예요." },
        { q: "1부터 10까지의 수 카드에서 한 장을 뽑을 때, 2 이하의 수가 나올 가능성은?", ans: "~아닐 것 같다", why: "10장 중 2 이하(1, 2)는 2장뿐이라서 절반보다 적어 '~아닐 것 같다'예요." },
        { q: "동전 한 개를 던질 때, 앞면이 나올 가능성은?", ans: "반반이다", why: "동전은 앞면과 뒷면이 나올 가능성이 같으므로 '반반이다'예요." },
        { q: "주사위 한 개를 굴릴 때, 짝수의 눈이 나올 가능성은?", ans: "반반이다", why: "주사위 눈 6개 중 짝수(2, 4, 6)가 3개로 딱 절반이므로 '반반이다'예요." },
        { q: "1부터 6까지의 수 카드에서 한 장을 뽑을 때, 3 이하의 수가 나올 가능성은?", ans: "반반이다", why: "6장 중 3 이하(1, 2, 3)가 3장으로 딱 절반이므로 '반반이다'예요." },
        { q: "주사위 한 개를 굴릴 때, 눈의 수가 2 이상으로 나올 가능성은?", ans: "~일 것 같다", why: "주사위 눈 6개 중 2 이상(2, 3, 4, 5, 6)이 5개로 절반보다 훨씬 많아 '~일 것 같다'예요." },
        { q: "1부터 10까지의 수 카드에서 한 장을 뽑을 때, 9 이하의 수가 나올 가능성은?", ans: "~일 것 같다", why: "10장 중 9 이하가 9장으로 절반보다 훨씬 많지만 10도 있으므로 '~일 것 같다'예요." },
        { q: "1부터 10까지의 수 카드에서 한 장을 뽑을 때, 3 이상의 수가 나올 가능성은?", ans: "~일 것 같다", why: "10장 중 3 이상이 8장으로 절반보다 훨씬 많아 '~일 것 같다'예요." },
        { q: "주사위 한 개를 굴릴 때, 눈의 수가 6 이하로 나올 가능성은?", ans: "확실하다", why: "주사위 눈(1~6)은 모두 6 이하이므로 언제나 일어나 '확실하다'예요." },
        { q: "짝수(2, 4, 6, 8)만 적힌 카드 4장에서 한 장을 뽑을 때, 짝수가 나올 가능성은?", ans: "확실하다", why: "모든 카드가 짝수이므로 언제나 짝수가 나와 '확실하다'예요." },
        { q: "1부터 6까지의 수 카드에서 한 장을 뽑을 때, 1 이상의 수가 나올 가능성은?", ans: "확실하다", why: "카드에 적힌 수가 모두 1 이상이므로 '확실하다'예요." }
      ];
      const it = pick(mathItems);
      return { q: it.q, type: "choice", ans: it.ans, choices: wordChoices(it.ans), why: it.why };
    },

    /* ---------- 6학년 ---------- */
    "g6-fdiv"() {
      const d = R(2, 9), n = R(1, d - 1);
      if (Math.random() < 0.4) { const k = R(2, 6); return frac(eq(`${F(n, d)} ÷ ${k} = ${B}`), n, d * k, `÷ ${j(k, "은는")} × ${j(F(1, k), "과와")} 같아요: ${F(n, d * k)} → ${nice(n, d * k)}`); }
      const d2 = R(2, 9), n2 = R(1, d2 - 1);
      return frac(eq(`${F(n, d)} ÷ ${F(n2, d2)} = ${B}`), n * d2, d * n2, `나누는 분수를 뒤집어 곱해요: ${F(n, d)} × ${F(d2, n2)} = ${F(n * d2, d * n2)} → ${nice(n * d2, d * n2)}`);
    },
    "g6-ddiv"() {
      const m = R(0, 2);
      if (m === 0) { const k = R(2, 9), q = R(11, 99); return { q: eq(`${dec(k * q / 10)} ÷ ${k} = ${B}`), type: "dec", ans: q / 10, why: `${k * q} ÷ ${k} = ${q}, 소수 한 자리라서 ${dec(q / 10)}` }; }
      if (m === 1) { const b = R(2, 9), q = R(2, 30); return { q: eq(`${dec(b * q / 10)} ÷ ${dec(b / 10)} = ${B}`), type: "dec", ans: q, why: `둘 다 10배 하면 ${b * q} ÷ ${b} = ${q}` }; }
      const b = R(2, 9), q = R(2, 30); return { q: eq(`${dec(b * q / 100)} ÷ ${dec(b / 100)} = ${B}`), type: "dec", ans: q, why: `둘 다 100배 하면 ${b * q} ÷ ${b} = ${q}` };
    },
    "g6-ratio"() {
      const m = R(0, 2);
      if (m === 0) { const a = R(1, 9), b = R(2, 12); return frac(`비 ${a} : ${b}의 비율을 분수로 나타내요.`, a, b, `(비교하는 양) ÷ (기준량) = ${a} ÷ ${b} = ${nice(a, b)}`); }
      if (m === 1) { const d = pick([2, 4, 5, 10, 20, 25, 50]); let n; do { n = R(1, d - 1); } while (gcd(n, d) !== 1); return num(`비율 ${j(F(n, d), "을를")} 백분율로 나타내면 몇 %일까요?`, n * 100 / d, `${F(n, d)} × 100 = ${n * 100 / d} → ${n * 100 / d}%`); }
      const p = R(1, 99); return num(`비율 ${j(dec(p / 100), "을를")} 백분율로 나타내면 몇 %일까요?`, p, `${dec(p / 100)} × 100 = ${p} → ${p}%`);
    },
    "g6-prop"() {
      let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || gcd(a, b) !== 1);
      const k = R(2, 9), m = R(0, 2);
      if (m === 0) return num(eq(`${a} : ${b} = ${a * k} : ${B}`), b * k, `앞의 수에 ${j(k, "을를")} 곱했으니 뒤의 수에도 ${j(k, "을를")} 곱해요: ${b * k}`);
      if (m === 1) return num(eq(`${a} : ${b} = ${B} : ${b * k}`), a * k, `뒤의 수에 ${j(k, "을를")} 곱했으니 앞의 수에도 ${j(k, "을를")} 곱해요: ${a * k}`);
      const t = (a + b) * k;
      return num(`사탕 ${t}개를 형과 동생이 ${a} : ${j(b, "으로")} 나누어 가져요. 형은 몇 개일까요?`, a * k, `${t} × ${F(a, a + b)} = ${a * k}`);
    },
    "g6-prism"() {
      const PNAME = { 3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십" };
      const shapeName = (n, isPrism) => `${PNAME[n]}각${isPrism ? "기둥" : "뿔"}`;
      const FEATS = [
        { key: "f", label: "면", eun: "면은", iga: "면이" },
        { key: "e", label: "모서리", eun: "모서리는", iga: "모서리가" },
        { key: "v", label: "꼭짓점", eun: "꼭짓점은", iga: "꼭짓점이" }
      ];
      const calc = (n, isPrism, fKey) => {
        if (isPrism) {
          if (fKey === "f") return { val: n + 2, expr: `${n} + 2 = ${n + 2}`, rev: `${n + 2} − 2 = ${n}`, rule: "(밑면의 변 수) + 2" };
          if (fKey === "e") return { val: n * 3, expr: `${n} × 3 = ${n * 3}`, rev: `${n * 3} ÷ 3 = ${n}`, rule: "(밑면의 변 수) × 3" };
          return { val: n * 2, expr: `${n} × 2 = ${n * 2}`, rev: `${n * 2} ÷ 2 = ${n}`, rule: "(밑면의 변 수) × 2" };
        }
        if (fKey === "f") return { val: n + 1, expr: `${n} + 1 = ${n + 1}`, rev: `${n + 1} − 1 = ${n}`, rule: "(밑면의 변 수) + 1" };
        if (fKey === "e") return { val: n * 2, expr: `${n} × 2 = ${n * 2}`, rev: `${n * 2} ÷ 2 = ${n}`, rule: "(밑면의 변 수) × 2" };
        return { val: n + 1, expr: `${n} + 1 = ${n + 1}`, rev: `${n + 1} − 1 = ${n}`, rule: "(밑면의 변 수) + 1" };
      };
      // 각기둥·각뿔 겨냥도 인라인 SVG (n = 3, 4, 5, 6)
      const solidSVG = (n, isPrism) => {
        const vw = 216, vh = 152, cx = 108;
        const rx = n === 3 ? 64 : 66, ry = 22;
        const by = isPrism ? 120 : 122, ty = 34, ay = 18;
        const rad = d => (d * Math.PI) / 180;
        const fromDegs = ds => ds.map(d => [Math.cos(rad(d)), Math.sin(rad(d))]);
        // 각 밑면 꼭짓점(시계 반대 방향: 왼쪽 끝 → 앞쪽 → 오른쪽 끝 → 뒤쪽)
        let normPts, frontEnd;
        if (n === 3) {
          normPts = fromDegs([204, 82, 326]);
          frontEnd = 2; // v0(좌) - v1(앞) - v2(우)
        } else if (n === 4) {
          normPts = [[-0.82, 0.72], [0.32, 0.72], [0.82, -0.72], [-0.32, -0.72]];
          frontEnd = 2; // v0(앞좌) - v1(앞우) - v2(뒤우), v3(뒤좌) 숨김
        } else if (n === 5) {
          normPts = fromDegs([198, 126, 54, 342, 270]);
          frontEnd = 3; // v0 - v1 - v2 - v3 앞쪽, v4(뒤) 숨김
        } else {
          normPts = isPrism ? fromDegs([192, 132, 72, 12, 312, 252]) : fromDegs([180, 120, 60, 0, 300, 240]);
          frontEnd = 3; // v0 - v1 - v2 - v3 앞쪽, v4·v5(뒤) 숨김
        }
        const bot = normPts.map(([ux, uy]) => [+(cx + ux * rx).toFixed(1), +(by + uy * ry).toFixed(1)]);
        const fills = ["#EEF4FF", "#E2ECFF", "#DCE8FE"];
        let faces = "", hidden = "", visible = "";
        if (isPrism) {
          const top = normPts.map(([ux, uy]) => [+(cx + ux * rx).toFixed(1), +(ty + uy * ry).toFixed(1)]);
          // 보이는 옆면 채우기
          for (let i = 0; i < frontEnd; i++) {
            const p0 = bot[i], p1 = bot[i + 1], q1 = top[i + 1], q0 = top[i];
            faces += `<polygon points="${p0[0]},${p0[1]} ${p1[0]},${p1[1]} ${q1[0]},${q1[1]} ${q0[0]},${q0[1]}" fill="${fills[i % fills.length]}"/>`;
          }
          // 윗면 채우기
          faces += `<polygon points="${top.map(p => p.join(",")).join(" ")}" fill="#F7FAFF"/>`;
          // 보이지 않는 모서리 (점선): 뒤쪽 세로 모서리 + 아랫면 뒤쪽 변
          for (let i = frontEnd + 1; i < n; i++) {
            hidden += `<line x1="${bot[i][0]}" y1="${bot[i][1]}" x2="${top[i][0]}" y2="${top[i][1]}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>`;
          }
          for (let i = frontEnd; i < n; i++) {
            const a = bot[i], b = bot[(i + 1) % n];
            hidden += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>`;
          }
          // 보이는 모서리 (실선): 윗면 전체 + 앞쪽 세로 모서리 + 아랫면 앞쪽 변
          visible += `<polygon points="${top.map(p => p.join(",")).join(" ")}" fill="none" stroke="#1B2433" stroke-width="2.1" stroke-linejoin="round"/>`;
          for (let i = 0; i <= frontEnd; i++) {
            visible += `<line x1="${bot[i][0]}" y1="${bot[i][1]}" x2="${top[i][0]}" y2="${top[i][1]}" stroke="#1B2433" stroke-width="2.1"/>`;
          }
          const fPts = bot.slice(0, frontEnd + 1).map(p => p.join(",")).join(" ");
          visible += `<polyline points="${fPts}" fill="none" stroke="#1B2433" stroke-width="2.1" stroke-linejoin="round"/>`;
        } else {
          // 각뿔: 밑면 채우기 + 앞쪽 삼각형 옆면 채우기
          faces += `<polygon points="${bot.map(p => p.join(",")).join(" ")}" fill="#F7FAFF"/>`;
          for (let i = 0; i < frontEnd; i++) {
            const p0 = bot[i], p1 = bot[i + 1];
            faces += `<polygon points="${cx},${ay} ${p0[0]},${p0[1]} ${p1[0]},${p1[1]}" fill="${fills[i % fills.length]}"/>`;
          }
          // 보이지 않는 모서리 (점선): 뒤쪽 옆모서리 + 밑면 뒤쪽 변
          for (let i = frontEnd + 1; i < n; i++) {
            hidden += `<line x1="${cx}" y1="${ay}" x2="${bot[i][0]}" y2="${bot[i][1]}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>`;
          }
          for (let i = frontEnd; i < n; i++) {
            const a = bot[i], b = bot[(i + 1) % n];
            hidden += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>`;
          }
          // 보이는 모서리 (실선): 앞쪽 옆모서리 + 밑면 앞쪽 변
          for (let i = 0; i <= frontEnd; i++) {
            visible += `<line x1="${cx}" y1="${ay}" x2="${bot[i][0]}" y2="${bot[i][1]}" stroke="#1B2433" stroke-width="2.1" stroke-linecap="round"/>`;
          }
          const fPts = bot.slice(0, frontEnd + 1).map(p => p.join(",")).join(" ");
          visible += `<polyline points="${fPts}" fill="none" stroke="#1B2433" stroke-width="2.1" stroke-linejoin="round"/>`;
        }
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="입체도형 겨냥도 그림">${faces}${hidden}${visible}</svg>`;
      };

      const m = R(0, 9);
      if (m <= 4) {
        // 1) 밑면의 모양으로 각기둥·각뿔의 면·모서리·꼭짓점 수 구하기 (n = 3~10)
        const n = R(3, 10);
        const isPrism = Math.random() < 0.5;
        const feat = pick(FEATS);
        const res = calc(n, isPrism, feat.key);
        const nm = shapeName(n, isPrism);
        const kind = isPrism ? "각기둥" : "각뿔";
        const q = Math.random() < 0.5
          ? `밑면이 ${PNAME[n]}각형인 ${kind}의 ${feat.eun} 모두 몇 개일까요?`
          : `${nm}의 ${feat.eun} 모두 몇 개일까요?`;
        return num(q, res.val, `${nm}의 ${feat.label} 수는 ${res.expr}개예요.`);
      }
      if (m <= 6) {
        // 2) 면·모서리·꼭짓점 수로 각기둥·각뿔 이름 고르기 (보기 4개, 중복 없음)
        const n = R(3, 10);
        const isPrism = Math.random() < 0.5;
        const feat = pick(FEATS);
        const res = calc(n, isPrism, feat.key);
        const ans = shapeName(n, isPrism);
        const kind = isPrism ? "각기둥" : "각뿔";
        const pool = [n - 2, n - 1, n + 1, n + 2, n - 3, n + 3].filter(k => k >= 3 && k <= 10 && k !== n);
        const picked = shuffle(pool).slice(0, 3).map(k => shapeName(k, isPrism));
        const choices = shuffle([ans, ...picked]);
        return {
          q: `${feat.iga} ${res.val}개인 ${kind}의 이름은 무엇일까요?`,
          type: "choice",
          ans,
          choices,
          why: `${kind}의 ${feat.label} 수는 ${res.rule}이므로 ${res.rev} → ${ans}이에요.`
        };
      }
      // 3) 겨냥도 인라인 SVG(삼·사·오·육각기둥/각뿔)를 보고 이름 또는 면·모서리·꼭짓점 수 묻기
      const n = R(3, 6);
      const isPrism = Math.random() < 0.5;
      const svg = solidSVG(n, isPrism);
      const nm = shapeName(n, isPrism);
      if (Math.random() < 0.5) {
        const others = shuffle([3, 4, 5, 6].filter(k => k !== n)).slice(0, 2).map(k => shapeName(k, isPrism));
        const opp = shapeName(n, !isPrism);
        const choices = shuffle([nm, ...others, opp]);
        const why = isPrism
          ? `밑면이 ${PNAME[n]}각형이고 서로 평행한 밑면이 2개이므로 ${nm}이에요.`
          : `밑면이 ${PNAME[n]}각형이고 옆면이 모두 삼각형으로 한 꼭짓점에 모이므로 ${nm}이에요.`;
        return {
          q: `${svg}그림과 같은 입체도형의 이름은 무엇일까요?`,
          type: "choice",
          ans: nm,
          choices,
          why
        };
      }
      const feat = pick(FEATS);
      const res = calc(n, isPrism, feat.key);
      return num(
        `${svg}그림과 같은 입체도형의 ${feat.eun} 모두 몇 개일까요?`,
        res.val,
        `밑면이 ${PNAME[n]}각형인 ${nm}이므로 ${feat.label} 수는 ${res.expr}개예요.`
      );
    },
    "g6-volume"() {
      const m = R(0, 9);
      if (m <= 2) {
        // 1) 직육면체의 부피
        const [w, d, h] = pickCuboidDims();
        const svg = cuboidSVG(w, d, h);
        const ans = w * d * h;
        return num(
          `${svg}직육면체의 부피는 몇 cm³일까요?`,
          ans,
          `직육면체의 부피는 가로 × 세로 × 높이예요. ${w} × ${d} × ${h} = ${ans} cm³예요.`
        );
      }
      if (m === 3) {
        // 2) 정육면체의 부피
        const s = R(2, 12);
        const svg = cuboidSVG(s, s, s);
        const ans = s * s * s;
        return num(
          `${svg}정육면체의 부피는 몇 cm³일까요?`,
          ans,
          `정육면체의 부피는 한 모서리 × 한 모서리 × 한 모서리예요. ${s} × ${s} × ${s} = ${ans} cm³예요.`
        );
      }
      if (m <= 6) {
        // 3) 직육면체의 겉넓이
        const [w, d, h] = pickCuboidDims();
        const svg = cuboidSVG(w, d, h);
        const a1 = w * d, a2 = d * h, a3 = w * h;
        const ans = (a1 + a2 + a3) * 2;
        return num(
          `${svg}직육면체의 겉넓이는 몇 cm²일까요?`,
          ans,
          `직육면체의 겉넓이는 (가로×세로 + 세로×높이 + 가로×높이) × 2예요. (${a1} + ${a2} + ${a3}) × 2 = ${a1 + a2 + a3} × 2 = ${ans} cm²예요.`
        );
      }
      if (m === 7) {
        // 4) 정육면체의 겉넓이
        const s = R(2, 12);
        const svg = cuboidSVG(s, s, s);
        const face = s * s;
        const ans = face * 6;
        return num(
          `${svg}정육면체의 겉넓이는 몇 cm²일까요?`,
          ans,
          `정육면체의 겉넓이는 한 면의 넓이 × 6이에요. (${s} × ${s}) × 6 = ${face} × 6 = ${ans} cm²예요.`
        );
      }
      // 5) 부피가 주어지고 빠진 한 모서리의 길이 구하기 (□ cm)
      const [w, d, h] = pickCuboidDims();
      const vol = w * d * h;
      const hide = pick(["w", "d", "h"]);
      const ans = hide === "w" ? w : hide === "d" ? d : h;
      const [k1, k2] = hide === "w" ? [d, h] : hide === "d" ? [w, h] : [w, d];
      const svg = cuboidSVG(w, d, h, { hide });
      return num(
        `${svg}직육면체의 부피가 ${vol} cm³일 때, □에 알맞은 수는 얼마일까요?`,
        ans,
        `부피 = 가로 × 세로 × 높이이므로 ${vol} ÷ (${k1} × ${k2}) = ${vol} ÷ ${k1 * k2} = ${j(ans, "이에요")}.`
      );
    },
    "g6-blocks"() {
      const m = R(0, 9);
      const mode = m <= 4 ? "total" : m <= 7 ? "floor" : "first";
      const floor = mode === "floor" ? pick([2, 3]) : 1;

      // 2×2 ~ 3×3 안에서 연결된 위에서 본 모양 격자 만들기
      const dims = mode === "first" ? [[2, 3], [3, 2], [3, 3]] : [[2, 2], [2, 3], [3, 2], [3, 3]];
      const [rows, cols] = pick(dims);
      const maxCells = rows * cols;
      const minCells = rows === 2 && cols === 2 ? 3 : 4;
      const target = mode === "first" ? R(minCells, maxCells - 1) : R(minCells, Math.min(maxCells, 7));

      const cells = [[R(0, rows - 1), R(0, cols - 1)]];
      const hasCell = (r, c) => cells.some(([x, y]) => x === r && y === c);
      while (cells.length < target) {
        const frontier = [];
        for (const [r, c] of cells) {
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !hasCell(nr, nc) && !frontier.some(([x, y]) => x === nr && y === nc)) {
              frontier.push([nr, nc]);
            }
          }
        }
        cells.push(pick(frontier));
      }

      // 빈 외곽 행·열을 정리하고 위→아래, 왼→오른쪽 순서로 정렬
      const minR = Math.min(...cells.map(p => p[0])), maxR = Math.max(...cells.map(p => p[0]));
      const minC = Math.min(...cells.map(p => p[1])), maxC = Math.max(...cells.map(p => p[1]));
      const gRows = maxR - minR + 1, gCols = maxC - minC + 1;
      const sorted = cells.map(([r, c]) => [r - minR, c - minC]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

      let vals;
      do {
        vals = sorted.map(() => R(1, 4));
      } while (
        mode === "floor" &&
        (!vals.some(v => v >= floor) || !vals.some(v => v < floor))
      );

      // 위에서 본 모양 인라인 SVG (빈 칸은 그리지 않고, 채운 칸에만 개수 표시)
      const sz = 42, padX = 14, padTop = 12;
      const vw = gCols * sz + padX * 2;
      const vh = gRows * sz + padTop + 26;
      const rects = sorted.map(([r, c], i) => {
        const x = padX + c * sz, y = padTop + r * sz;
        return (
          `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2" stroke-linejoin="round"/>` +
          `<text x="${x + sz / 2}" y="${y + sz / 2}" font-size="18" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${vals[i]}</text>`
        );
      }).join("");
      const frontLbl = `<text x="${vw / 2}" y="${padTop + gRows * sz + 17}" font-size="12" font-weight="700" fill="#5F6B7A" text-anchor="middle">앞</text>`;
      const svg = `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="쌓기나무를 위에서 본 모양 그림">${rects}${frontLbl}</svg>`;

      if (mode === "total") {
        const ans = vals.reduce((s, v) => s + v, 0);
        return num(
          `${svg}위에서 본 모양에 각 자리에 쌓은 쌓기나무의 개수를 적은 그림이에요. 쌓기나무는 모두 몇 개일까요?`,
          ans,
          `각 자리의 쌓기나무 개수를 모두 더해요. ${vals.join(" + ")} = ${ans}개예요.`
        );
      }
      if (mode === "floor") {
        const hits = vals.filter(v => v >= floor);
        const ans = hits.length;
        return num(
          `${svg}위에서 본 모양에 각 자리에 쌓은 쌓기나무의 개수를 적은 그림이에요. ${floor}층에 있는 쌓기나무는 몇 개일까요?`,
          ans,
          `${floor} 이상이 적힌 칸이 ${ans}칸(${hits.join(", ")})이므로 ${floor}층에 있는 쌓기나무는 ${ans}개예요.`
        );
      }
      const ans = vals.length;
      return num(
        `${svg}위에서 본 모양에 각 자리에 쌓은 쌓기나무의 개수를 적은 그림이에요. 1층에 있는 쌓기나무는 몇 개일까요?`,
        ans,
        `위에서 본 모양에서 숫자가 적힌 칸이 모두 ${ans}칸이므로 1층에 있는 쌓기나무는 ${ans}개예요.`
      );
    },
    "g6-circle"() {
      const circleSVG = (len, mode, hideLen) => {
        const vw = 200, vh = 152, cx = 100, cy = 76, rad = 56;
        const lbl = hideLen ? "□ cm" : `${len} cm`;
        const line = mode === "r"
          ? `<line x1="${cx}" y1="${cy}" x2="${cx + rad}" y2="${cy}" stroke="#1B2433" stroke-width="2.1"/>`
          : `<line x1="${cx - rad}" y1="${cy}" x2="${cx + rad}" y2="${cy}" stroke="#1B2433" stroke-width="2.1"/>`;
        const tx = mode === "r" ? cx + rad / 2 : cx;
        const ty = mode === "r" ? cy - 11 : cy - 12;
        const aria = mode === "r" ? "반지름이 표시된 원 그림" : "지름이 표시된 원 그림";
        return (
          `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${aria}">` +
          `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2"/>` +
          `${line}` +
          `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#1B2433"/>` +
          `<text x="${tx}" y="${ty}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${lbl}</text>` +
          `</svg>`
        );
      };

      const m = R(0, 9);
      if (m <= 3) {
        // 1) 원주 구하기 = 지름 × 3.14 (type dec)
        if (Math.random() < 0.55) {
          const d = R(2, 15);
          const ans = Math.round(d * 314) / 100;
          const svg = circleSVG(d, "d", false);
          return {
            q: `${svg}지름이 ${d} cm인 원의 원주는 몇 cm일까요? (원주율은 3.14로 계산해요.)`,
            type: "dec",
            ans,
            why: `지름 × 3.14 = ${d} × 3.14 = ${dec(ans)} cm예요.`
          };
        }
        const r = R(2, 15);
        const d = r * 2;
        const ans = Math.round(d * 314) / 100;
        const svg = circleSVG(r, "r", false);
        return {
          q: `${svg}반지름이 ${r} cm인 원의 원주는 몇 cm일까요? (원주율은 3.14로 계산해요.)`,
          type: "dec",
          ans,
          why: `지름은 ${r} × 2 = ${d} cm예요. 지름 × 3.14 = ${d} × 3.14 = ${dec(ans)} cm예요.`
        };
      }
      if (m <= 7) {
        // 2) 원의 넓이 구하기 = 반지름 × 반지름 × 3.14 (type dec)
        if (Math.random() < 0.7) {
          const r = R(2, 15);
          const ans = Math.round(r * r * 314) / 100;
          const svg = circleSVG(r, "r", false);
          return {
            q: `${svg}반지름이 ${r} cm인 원의 넓이는 몇 cm²일까요? (원주율은 3.14로 계산해요.)`,
            type: "dec",
            ans,
            why: `반지름 × 반지름 × 3.14 = ${r} × ${r} × 3.14 = ${r * r} × 3.14 = ${dec(ans)} cm²예요.`
          };
        }
        const r = R(2, 7);
        const d = r * 2;
        const ans = Math.round(r * r * 314) / 100;
        const svg = circleSVG(d, "d", false);
        return {
          q: `${svg}지름이 ${d} cm인 원의 넓이는 몇 cm²일까요? (원주율은 3.14로 계산해요.)`,
          type: "dec",
          ans,
          why: `반지름은 ${d} ÷ 2 = ${r} cm예요. 반지름 × 반지름 × 3.14 = ${r} × ${r} × 3.14 = ${dec(ans)} cm²예요.`
        };
      }
      // 3) 원주가 주어지고 지름 구하기 (type num)
      const d = R(2, 15);
      const circ = Math.round(d * 314) / 100;
      const svg = circleSVG(d, "d", true);
      return num(
        `${svg}원주가 ${dec(circ)} cm인 원의 지름(□)은 몇 cm일까요? (원주율은 3.14로 계산해요.)`,
        d,
        `지름 = 원주 ÷ 3.14 = ${dec(circ)} ÷ 3.14 = ${d} cm예요.`
      );
    },
    "g6-solid"() {
      const wrap = (vw, vh, aria, inner) =>
        `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${aria}">${inner}</svg>`;
      const cylSVG = () => wrap(200, 152, "입체도형 겨냥도 그림",
        `<path d="M 52 34 L 52 118 A 48 16 0 0 0 148 118 L 148 34 Z" fill="#EEF4FF"/>` +
        `<ellipse cx="100" cy="34" rx="48" ry="16" fill="#F7FAFF" stroke="#1B2433" stroke-width="2.1"/>` +
        `<path d="M 52 118 A 48 16 0 0 1 148 118" fill="none" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>` +
        `<path d="M 52 34 L 52 118 A 48 16 0 0 0 148 118 L 148 34" fill="none" stroke="#1B2433" stroke-width="2.1"/>`
      );
      const coneSVG = (part) => {
        let mark = "";
        if (part === "height") {
          mark =
            `<line x1="100" y1="18" x2="100" y2="122" stroke="#1D4ED8" stroke-width="3" stroke-dasharray="5 3"/>` +
            `<line x1="100" y1="122" x2="152" y2="122" stroke="#4A566B" stroke-width="1.4" stroke-dasharray="3 3"/>` +
            `<path d="M 109 122 L 109 113 L 100 113" fill="none" stroke="#1D4ED8" stroke-width="1.6"/>` +
            `<circle cx="100" cy="18" r="3.2" fill="#1D4ED8"/><circle cx="100" cy="122" r="3.2" fill="#1D4ED8"/>` +
            `<text x="86" y="76" font-size="14" font-weight="900" fill="#1D4ED8" text-anchor="middle">㉠</text>`;
        } else if (part === "slant") {
          mark =
            `<line x1="100" y1="18" x2="152" y2="122" stroke="#1D4ED8" stroke-width="3.4"/>` +
            `<circle cx="100" cy="18" r="3.2" fill="#1D4ED8"/><circle cx="152" cy="122" r="3.2" fill="#1D4ED8"/>` +
            `<text x="142" y="66" font-size="14" font-weight="900" fill="#1D4ED8" text-anchor="middle">㉠</text>`;
        } else if (part === "radius") {
          mark =
            `<line x1="100" y1="122" x2="152" y2="122" stroke="#1D4ED8" stroke-width="3.2"/>` +
            `<circle cx="100" cy="122" r="3.2" fill="#1D4ED8"/><circle cx="152" cy="122" r="3.2" fill="#1D4ED8"/>` +
            `<text x="126" y="112" font-size="14" font-weight="900" fill="#1D4ED8" text-anchor="middle">㉠</text>`;
        }
        return wrap(200, 152, part ? "원뿔의 구성 요소 그림" : "입체도형 겨냥도 그림",
          `<path d="M 100 18 L 48 122 A 52 17 0 0 0 152 122 Z" fill="#EEF4FF"/>` +
          `<path d="M 48 122 A 52 17 0 0 1 152 122" fill="none" stroke="#4A566B" stroke-width="1.6" stroke-dasharray="4 3"/>` +
          `<path d="M 48 122 A 52 17 0 0 0 152 122" fill="none" stroke="#1B2433" stroke-width="2.1"/>` +
          `<line x1="100" y1="18" x2="48" y2="122" stroke="#1B2433" stroke-width="2.1"/>` +
          `<line x1="100" y1="18" x2="152" y2="122" stroke="#1B2433" stroke-width="2.1"/>` +
          mark
        );
      };
      const sphereSVG = (len, mode) => {
        let extra = "";
        if (mode === "r") {
          extra =
            `<line x1="100" y1="76" x2="154" y2="76" stroke="#1B2433" stroke-width="2.2"/>` +
            `<circle cx="100" cy="76" r="3.2" fill="#1B2433"/>` +
            `<text x="127" y="65" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${len} cm</text>`;
        } else if (mode === "d") {
          extra =
            `<line x1="46" y1="76" x2="154" y2="76" stroke="#1B2433" stroke-width="2.2"/>` +
            `<circle cx="100" cy="76" r="3.2" fill="#1B2433"/>` +
            `<text x="100" y="65" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle">${len} cm</text>`;
        }
        return wrap(200, 152, mode ? "구의 반지름과 지름 그림" : "입체도형 겨냥도 그림",
          `<circle cx="100" cy="76" r="54" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.2"/>` +
          `<path d="M 46 76 A 54 17 0 0 1 154 76" fill="none" stroke="#4A566B" stroke-width="1.5" stroke-dasharray="4 3"/>` +
          `<path d="M 46 76 A 54 17 0 0 0 154 76" fill="none" stroke="#4A566B" stroke-width="1.6"/>` +
          extra
        );
      };
      const cylNetSVG = (circLbl, circMode, hLbl, askWidth) => {
        const cr = 21, cx1 = 104, cy1 = 31, cx2 = 160, cy2 = 143;
        const rx = 56, ry = 52, rw = 152, rh = 70;
        const cLine = circMode === "r"
          ? `<line x1="${cx1}" y1="${cy1}" x2="${cx1 + cr}" y2="${cy1}" stroke="#1B2433" stroke-width="1.9"/>`
          : `<line x1="${cx1 - cr}" y1="${cy1}" x2="${cx1 + cr}" y2="${cy1}" stroke="#1B2433" stroke-width="1.9"/>`;
        const wDim = askWidth
          ? `<line x1="${rx + 4}" y1="${ry + rh / 2}" x2="${rx + rw - 4}" y2="${ry + rh / 2}" stroke="#4A566B" stroke-width="1.4" stroke-dasharray="4 3"/>` +
            `<line x1="${rx + 4}" y1="${ry + rh / 2 - 5}" x2="${rx + 4}" y2="${ry + rh / 2 + 5}" stroke="#4A566B" stroke-width="1.5"/>` +
            `<line x1="${rx + rw - 4}" y1="${ry + rh / 2 - 5}" x2="${rx + rw - 4}" y2="${ry + rh / 2 + 5}" stroke="#4A566B" stroke-width="1.5"/>` +
            `<rect x="${rx + rw / 2 - 26}" y="${ry + rh / 2 - 11}" width="52" height="22" rx="4" fill="#EEF4FF"/>` +
            `<text x="${rx + rw / 2}" y="${ry + rh / 2}" font-size="13.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">□ cm</text>`
          : "";
        return wrap(264, 174, "원기둥의 전개도 그림",
          `<circle cx="${cx1}" cy="${cy1}" r="${cr}" fill="#F7FAFF" stroke="#1B2433" stroke-width="2"/>` +
          `<circle cx="${cx2}" cy="${cy2}" r="${cr}" fill="#F7FAFF" stroke="#1B2433" stroke-width="2"/>` +
          `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#EEF4FF" stroke="#1B2433" stroke-width="2.1"/>` +
          cLine +
          `<circle cx="${cx1}" cy="${cy1}" r="2.6" fill="#1B2433"/>` +
          `<text x="${cx1 + cr + 8}" y="${cy1}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="start" dominant-baseline="central">${circLbl}</text>` +
          `<text x="${rx - 8}" y="${ry + rh / 2}" font-size="13" font-weight="800" fill="#1B2433" text-anchor="end" dominant-baseline="central">${hLbl}</text>` +
          wDim
        );
      };

      const m = R(0, 9);
      if (m <= 2) {
        // 1) 원기둥·원뿔·구 겨냥도 보고 이름 고르기
        const it = pick([
          { name: "원기둥", svg: cylSVG(), why: "위와 아래에 있는 두 밑면이 서로 평행하고 합동인 원이고 옆면이 굽은 면이므로 원기둥이에요." },
          { name: "원뿔", svg: coneSVG(""), why: "밑면이 원이고 옆면이 굽은 면으로 뾰족한 꼭짓점이 하나 있는 입체도형이므로 원뿔이에요." },
          { name: "구", svg: sphereSVG(0, ""), why: "어느 방향에서 보아도 원 모양으로 둥근 입체도형이므로 구예요." }
        ]);
        const extra = pick(["각기둥", "각뿔"]);
        return {
          q: `${it.svg}그림과 같은 입체도형의 이름은 무엇일까요?`,
          type: "choice",
          ans: it.name,
          choices: shuffle(["원기둥", "원뿔", "구", extra]),
          why: it.why
        };
      }
      if (m <= 6) {
        // 2) 원기둥 전개도에서 옆면의 가로 길이(= 밑면의 원주) 또는 세로 길이(= 높이) 구하기
        if (Math.random() < 0.78) {
          const h = R(4, 15);
          if (Math.random() < 0.55) {
            const r = R(2, 9);
            const d = r * 2;
            const ans = Math.round(d * 314) / 100;
            const svg = cylNetSVG(`${r} cm`, "r", `${h} cm`, true);
            return {
              q: `${svg}밑면의 반지름이 ${r} cm, 높이가 ${h} cm인 원기둥의 전개도예요. 옆면의 가로 길이(□)는 몇 cm일까요? (원주율은 3.14로 계산해요.)`,
              type: "dec",
              ans,
              why: `옆면의 가로는 밑면의 원주와 같아요. ${r} × 2 × 3.14 = ${d} × 3.14 = ${dec(ans)} cm예요.`
            };
          }
          const d = R(3, 14);
          const ans = Math.round(d * 314) / 100;
          const svg = cylNetSVG(`${d} cm`, "d", `${h} cm`, true);
          return {
            q: `${svg}밑면의 지름이 ${d} cm, 높이가 ${h} cm인 원기둥의 전개도예요. 옆면의 가로 길이(□)는 몇 cm일까요? (원주율은 3.14로 계산해요.)`,
            type: "dec",
            ans,
            why: `옆면의 가로는 밑면의 원주와 같아요. 지름 × 3.14 = ${d} × 3.14 = ${dec(ans)} cm예요.`
          };
        }
        const r = R(2, 8), h = R(5, 16);
        const svg = cylNetSVG(`${r} cm`, "r", "□ cm", false);
        return num(
          `${svg}밑면의 반지름이 ${r} cm, 높이가 ${h} cm인 원기둥의 전개도예요. 옆면의 세로 길이(□)는 몇 cm일까요?`,
          h,
          `원기둥 전개도에서 옆면의 세로는 원기둥의 높이와 같으므로 ${h} cm예요.`
        );
      }
      if (m <= 8) {
        // 3-a) 원뿔의 높이·모선·밑면의 반지름 고르기
        const it = pick([
          { part: "height", ans: "높이", why: "원뿔의 꼭짓점에서 밑면에 수직인 선분의 길이를 '높이'라고 해요." },
          { part: "slant", ans: "모선", why: "원뿔의 꼭짓점과 밑면인 원의 둘레의 한 점을 이은 선분을 '모선'이라고 해요." },
          { part: "radius", ans: "밑면의 반지름", why: "밑면인 원의 중심과 원 위의 한 점을 이은 선분은 '밑면의 반지름'이에요." }
        ]);
        return {
          q: `${coneSVG(it.part)}원뿔에서 굵게 표시한 선분 ㉠은 무엇을 나타내나요?`,
          type: "choice",
          ans: it.ans,
          choices: shuffle(["높이", "모선", "밑면의 반지름", "밑면의 지름"]),
          why: it.why
        };
      }
      // 3-b) 구의 반지름 ↔ 지름 구하기
      const r = R(2, 18);
      if (Math.random() < 0.55) {
        return num(
          `${sphereSVG(r, "r")}반지름이 ${r} cm인 구의 지름은 몇 cm일까요?`,
          r * 2,
          `구의 지름은 반지름의 2배예요. ${r} × 2 = ${r * 2} cm예요.`
        );
      }
      return num(
        `${sphereSVG(r * 2, "d")}지름이 ${r * 2} cm인 구의 반지름은 몇 cm일까요?`,
        r,
        `구의 반지름은 지름의 반이에요. ${r * 2} ÷ 2 = ${r} cm예요.`
      );
    },
    "g6-graph"() {
      const THEMES = [
        { title: "좋아하는 운동", items: ["축구", "피구", "수영", "농구", "기타"] },
        { title: "좋아하는 과목", items: ["수학", "체육", "미술", "음악", "기타"] },
        { title: "좋아하는 과일", items: ["딸기", "사과", "포도", "귤", "기타"] },
        { title: "방과 후 활동", items: ["독서", "운동", "그림", "악기", "기타"] },
        { title: "읽고 싶은 책", items: ["동화", "만화", "과학", "역사", "기타"] }
      ];
      const COLS = ["#DCEBFF", "#D7F3DF", "#FFF0C2", "#FDE0DC", "#E9E1FC"];
      const theme = pick(THEMES);
      const isPie = Math.random() < 0.5;
      const gName = isPie ? "원그래프" : "띠그래프";

      // 띠그래프 SVG (좁은 칸은 아래로 선을 빼서 겹치지 않게 표시)
      const stripSVG = (title, data, hideIdx) => {
        const vw = 320, x0 = 20, sw = 280, sy = 44, sh = 44;
        const ticks = [0, 20, 40, 60, 80, 100].map(v => {
          const x = +(x0 + (sw * v) / 100).toFixed(1);
          return `<line x1="${x}" y1="${sy - 5}" x2="${x}" y2="${sy}" stroke="#64748B" stroke-width="1.2"/>` +
            `<text x="${x}" y="${sy - 9}" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="middle">${v}</text>`;
        }).join("");
        let acc = 0, segs = "", inLabels = "";
        const outs = [];
        data.forEach((it, i) => {
          const x = +(x0 + (sw * acc) / 100).toFixed(1);
          const w = +(sw * it.pct / 100).toFixed(1);
          const mx = +(x + w / 2).toFixed(1);
          acc += it.pct;
          const pTxt = i === hideIdx ? "□%" : `${it.pct}%`;
          segs += `<rect x="${x}" y="${sy}" width="${w}" height="${sh}" fill="${COLS[i % COLS.length]}" stroke="#1B2433" stroke-width="1.6"/>`;
          const needW = Math.max(it.name.length * 11, pTxt.length * 7.4) + 8;
          if (w >= needW) {
            inLabels +=
              `<text x="${mx}" y="${sy + 16}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${it.name}</text>` +
              `<text x="${mx}" y="${sy + 31}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${pTxt}</text>`;
          } else {
            outs.push({ mx, txt: `${it.name} ${pTxt}` });
          }
        });
        let outSvg = "", vh = 102;
        if (outs.length) {
          // 바깥 라벨이 서로 겹치지 않도록 행별 끝 좌표를 추적해 배치
          const rowEnds = [-999, -999, -999];
          let maxRow = 0;
          outs.forEach(o => {
            const estW = o.txt.length * 10.5 + 10;
            const lx = Math.max(estW / 2 + 4, Math.min(vw - estW / 2 - 4, o.mx));
            const x1 = lx - estW / 2, x2 = lx + estW / 2;
            let row = 0;
            while (row < rowEnds.length - 1 && x1 < rowEnds[row] + 6) row++;
            rowEnds[row] = Math.max(rowEnds[row], x2);
            if (row > maxRow) maxRow = row;
            const ly = sy + sh + 20 + row * 19;
            outSvg +=
              `<circle cx="${o.mx}" cy="${sy + sh - 2}" r="2.2" fill="#1B2433"/>` +
              `<polyline points="${o.mx},${sy + sh} ${o.mx},${ly - 7} ${lx},${ly - 7}" fill="none" stroke="#4A566B" stroke-width="1.3"/>` +
              `<text x="${lx}" y="${ly + 3}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle">${o.txt}</text>`;
          });
          vh = sy + sh + 28 + maxRow * 19;
        }
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${title} 띠그래프 그림">` +
          `<text x="${vw / 2}" y="15" font-size="13" font-weight="900" fill="#1B2433" text-anchor="middle">${title} (%)</text>` +
          `${ticks}${segs}${inLabels}${outSvg}</svg>`;
      };

      // 원그래프 SVG (12시 방향 0에서 시계 방향, 좁은 부채꼴은 바깥 지시선으로 표시)
      const pieSVG = (title, data, hideIdx) => {
        const vw = 316, vh = 208, cx = 158, cy = 112, rad = 62;
        const pt = (ang, r) => [+(cx + r * Math.cos(ang)).toFixed(1), +(cy + r * Math.sin(ang)).toFixed(1)];
        let acc = 0, wedges = "", inLabels = "";
        const leftOuts = [], rightOuts = [];
        data.forEach((it, i) => {
          const a0 = -Math.PI / 2 + (acc / 100) * Math.PI * 2;
          const a1 = -Math.PI / 2 + ((acc + it.pct) / 100) * Math.PI * 2;
          const mid = (a0 + a1) / 2;
          acc += it.pct;
          const [x1, y1] = pt(a0, rad), [x2, y2] = pt(a1, rad);
          const large = it.pct > 50 ? 1 : 0;
          wedges += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${rad} ${rad} 0 ${large} 1 ${x2} ${y2} Z" fill="${COLS[i % COLS.length]}" stroke="#1B2433" stroke-width="1.6" stroke-linejoin="round"/>`;
          const pTxt = i === hideIdx ? "□%" : `${it.pct}%`;
          const insideOk = it.pct >= 15 && (it.name.length <= 2 || it.pct >= 20);
          if (insideOk) {
            const [lx, ly] = pt(mid, it.pct >= 30 ? rad * 0.56 : rad * 0.64);
            inLabels +=
              `<text x="${lx}" y="${(ly - 6.5).toFixed(1)}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${it.name}</text>` +
              `<text x="${lx}" y="${(ly + 7.5).toFixed(1)}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="middle" dominant-baseline="central">${pTxt}</text>`;
          } else {
            const [sx, sy] = pt(mid, rad * 0.84);
            const [ex, ey] = pt(mid, rad + 15);
            const isRight = Math.cos(mid) >= -0.05;
            (isRight ? rightOuts : leftOuts).push({ sx, sy, ex, ey, y: ey, txt: `${it.name} ${pTxt}` });
          }
        });
        // 좌·우 바깥 지시선 라벨 간 최소 세로 간격(16px) 확보 및 경계 유지
        const layoutSide = (arr, isRight) => {
          arr.sort((a, b) => a.y - b.y);
          for (let i = 0; i < arr.length; i++) {
            arr[i].y = Math.max(36, Math.min(vh - 14, arr[i].y));
            if (i > 0 && arr[i].y - arr[i - 1].y < 17) arr[i].y = arr[i - 1].y + 17;
          }
          for (let i = arr.length - 1; i >= 0; i--) {
            if (arr[i].y > vh - 12) arr[i].y = vh - 12;
            if (i < arr.length - 1 && arr[i + 1].y - arr[i].y < 17) arr[i].y = arr[i + 1].y - 17;
          }
          return arr.map(o => {
            const tx = isRight ? cx + rad + 22 : cx - rad - 22;
            const anchor = isRight ? "start" : "end";
            const ty = +o.y.toFixed(1);
            return (
              `<polyline points="${o.sx},${o.sy} ${o.ex},${ty} ${isRight ? tx - 3 : tx + 3},${ty}" fill="none" stroke="#4A566B" stroke-width="1.3"/>` +
              `<text x="${tx}" y="${ty}" font-size="11.5" font-weight="800" fill="#1B2433" text-anchor="${anchor}" dominant-baseline="central">${o.txt}</text>`
            );
          }).join("");
        };
        const outSvg = layoutSide(rightOuts, true) + layoutSide(leftOuts, false);
        const rim =
          `<text x="${cx}" y="${cy - rad - 7}" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="middle">0</text>` +
          `<text x="${cx + rad + 9}" y="${cy}" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="start" dominant-baseline="central">25</text>` +
          `<text x="${cx}" y="${cy + rad + 13}" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="middle">50</text>` +
          `<text x="${cx - rad - 9}" y="${cy}" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="end" dominant-baseline="central">75</text>`;
        return `<svg viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}" style="display:block;margin:0 auto 8px;width:${vw}px!important;max-width:100%!important;height:auto!important" role="img" aria-label="${title} 원그래프 그림">` +
          `<text x="${cx}" y="15" font-size="13" font-weight="900" fill="#1B2433" text-anchor="middle">${title} (%)</text>` +
          `${wedges}${rim}${inLabels}${outSvg}</svg>`;
      };

      const drawGraph = (data, hideIdx) => (isPie ? pieSVG(theme.title, data, hideIdx) : stripSVG(theme.title, data, hideIdx));
      const makeItems = pcts => {
        const k = pcts.length;
        const pool = shuffle(theme.items.slice(0, 4));
        const names = k === 5 ? [...pool, "기타"] : k === 4 ? [...pool.slice(0, 3), "기타"] : pool.slice(0, 3);
        return pcts.map((pct, i) => ({ name: names[i], pct }));
      };

      const m = R(0, 9);
      if (m <= 3) {
        // 1) □에 알맞은 백분율 구하기 (100 - 나머지 합)
        const splits = [
          [45, 35, 20], [50, 30, 20], [40, 35, 25],
          [40, 25, 20, 15], [35, 30, 20, 15], [45, 25, 20, 10], [40, 30, 20, 10], [35, 25, 25, 15],
          [35, 25, 20, 15, 5], [30, 25, 20, 15, 10], [40, 20, 15, 15, 10], [35, 25, 15, 15, 10]
        ];
        const data = makeItems(pick(splits));
        const hideIdx = R(0, data.length - 1);
        const target = data[hideIdx];
        const others = data.filter((_, i) => i !== hideIdx).map(d => d.pct);
        const rest = 100 - target.pct;
        const svg = drawGraph(data, hideIdx);
        return num(
          `${svg}${j(theme.title, "을를")} 조사하여 나타낸 ${gName}예요. ${target.name}의 백분율(□)은 몇 %일까요?`,
          target.pct,
          `백분율의 합은 100%예요. 100 − (${others.join(" + ")}) = 100 − ${rest} = ${target.pct}%예요.`
        );
      }
      if (m <= 7) {
        // 2) 전체 학생 수가 주어질 때 어떤 항목의 학생 수 구하기 (정확히 나누어떨어짐)
        const splits = [
          [50, 30, 20], [45, 35, 20],
          [40, 25, 20, 15], [35, 30, 25, 10], [45, 25, 20, 10], [40, 30, 20, 10],
          [35, 25, 20, 15, 5], [30, 25, 20, 15, 10], [40, 20, 15, 15, 10]
        ];
        const data = makeItems(pick(splits));
        const total = pick([20, 40, 60, 80, 100, 120, 160, 200]);
        const idx = R(0, data.length - 1);
        const target = data[idx];
        const ans = (total * target.pct) / 100;
        const svg = drawGraph(data, -1);
        return num(
          `${svg}전체 학생 ${total}명을 대상으로 ${j(theme.title, "을를")} 조사한 ${gName}예요. ${j(target.name, "을를")} 고른 학생은 몇 명일까요?`,
          ans,
          `전체 ${total}명의 ${target.pct}%이므로 ${total} × ${target.pct} ÷ 100 = ${ans}명이에요.`
        );
      }
      // 3) 가장 많은 항목이 두 번째로 많은 항목의 몇 배인지 구하기 (나누어떨어지고 1·2등 유일)
      const ratioSplits = [
        [60, 30, 10],
        [50, 25, 15, 10],
        [50, 25, 20, 5],
        [40, 20, 15, 15, 10],
        [50, 25, 10, 10, 5],
        [60, 20, 15, 5],
        [60, 20, 10, 10],
        [60, 20, 10, 5, 5],
        [60, 15, 10, 10, 5]
      ];
      const data = makeItems(pick(ratioSplits));
      const p1 = data[0].pct, p2 = data[1].pct;
      const ans = p1 / p2;
      const svg = drawGraph(data, -1);
      return num(
        `${svg}${j(theme.title, "을를")} 조사하여 나타낸 ${gName}예요. 가장 많은 항목(${data[0].name})은 두 번째로 많은 항목(${data[1].name})의 몇 배일까요?`,
        ans,
        `가장 많은 항목은 ${p1}%, 두 번째로 많은 항목은 ${p2}%예요. ${p1} ÷ ${p2} = ${ans}배예요.`
      );
    }
  };

  // 정답 확인: v = 입력값 { a } / { w, n, d } / { q, r } / { c }
  function check(p, v) {
    if (p.type === "num") return +v.a === p.ans;
    if (p.type === "dec") return Math.abs(parseFloat(v.a) - p.ans) < 1e-9;
    if (p.type === "qr") return +v.q === p.ans[0] && +v.r === p.ans[1];
    if (p.type === "choice") return v.c === p.ans;
    if (p.type === "frac") {
      const w = +(v.w || 0), n = +(v.n || 0), d = +(v.d || 1);
      if (!d) return false;
      if (p.reduced && (w || gcd(n, d) !== 1)) return false;
      return (w * d + n) * p.ans[1] === p.ans[0] * d;
    }
    return false;
  }
  // 정답을 보여 줄 때
  function answerHTML(p) {
    if (p.type === "frac") {
      if (p.noReduce) {
        const [n, d] = p.ans;
        if (n % d === 0) return String(n / d);
        return n > d ? M(Math.floor(n / d), n % d, d) : F(n, d);
      }
      return nice(p.ans[0], p.ans[1]);
    }
    if (p.type === "qr") return `몫 ${p.ans[0]}, 나머지 ${p.ans[1]}`;
    if (p.type === "dec") return dec(p.ans);
    return String(p.type === "num" ? com(p.ans) : p.ans);
  }

  window.SUHAK_GEN = { G, check, answerHTML, util: { R, pick, shuffle, gcd, lcm, com, dec, F, M, j, B, eq, num, frac } };
})();
