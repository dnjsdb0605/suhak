/* 1you 수학교실 — 내 캐릭터 (4종 × 8단계 인라인 SVG + 성장 화면)
   window.SUHAK_HERO = { list, byId, has, LEVELS, score, levelOf, progress, unlockText, stageTitle, svg, renderPage, homeCardHTML, practiceResultHTML } */
(() => {
  const INK = "#1B2433";
  const LEVELS = [0, 30, 100, 200, 350, 550, 800, 1200];

  const HEROES = [
    {
      id: "rabbit",
      name: "토끼 마법사",
      desc: "반짝이는 별 마법으로 수학 문제를 척척 풀어요.",
      accent: "#4285F4",
      soft: "#E3EDFE",
      titles: ["기본 모습", "나무 지팡이", "마법사 로브", "고깔모자", "별 지팡이", "마법 망토", "밤하늘 수정 지팡이", "황금 대마법사"],
      unlocks: [
        "토끼 마법사와 함께 시작해요",
        "나무 지팡이를 얻었어요",
        "마법사 로브를 얻었어요",
        "마법사 고깔모자를 얻었어요",
        "반짝이는 별 지팡이를 얻었어요",
        "마법 망토와 화려한 로브를 얻었어요",
        "보라색 밤하늘 로브와 빛나는 수정 별 지팡이를 얻었어요",
        "황금빛 대마법사가 되었어요"
      ]
    },
    {
      id: "cat",
      name: "고양이 기사",
      desc: "용감하게 도전해서 어떤 문제든 멋지게 지켜 내요.",
      accent: "#EA4335",
      soft: "#FDE6E4",
      titles: ["기본 모습", "나무칼", "가죽 갑옷", "기사 투구", "은빛 칼과 방패", "기사 망토", "푸른빛 전설 검과 갑옷", "황금 전설 기사"],
      unlocks: [
        "고양이 기사와 함께 시작해요",
        "나무칼을 얻었어요",
        "기사 가죽 갑옷을 얻었어요",
        "기사 투구를 얻었어요",
        "은빛 칼과 방패를 얻었어요",
        "기사 망토와 빛나는 갑옷을 얻었어요",
        "파란빛 은갑옷·망토와 푸르게 빛나는 검, 금 테두리 방패를 얻었어요",
        "황금빛 전설 기사가 되었어요"
      ]
    },
    {
      id: "bear",
      name: "곰 탐험가",
      desc: "차근차근 단서를 찾아 숨겨진 규칙을 발견해요.",
      accent: "#34A853",
      soft: "#E2F4E7",
      titles: ["기본 모습", "돋보기", "탐험가 조끼", "탐험 모자", "지도와 나침반", "탐험 망토", "깃털 모자와 큰 황금 나침반", "황금 위대한 탐험가"],
      unlocks: [
        "곰 탐험가와 함께 시작해요",
        "돋보기를 얻었어요",
        "탐험가 조끼를 얻었어요",
        "탐험 모자를 얻었어요",
        "보물 지도와 나침반을 얻었어요",
        "탐험 망토와 튼튼한 옷을 얻었어요",
        "짙은 남색 금 테두리 망토와 깃털 모자, 큰 황금 나침반을 얻었어요",
        "황금빛 위대한 탐험가가 되었어요"
      ]
    },
    {
      id: "fox",
      name: "여우 우주인",
      desc: "넓은 우주를 여행하듯 즐겁게 수학을 배워요.",
      accent: "#2563EB",
      soft: "#E0F2FE",
      titles: ["기본 모습", "손전등", "우주복", "우주 헬멧", "광선 손전등", "로켓 배낭", "전설 광선 손전등", "황금 은하 우주인"],
      unlocks: [
        "여우 우주인과 함께 시작해요",
        "손전등을 얻었어요",
        "멋진 우주복을 얻었어요",
        "우주 헬멧을 얻었어요",
        "광선 손전등을 얻었어요",
        "로켓 배낭과 화려한 우주복을 얻었어요",
        "짙은 남색 주황 우주복과 큰 불꽃 로켓 배낭, 굵게 빛나는 전설 광선 손전등을 얻었어요",
        "황금빛 은하 우주인이 되었어요"
      ]
    }
  ];

  const BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));
  const has = id => !!(id && BY_ID[id]);
  const byId = id => BY_ID[id] || null;

  /* ---------- 성장 점수·단계 계산 (항상 진도에서 계산) ---------- */
  function scoreParts(S) {
    const skills = (S && S.skills) || {};
    let stars = 0, correct = 0;
    for (const rec of Object.values(skills)) {
      if (!rec || typeof rec !== "object") continue;
      stars += Math.max(0, +rec.best || 0);
      correct += Math.max(0, +rec.correct || 0);
    }
    return { stars, correct, total: stars * 10 + correct };
  }
  function score(S) {
    return scoreParts(S).total;
  }
  function levelOf(sc) {
    const n = Math.max(0, Number.isFinite(+sc) ? +sc : 0);
    let lv = 1;
    for (let i = 1; i < LEVELS.length; i++) {
      if (n >= LEVELS[i]) lv = i + 1;
    }
    return lv;
  }
  function progress(sc) {
    const n = Math.max(0, Math.floor(Number.isFinite(+sc) ? +sc : 0));
    const lv = levelOf(n);
    const isMax = lv >= LEVELS.length;
    const curMin = LEVELS[lv - 1];
    const nextMin = isMax ? curMin : LEVELS[lv];
    const remain = isMax ? 0 : Math.max(0, nextMin - n);
    const pct = isMax ? 100 : Math.max(0, Math.min(100, ((n - curMin) / (nextMin - curMin)) * 100));
    return { level: lv, score: n, curMin, nextMin, remain, pct, isMax };
  }
  function stageTitle(id, lv) {
    const h = BY_ID[id];
    const idx = Math.max(0, Math.min(7, (lv || 1) - 1));
    return h ? h.titles[idx] : `${idx + 1}단계`;
  }
  function unlockText(id, lv) {
    const h = BY_ID[id];
    const idx = Math.max(0, Math.min(7, (lv || 1) - 1));
    return h ? h.unlocks[idx] : `${idx + 1}단계가 되었어요`;
  }

  /* ---------- 인라인 SVG 그리기 (viewBox 0 0 200 240) ---------- */
  let svgSeq = 0;

  function starPath(cx, cy, rOut, rIn) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? rOut : rIn;
      const x = +(cx + Math.cos(a) * r).toFixed(1);
      const y = +(cy + Math.sin(a) * r).toFixed(1);
      d += (i === 0 ? "M" : "L") + x + " " + y;
    }
    return d + "Z";
  }

  function sparkle4(cx, cy, r, fill, stroke) {
    const ir = +(r * 0.32).toFixed(1);
    const d = `M${cx} ${cy - r} L${cx + ir} ${cy - ir} L${cx + r} ${cy} L${cx + ir} ${cy + ir} L${cx} ${cy + r} L${cx - ir} ${cy + ir} L${cx - r} ${cy} L${cx - ir} ${cy - ir}Z`;
    return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"` : ""}/>`;
  }

  function drawAura(lv, p) {
    if (lv < 8) return "";
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const ang = i * 30;
      rays += `<polygon points="100,126 95,28 105,28" fill="#FDE047" opacity="0.28" transform="rotate(${ang} 100 126)"/>`;
    }
    return `<g class="hr-aura">
      <circle cx="100" cy="126" r="88" fill="url(#${p}aura)"/>
      ${rays}
      <circle cx="100" cy="126" r="72" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 8" opacity="0.55"/>
      ${sparkle4(26, 46, 10, "#FFF7CC", "#D97706")}
      ${sparkle4(174, 44, 9, "#FFF7CC", "#D97706")}
      ${sparkle4(20, 134, 8, "#FDE047", "#D97706")}
      ${sparkle4(182, 126, 8, "#FDE047", "#D97706")}
      ${sparkle4(36, 206, 7, "#FFF7CC", "#D97706")}
      ${sparkle4(168, 208, 7, "#FFF7CC", "#D97706")}
    </g>`;
  }

  function drawCapeOrPack(id, lv, p) {
    if (lv < 6) return "";
    const is7 = lv === 7;
    const g8 = lv >= 8;
    if (id === "rabbit") {
      if (is7) {
        return `<g>
          <path d="M68 150 Q42 176 40 215 Q100 228 160 215 Q158 176 132 150 Z" fill="url(#${p}nightSky)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M44 207 Q100 219 156 207" fill="none" stroke="#DDD6FE" stroke-width="4" stroke-linecap="round"/>
          ${sparkle4(56, 186, 6.5, "#FEF08A")}
          ${sparkle4(144, 186, 6.5, "#FEF08A")}
          <circle cx="52" cy="171" r="2.2" fill="#E9D5FF"/>
          <circle cx="148" cy="171" r="2.2" fill="#E9D5FF"/>
          <circle cx="62" cy="201" r="2" fill="#FEF08A"/>
          <circle cx="138" cy="201" r="2" fill="#FEF08A"/>
        </g>`;
      }
      const fill = g8 ? `url(#${p}goldDeep)` : `url(#${p}blueCape)`;
      const trim = g8 ? "#FFF3B0" : "#FBBC04";
      return `<g>
        <path d="M68 150 Q44 176 42 214 Q100 226 158 214 Q156 176 132 150 Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M46 206 Q100 218 154 206" fill="none" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>
        ${sparkle4(58, 192, 6, "#FFF7CC")}
        ${sparkle4(142, 192, 6, "#FFF7CC")}
      </g>`;
    }
    if (id === "cat") {
      if (is7) {
        return `<g>
          <path d="M68 149 L42 215 Q100 227 158 215 L132 149 Z" fill="url(#${p}knightBlue)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M46 207 Q100 219 154 207" fill="none" stroke="#FDE047" stroke-width="4.5" stroke-linecap="round"/>
        </g>`;
      }
      const fill = g8 ? `url(#${p}goldDeep)` : "#D93025";
      const trim = g8 ? "#FFF3B0" : "#FBBC04";
      return `<g>
        <path d="M68 149 L44 214 Q100 226 156 214 L132 149 Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M48 206 Q100 218 152 206" fill="none" stroke="${trim}" stroke-width="4.5" stroke-linecap="round"/>
      </g>`;
    }
    if (id === "bear") {
      if (is7) {
        return `<g>
          <rect x="52" y="150" width="96" height="58" rx="18" fill="#172554" stroke="${INK}" stroke-width="4"/>
          <path d="M66 152 Q44 180 44 215 Q100 226 156 215 Q156 180 134 152 Z" fill="url(#${p}bearNavy)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M48 207 Q100 218 152 207" fill="none" stroke="#FBBC04" stroke-width="5" stroke-linecap="round"/>
          <path d="M51 198 Q100 208 149 198" fill="none" stroke="#FDE047" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
        </g>`;
      }
      const fill = g8 ? `url(#${p}goldDeep)` : "#247A3C";
      const trim = g8 ? "#FFF3B0" : "#F2C96B";
      return `<g>
        <rect x="52" y="150" width="96" height="58" rx="18" fill="${g8 ? "#B45309" : "#7C4D2B"}" stroke="${INK}" stroke-width="4"/>
        <path d="M66 152 Q46 180 46 214 Q100 224 154 214 Q154 180 134 152 Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M50 206 Q100 216 150 206" fill="none" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    }
    // fox: 로켓 배낭
    if (is7) {
      return `<g>
        <rect x="42" y="148" width="28" height="56" rx="12" fill="#1E3A8A" stroke="${INK}" stroke-width="4"/>
        <rect x="130" y="148" width="28" height="56" rx="12" fill="#1E3A8A" stroke="${INK}" stroke-width="4"/>
        <path d="M42 164 Q56 150 70 164" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <path d="M130 164 Q144 150 158 164" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <rect x="45" y="180" width="22" height="7" rx="3" fill="#F97316"/>
        <rect x="133" y="180" width="22" height="7" rx="3" fill="#F97316"/>
        <path d="M44 204 Q56 237 68 204 Z" fill="#F97316" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M49 204 Q56 229 63 204 Z" fill="#FDE047"/>
        <path d="M53 204 Q56 219 59 204 Z" fill="#FFFFFF"/>
        <path d="M132 204 Q144 237 156 204 Z" fill="#F97316" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M137 204 Q144 229 151 204 Z" fill="#FDE047"/>
        <path d="M141 204 Q144 219 147 204 Z" fill="#FFFFFF"/>
      </g>`;
    }
    const tank = g8 ? `url(#${p}gold)` : "#DCE6F4";
    const cap = g8 ? "#B45309" : "#2563EB";
    const flameOuter = g8 ? "#F59E0B" : "#FB923C";
    const flameInner = "#FEF08A";
    return `<g>
      <rect x="44" y="150" width="26" height="54" rx="12" fill="${tank}" stroke="${INK}" stroke-width="4"/>
      <rect x="130" y="150" width="26" height="54" rx="12" fill="${tank}" stroke="${INK}" stroke-width="4"/>
      <path d="M44 164 Q57 152 70 164" fill="${cap}" stroke="${INK}" stroke-width="3.2"/>
      <path d="M130 164 Q143 152 156 164" fill="${cap}" stroke="${INK}" stroke-width="3.2"/>
      <path d="M49 204 Q57 228 65 204 Z" fill="${flameOuter}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M53 204 Q57 218 61 204 Z" fill="${flameInner}"/>
      <path d="M135 204 Q143 228 151 204 Z" fill="${flameOuter}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M139 204 Q143 218 147 204 Z" fill="${flameInner}"/>
    </g>`;
  }

  function drawEars(id, lv) {
    if (id === "rabbit") {
      // 모자 쓸 때(4단계+) 귀를 양옆으로 살짝 젖혀서 모자와 겹치지 않고 토끼임을 바로 알 수 있게!
      const tilt = lv >= 4 ? 26 : 8;
      const lx = lv >= 4 ? 66 : 78;
      const rx = lv >= 4 ? 134 : 122;
      const y = lv >= 4 ? 50 : 40;
      return `<g>
        <g transform="rotate(${-tilt} ${lx} ${y + 24})">
          <ellipse cx="${lx}" cy="${y}" rx="12" ry="30" fill="#FFF9F2" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="${lx}" cy="${y + 2}" rx="6.2" ry="20" fill="#F8B4C4"/>
        </g>
        <g transform="rotate(${tilt} ${rx} ${y + 24})">
          <ellipse cx="${rx}" cy="${y}" rx="12" ry="30" fill="#FFF9F2" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="${rx}" cy="${y + 2}" rx="6.2" ry="20" fill="#F8B4C4"/>
        </g>
      </g>`;
    }
    if (id === "cat") {
      return `<g>
        <path d="M58 84 L54 44 L88 66 Z" fill="#F9B96D" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M62 76 L60 53 L80 67 Z" fill="#FAD2B4"/>
        <path d="M142 84 L146 44 L112 66 Z" fill="#F9B96D" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 76 L140 53 L120 67 Z" fill="#FAD2B4"/>
      </g>`;
    }
    if (id === "bear") {
      const cy = lv >= 4 ? 76 : 70;
      const cxL = lv >= 4 ? 56 : 62;
      const cxR = lv >= 4 ? 144 : 138;
      return `<g>
        <circle cx="${cxL}" cy="${cy}" r="16" fill="#B77B4B" stroke="${INK}" stroke-width="4"/>
        <circle cx="${cxL}" cy="${cy}" r="8.5" fill="#E6BE91"/>
        <circle cx="${cxR}" cy="${cy}" r="16" fill="#B77B4B" stroke="${INK}" stroke-width="4"/>
        <circle cx="${cxR}" cy="${cy}" r="8.5" fill="#E6BE91"/>
      </g>`;
    }
    // fox: 크고 뾰족한 여우 귀 (끝이 짙은 갈색)
    return `<g>
      <path d="M56 88 L46 42 L88 68 Z" fill="#F27D3B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M51 64 L46 42 L66 54 Z" fill="#4A2E20" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M62 78 L57 58 L79 70 Z" fill="#FFE6CC"/>
      <path d="M144 88 L154 42 L112 68 Z" fill="#F27D3B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M149 64 L154 42 L134 54 Z" fill="#4A2E20" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M138 78 L143 58 L121 70 Z" fill="#FFE6CC"/>
    </g>`;
  }

  function drawBodyAndOutfit(id, lv, p) {
    const fur = { rabbit: "#FFF9F2", cat: "#F9B96D", bear: "#B77B4B", fox: "#F27D3B" }[id];
    const g6 = lv >= 6;
    const is7 = lv === 7;
    const g8 = lv >= 8;

    // 1~2단계: 평범한 티셔츠 + 귀여운 바지/신발 (공통 몸 뼈대)
    if (lv <= 2) {
      const shirtStripe = { rabbit: "#93C5FD", cat: "#FCA5A5", bear: "#86EFAC", fox: "#7DD3FC" }[id];
      const shoe = "#556072";
      return `<g>
        <ellipse cx="83" cy="216" rx="14" ry="9" fill="${shoe}" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="117" cy="216" rx="14" ry="9" fill="${shoe}" stroke="${INK}" stroke-width="4"/>
        <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M69 175 H131 V187 H69 Z" fill="${shirtStripe}"/>
        <path d="M67 195 H133 L132 204 Q131 211 120 212 H80 Q69 211 68 204 Z" fill="#475569" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M86 149 Q100 160 114 149" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M68 156 Q52 166 54 181" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
        <path d="M68 156 Q52 166 54 181" fill="none" stroke="${fur}" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M132 156 Q148 166 146 181" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
        <path d="M132 156 Q148 166 146 181" fill="none" stroke="${fur}" stroke-width="6.5" stroke-linecap="round"/>
      </g>`;
    }

    // 3단계+: 캐릭터별 고유 옷 (6단계 화려한 옷, 7단계 각 캐릭터 전설 색/무늬, 8단계 황금빛 장식)
    if (id === "rabbit") {
      if (is7) {
        return `<g>
          <ellipse cx="83" cy="216" rx="14" ry="9" fill="#4C1D95" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="117" cy="216" rx="14" ry="9" fill="#4C1D95" stroke="${INK}" stroke-width="4"/>
          <path d="M72 150 Q100 144 128 150 L138 206 Q100 216 62 206 Z" fill="url(#${p}nightSky)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M100 150 V211" stroke="#DDD6FE" stroke-width="3.6"/>
          <circle cx="80" cy="197" r="2.2" fill="#FEF08A"/>
          <circle cx="120" cy="197" r="2.2" fill="#FEF08A"/>
          ${sparkle4(83, 174, 4.5, "#FEF08A")}
          ${sparkle4(117, 174, 4.5, "#FEF08A")}
          <rect x="67" y="182" width="66" height="10" rx="4" fill="#312E81" stroke="${INK}" stroke-width="3"/>
          <rect x="93" y="180" width="14" height="14" rx="3" fill="#FDE047" stroke="${INK}" stroke-width="2.8"/>
          <path d="M72 150 L100 167 L128 150" fill="#C4B5FD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M66 202 Q100 211 134 202" fill="none" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>
          <path d="${starPath(100, 171, 7, 3.2)}" fill="#FEF08A" stroke="${INK}" stroke-width="1.6"/>
          <path d="M68 156 Q52 166 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M68 156 Q52 166 54 181" fill="none" stroke="#6D28D9" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
          <path d="M132 156 Q148 166 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M132 156 Q148 166 146 181" fill="none" stroke="#6D28D9" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        </g>`;
      }
      const robe = g8 ? `url(#${p}gold)` : g6 ? `url(#${p}blueRich)` : "#4285F4";
      const sleeve = g8 ? "#FDE047" : g6 ? "#2B5FC9" : "#4285F4";
      const trim = g8 ? "#FFF7CC" : "#FBBC04";
      const shoe = g8 ? "#D97706" : "#1E40AF";
      return `<g>
        <ellipse cx="83" cy="216" rx="14" ry="9" fill="${shoe}" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="117" cy="216" rx="14" ry="9" fill="${shoe}" stroke="${INK}" stroke-width="4"/>
        <path d="M72 150 Q100 144 128 150 L138 206 Q100 216 62 206 Z" fill="${robe}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M100 150 V211" stroke="${trim}" stroke-width="4"/>
        <rect x="67" y="182" width="66" height="10" rx="4" fill="${g8 ? "#B45309" : "#1E3A8A"}" stroke="${INK}" stroke-width="3"/>
        <rect x="93" y="180" width="14" height="14" rx="3" fill="${trim}" stroke="${INK}" stroke-width="2.8"/>
        ${g6 ? `<path d="M72 150 L100 166 L128 150" fill="${trim}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
                <path d="M66 202 Q100 211 134 202" fill="none" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M82 149 L100 161 L118 149" fill="#FFFFFF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}
        <path d="${starPath(100, 171, 6.5, 3)}" fill="${g8 ? "#FFFFFF" : "#FFF3B0"}" stroke="${INK}" stroke-width="1.6"/>
        <path d="M68 156 Q52 166 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M68 156 Q52 166 54 181" fill="none" stroke="${sleeve}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        <path d="M132 156 Q148 166 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M132 156 Q148 166 146 181" fill="none" stroke="${sleeve}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
      </g>`;
    }

    if (id === "cat") {
      if (is7) {
        return `<g>
          <ellipse cx="83" cy="216" rx="14" ry="9" fill="#3B82F6" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="117" cy="216" rx="14" ry="9" fill="#3B82F6" stroke="${INK}" stroke-width="4"/>
          <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="url(#${p}blueSilver)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M84 156 H116 L112 184 L100 192 L88 184 Z" fill="#2563EB" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <rect x="67" y="186" width="66" height="10" rx="4" fill="#1E3A8A" stroke="${INK}" stroke-width="3"/>
          <rect x="93" y="184" width="14" height="14" rx="3" fill="#FDE047" stroke="${INK}" stroke-width="2.8"/>
          <ellipse cx="70" cy="154" rx="12" ry="8" fill="url(#${p}blueSilver)" stroke="${INK}" stroke-width="3.4"/>
          <ellipse cx="130" cy="154" rx="12" ry="8" fill="url(#${p}blueSilver)" stroke="${INK}" stroke-width="3.4"/>
          <path d="${starPath(100, 171, 7.5, 3.4)}" fill="#BAE6FD" stroke="${INK}" stroke-width="1.6"/>
          <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M68 158 Q52 168 54 181" fill="none" stroke="#93C5FD" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
          <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M132 158 Q148 168 146 181" fill="none" stroke="#93C5FD" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        </g>`;
      }
      const armor = g8 ? `url(#${p}gold)` : g6 ? "#DCE5F2" : "#A66A43";
      const chest = g8 ? "#FEF08A" : g6 ? "#EA4335" : "#7D4C2D";
      const sleeve = g8 ? "#F59E0B" : g6 ? "#C9D6E8" : "#8F5734";
      const boot = g8 ? "#B45309" : g6 ? "#94A3B8" : "#5C361E";
      return `<g>
        <ellipse cx="83" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="117" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
        <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="${armor}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M84 156 H116 L112 184 L100 192 L88 184 Z" fill="${chest}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="67" y="186" width="66" height="10" rx="4" fill="#475569" stroke="${INK}" stroke-width="3"/>
        <rect x="93" y="184" width="14" height="14" rx="3" fill="#FBBC04" stroke="${INK}" stroke-width="2.8"/>
        ${g6 ? `<ellipse cx="70" cy="154" rx="12" ry="8" fill="${g8 ? "#FDE047" : "#DCE5F2"}" stroke="${INK}" stroke-width="3.4"/>
                <ellipse cx="130" cy="154" rx="12" ry="8" fill="${g8 ? "#FDE047" : "#DCE5F2"}" stroke="${INK}" stroke-width="3.4"/>
                <path d="${starPath(100, 171, 7, 3.2)}" fill="${g8 ? "#D97706" : "#FBBC04"}" stroke="${INK}" stroke-width="1.6"/>` : ""}
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="${sleeve}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="${sleeve}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
      </g>`;
    }

    if (id === "bear") {
      if (is7) {
        return `<g>
          <ellipse cx="83" cy="216" rx="14" ry="9" fill="#1E3A5F" stroke="${INK}" stroke-width="4"/>
          <ellipse cx="117" cy="216" rx="14" ry="9" fill="#1E3A5F" stroke="${INK}" stroke-width="4"/>
          <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M72 150 L94 150 L94 200 L68 200 Z" fill="url(#${p}bearNavy)" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M106 150 L128 150 L132 200 L106 200 Z" fill="url(#${p}bearNavy)" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <line x1="94" y1="152" x2="94" y2="196" stroke="#FBBC04" stroke-width="3"/>
          <line x1="106" y1="152" x2="106" y2="196" stroke="#FBBC04" stroke-width="3"/>
          <rect x="74" y="176" width="14" height="12" rx="3" fill="#FBBC04" stroke="${INK}" stroke-width="2.4"/>
          <rect x="112" y="176" width="14" height="12" rx="3" fill="#FBBC04" stroke="${INK}" stroke-width="2.4"/>
          <rect x="67" y="196" width="66" height="9" rx="4" fill="#172554" stroke="${INK}" stroke-width="3"/>
          <rect x="94" y="194" width="12" height="12" rx="3" fill="#FDE047" stroke="${INK}" stroke-width="2.6"/>
          <path d="M78 149 Q100 163 122 149 L106 168 L100 163 L94 168 Z" fill="#F59E0B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <path d="${starPath(81, 165, 6, 2.7)}" fill="#FEF08A" stroke="${INK}" stroke-width="1.4"/>
          <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M68 158 Q52 168 54 181" fill="none" stroke="#1E3A5F" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
          <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
          <path d="M132 158 Q148 168 146 181" fill="none" stroke="#1E3A5F" stroke-width="7.5" stroke-linecap="round"/>
          <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        </g>`;
      }
      const vest = g8 ? `url(#${p}gold)` : g6 ? "#2B8A44" : "#34A853";
      const shirt = g8 ? "#FEF3C7" : "#F5E2B8";
      const scarf = g8 ? "#D97706" : "#EA4335";
      const boot = g8 ? "#B45309" : "#6D4325";
      return `<g>
        <ellipse cx="83" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="117" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
        <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="${shirt}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M72 150 L94 150 L94 200 L68 200 Z" fill="${vest}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M106 150 L128 150 L132 200 L106 200 Z" fill="${vest}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <rect x="74" y="176" width="14" height="12" rx="3" fill="${g8 ? "#FFF7CC" : "#D9A75A"}" stroke="${INK}" stroke-width="2.4"/>
        <rect x="112" y="176" width="14" height="12" rx="3" fill="${g8 ? "#FFF7CC" : "#D9A75A"}" stroke="${INK}" stroke-width="2.4"/>
        <rect x="67" y="196" width="66" height="9" rx="4" fill="#6D4325" stroke="${INK}" stroke-width="3"/>
        <rect x="94" y="194" width="12" height="12" rx="3" fill="#FBBC04" stroke="${INK}" stroke-width="2.6"/>
        <path d="M78 149 Q100 163 122 149 L106 168 L100 163 L94 168 Z" fill="${scarf}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${g6 ? `<path d="${starPath(81, 165, 5.5, 2.5)}" fill="#FBBC04" stroke="${INK}" stroke-width="1.4"/>` : ""}
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="${shirt}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="54" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="${shirt}" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="146" cy="182" r="6.5" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
      </g>`;
    }

    // fox: 우주복
    if (is7) {
      return `<g>
        <ellipse cx="83" cy="216" rx="14" ry="9" fill="#F97316" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="117" cy="216" rx="14" ry="9" fill="#F97316" stroke="${INK}" stroke-width="4"/>
        <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="#1E293B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M70 156 L84 156 L80 188 L68 188 Z" fill="#F97316"/>
        <path d="M130 156 L116 156 L120 188 L132 188 Z" fill="#F97316"/>
        <rect x="82" y="159" width="36" height="23" rx="6" fill="#0F172A" stroke="#F97316" stroke-width="3"/>
        <circle cx="91" cy="171" r="3.6" fill="#38BDF8"/>
        <circle cx="100" cy="171" r="3.6" fill="#FDE047"/>
        <circle cx="109" cy="171" r="3.6" fill="#FB923C"/>
        <rect x="67" y="188" width="66" height="10" rx="4" fill="#F97316" stroke="${INK}" stroke-width="3"/>
        <rect x="93" y="186" width="14" height="14" rx="4" fill="#38BDF8" stroke="${INK}" stroke-width="2.6"/>
        <ellipse cx="70" cy="155" rx="12" ry="7.5" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <ellipse cx="130" cy="155" rx="12" ry="7.5" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M68 158 Q52 168 54 181" fill="none" stroke="#1E3A8A" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="54" cy="182" r="6.8" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M132 158 Q148 168 146 181" fill="none" stroke="#1E3A8A" stroke-width="7.5" stroke-linecap="round"/>
        <circle cx="146" cy="182" r="6.8" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
      </g>`;
    }
    const suit = g8 ? `url(#${p}gold)` : "#F8FAFC";
    const stripe = g8 ? "#B45309" : g6 ? "#2563EB" : "#38BDF8";
    const boot = g8 ? "#D97706" : "#2563EB";
    return `<g>
      <ellipse cx="83" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="117" cy="216" rx="14" ry="9" fill="${boot}" stroke="${INK}" stroke-width="4"/>
      <path d="M72 150 Q100 144 128 150 L134 198 Q134 210 120 212 L80 212 Q66 210 66 198 Z" fill="${suit}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="82" y="160" width="36" height="22" rx="6" fill="${g8 ? "#FFF7CC" : "#E0F2FE"}" stroke="${INK}" stroke-width="3"/>
      <circle cx="91" cy="171" r="3.6" fill="#EA4335"/>
      <circle cx="100" cy="171" r="3.6" fill="#FBBC04"/>
      <circle cx="109" cy="171" r="3.6" fill="#34A853"/>
      <rect x="67" y="188" width="66" height="10" rx="4" fill="${stripe}" stroke="${INK}" stroke-width="3"/>
      <rect x="93" y="186" width="14" height="14" rx="4" fill="#FBBC04" stroke="${INK}" stroke-width="2.6"/>
      ${g6 ? `<ellipse cx="70" cy="155" rx="11" ry="7" fill="${stripe}" stroke="${INK}" stroke-width="3.2"/>
              <ellipse cx="130" cy="155" rx="11" ry="7" fill="${stripe}" stroke="${INK}" stroke-width="3.2"/>` : ""}
      <path d="M68 158 Q52 168 54 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
      <path d="M68 158 Q52 168 54 181" fill="none" stroke="${suit}" stroke-width="7.5" stroke-linecap="round"/>
      <circle cx="54" cy="182" r="6.8" fill="${stripe}" stroke="${INK}" stroke-width="3.2"/>
      <path d="M132 158 Q148 168 146 181" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
      <path d="M132 158 Q148 168 146 181" fill="none" stroke="${suit}" stroke-width="7.5" stroke-linecap="round"/>
      <circle cx="146" cy="182" r="6.8" fill="${stripe}" stroke="${INK}" stroke-width="3.2"/>
    </g>`;
  }

  function drawHeadAndFace(id) {
    const fur = { rabbit: "#FFF9F2", cat: "#F9B96D", bear: "#B77B4B", fox: "#F27D3B" }[id];
    let markings = "";
    let noseMouth = "";

    if (id === "rabbit") {
      noseMouth = `
        <path d="M96 113 Q100 110 104 113 L100 118 Z" fill="#F472B6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M92 122 Q96 127 100 122 Q104 127 108 122" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (id === "cat") {
      markings = `
        <path d="M92 72 L95 83 M100 70 L100 84 M108 72 L105 83" stroke="#D17A2E" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="100" cy="123" rx="18" ry="12" fill="#FFF3DC"/>
        <path d="M58 113 L68 115 M57 121 L68 121 M142 113 L132 115 M143 121 L132 121" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
      noseMouth = `
        <path d="M96 115 L104 115 L100 119 Z" fill="#E15B64" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M92 123 Q96 128 100 123 Q104 128 108 123" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (id === "bear") {
      markings = `<ellipse cx="100" cy="122" rx="20" ry="15" fill="#F2D5B3"/>`;
      noseMouth = `
        <ellipse cx="100" cy="115" rx="6.5" ry="4.8" fill="${INK}"/>
        <path d="M100 119 V124 M92 125 Q100 132 108 125" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    } else {
      // fox: 하얀 볼털 무늬
      markings = `
        <path d="M55 112 Q74 110 86 124 Q100 132 114 124 Q126 110 145 112 Q142 146 100 150 Q58 146 55 112 Z" fill="#FFF9F2"/>`;
      noseMouth = `
        <ellipse cx="100" cy="115" rx="5.5" ry="4" fill="${INK}"/>
        <path d="M92 124 Q100 131 108 124" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    }

    return `<g>
      <ellipse cx="100" cy="108" rx="46" ry="42" fill="${fur}" stroke="${INK}" stroke-width="4"/>
      ${markings}
      <ellipse cx="100" cy="108" rx="46" ry="42" fill="none" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="70" cy="119" rx="7.5" ry="4.4" fill="#FF8FA8" opacity="0.55"/>
      <ellipse cx="130" cy="119" rx="7.5" ry="4.4" fill="#FF8FA8" opacity="0.55"/>
      <circle cx="83" cy="107" r="6.4" fill="${INK}"/>
      <circle cx="80.8" cy="104.6" r="2.3" fill="#FFFFFF"/>
      <circle cx="85" cy="109.4" r="1.1" fill="#FFFFFF"/>
      <circle cx="117" cy="107" r="6.4" fill="${INK}"/>
      <circle cx="114.8" cy="104.6" r="2.3" fill="#FFFFFF"/>
      <circle cx="119" cy="109.4" r="1.1" fill="#FFFFFF"/>
      ${noseMouth}
    </g>`;
  }

  function drawHat(id, lv, p) {
    if (lv < 4) return "";
    const is7 = lv === 7;
    const g7 = lv >= 7;
    const g8 = lv >= 8;

    if (id === "rabbit") {
      // 마법사 고깔모자 (눈 y=107 위쪽 y<=76에만 배치)
      if (is7) {
        return `<g>
          <path d="M46 72 Q100 84 154 72 Q132 62 100 62 Q68 62 46 72 Z" fill="url(#${p}nightSky)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M68 69 L105 14 L132 69 Q100 76 68 69 Z" fill="url(#${p}nightSky)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M72 62 Q100 70 128 62 L131 69 Q100 77 69 69 Z" fill="#FDE047" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="94" cy="39" r="2.2" fill="#FEF08A"/>
          <circle cx="115" cy="48" r="2" fill="#E9D5FF"/>
          <path d="${starPath(100, 56, 10.5, 4.6)}" fill="#E0F2FE" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="100" cy="56" r="3.4" fill="#38BDF8"/>
          ${sparkle4(110, 26, 6.5, "#FEF08A")}
        </g>`;
      }
      const cone = g8 ? `url(#${p}gold)` : g7 ? `url(#${p}blueRich)` : "#356CE8";
      const band = g8 ? "#B45309" : "#FBBC04";
      return `<g>
        <path d="M46 72 Q100 84 154 72 Q132 62 100 62 Q68 62 46 72 Z" fill="${cone}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M68 69 L105 14 L132 69 Q100 76 68 69 Z" fill="${cone}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M72 62 Q100 70 128 62 L131 69 Q100 77 69 69 Z" fill="${band}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${g7 ? `<path d="${starPath(100, 56, 10, 4.4)}" fill="#FFF3B0" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="100" cy="56" r="3" fill="${g8 ? "#F59E0B" : "#38BDF8"}"/>
                ${sparkle4(110, 26, 6, "#FFF7CC")}` : `<path d="${starPath(100, 58, 7, 3.2)}" fill="#FFF7CC" stroke="${INK}" stroke-width="2"/>`}
      </g>`;
    }

    if (id === "cat") {
      // 오픈페이스 기사 투구 (얼굴과 눈 완전 노출, 귀 모양 유지)
      if (is7) {
        return `<g>
          <path d="M100 48 Q82 20 107 12 Q126 20 115 44 Q106 46 100 48 Z" fill="#2563EB" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M55 88 Q56 46 100 44 Q144 46 145 88 Q130 74 100 74 Q70 74 55 88 Z" fill="url(#${p}blueSilver)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M100 44 V74" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <path d="M62 79 Q100 68 138 79" fill="none" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>
          <path d="${starPath(100, 62, 7.5, 3.4)}" fill="#FDE047" stroke="${INK}" stroke-width="2"/>
        </g>`;
      }
      const metal = g8 ? `url(#${p}gold)` : `url(#${p}silver)`;
      const crest = g8 ? "#F59E0B" : "#EA4335";
      return `<g>
        ${g7 ? `<path d="M100 48 Q84 22 106 14 Q124 22 114 44 Q106 46 100 48 Z" fill="${crest}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` : ""}
        <path d="M55 88 Q56 46 100 44 Q144 46 145 88 Q130 74 100 74 Q70 74 55 88 Z" fill="${metal}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M100 44 V74" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M62 79 Q100 68 138 79" fill="none" stroke="${g8 ? "#FFF3B0" : "#FBBC04"}" stroke-width="4" stroke-linecap="round"/>
        ${g7 ? `<path d="${starPath(100, 62, 7.5, 3.4)}" fill="#FBBC04" stroke="${INK}" stroke-width="2"/>` : `<circle cx="100" cy="63" r="4.5" fill="#EA4335" stroke="${INK}" stroke-width="2.2"/>`}
      </g>`;
    }

    if (id === "bear") {
      // 탐험 모자 (브림 y=68..76, 눈 완전 노출)
      if (is7) {
        return `<g>
          <path d="M124 54 Q138 22 152 18 Q150 38 130 58 Z" fill="#EA4335" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M128 54 Q139 32 148 22" fill="none" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M44 74 Q100 84 156 74 Q138 64 100 64 Q62 64 44 74 Z" fill="url(#${p}bearNavy)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M66 70 Q68 34 100 34 Q132 34 134 70 Q100 76 66 70 Z" fill="url(#${p}bearNavy)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M67 61 Q100 68 133 61 L134 70 Q100 77 66 70 Z" fill="#FBBC04" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="100" cy="54" r="9" fill="#FEF08A" stroke="${INK}" stroke-width="2.6"/>
          <path d="${starPath(100, 54, 6, 2.6)}" fill="#D97706"/>
        </g>`;
      }
      const hat = g8 ? `url(#${p}gold)` : "#D9A75A";
      const band = g8 ? "#B45309" : "#247A3C";
      return `<g>
        <path d="M44 74 Q100 84 156 74 Q138 64 100 64 Q62 64 44 74 Z" fill="${hat}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M66 70 Q68 34 100 34 Q132 34 134 70 Q100 76 66 70 Z" fill="${hat}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M67 61 Q100 68 133 61 L134 70 Q100 77 66 70 Z" fill="${band}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${g7 ? `<circle cx="100" cy="54" r="9" fill="#FEF08A" stroke="${INK}" stroke-width="2.6"/>
                <path d="${starPath(100, 54, 6, 2.6)}" fill="#F59E0B"/>` : `<circle cx="100" cy="55" r="6" fill="#FBBC04" stroke="${INK}" stroke-width="2.4"/>`}
      </g>`;
    }

    // fox: 투명 우주 헬멧 (유리 돔 안으로 얼굴과 여우 귀가 선명하게 보임)
    if (is7) {
      return `<g>
        <path d="M136 52 L148 24" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="150" cy="21" r="7" fill="#F97316" stroke="${INK}" stroke-width="3.2"/>
        <path d="M64 52 L52 24" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="50" cy="21" r="7" fill="#38BDF8" stroke="${INK}" stroke-width="3.2"/>
        ${sparkle4(150, 21, 5, "#FFFFFF")}
        <ellipse cx="100" cy="96" rx="64" ry="56" fill="url(#${p}glass)" stroke="${INK}" stroke-width="4"/>
        <path d="M56 76 Q66 56 88 50" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
        <circle cx="50" cy="86" r="2.8" fill="#FFFFFF" opacity="0.75"/>
        <path d="M66 146 Q100 156 134 146 L132 155 Q100 164 68 155 Z" fill="#F97316" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="${starPath(100, 42, 9, 4)}" fill="#F97316" stroke="${INK}" stroke-width="2.2"/>
      </g>`;
    }
    const ring = g8 ? `url(#${p}gold)` : "#DCE6F4";
    const ant = g8 ? "#F59E0B" : "#38BDF8";
    return `<g>
      <path d="M136 52 L148 26" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="150" cy="23" r="6.5" fill="${ant}" stroke="${INK}" stroke-width="3.2"/>
      ${g7 ? `<path d="M64 52 L52 26" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
              <circle cx="50" cy="23" r="6.5" fill="#FBBC04" stroke="${INK}" stroke-width="3.2"/>
              ${sparkle4(150, 23, 5, "#FFFFFF")}` : ""}
      <ellipse cx="100" cy="96" rx="64" ry="56" fill="url(#${p}glass)" stroke="${g8 ? "#D97706" : INK}" stroke-width="4"/>
      <path d="M56 76 Q66 56 88 50" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      <circle cx="50" cy="86" r="2.8" fill="#FFFFFF" opacity="0.75"/>
      <path d="M66 146 Q100 156 134 146 L132 155 Q100 164 68 155 Z" fill="${ring}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      ${g7 ? `<path d="${starPath(100, 42, 8.5, 3.8)}" fill="#FBBC04" stroke="${INK}" stroke-width="2.2"/>` : ""}
    </g>`;
  }

  function drawItems(id, lv, p) {
    if (lv < 2) return "";
    const g5 = lv >= 5;
    const is7 = lv === 7;
    const g7 = lv >= 7;
    const g8 = lv >= 8;

    if (id === "rabbit") {
      if (!g5) {
        // 2~4단계: 나무 지팡이 (오른손 x=156..170)
        return `<g>
          <line x1="158" y1="212" x2="168" y2="112" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
          <line x1="158" y1="212" x2="168" y2="112" stroke="#A66A3E" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="169" cy="106" r="9.5" fill="#D9A75A" stroke="${INK}" stroke-width="3.5"/>
          <path d="M174 124 Q186 116 184 128 Q176 132 174 124 Z" fill="#34A853" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        </g>`;
      }
      if (is7) {
        // 7단계: 더 큰 빛나는 수정 별 지팡이
        return `<g>
          <circle cx="170" cy="92" r="29" fill="url(#${p}crystalGlow)"/>
          <path d="M148 94 Q155 78 165 90 M192 94 Q185 78 175 90" fill="none" stroke="#DDD6FE" stroke-width="3.8" stroke-linecap="round"/>
          <line x1="156" y1="216" x2="170" y2="104" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
          <line x1="156" y1="216" x2="170" y2="104" stroke="#7C3AED" stroke-width="5.2" stroke-linecap="round"/>
          <path d="${starPath(170, 92, 22, 9.8)}" fill="url(#${p}crystalStar)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="${starPath(170, 92, 10, 4.5)}" fill="#FFFFFF" opacity="0.88"/>
          ${sparkle4(188, 70, 7, "#E0F2FE", "#7C3AED")}
          ${sparkle4(150, 74, 6, "#FEF08A", "#7C3AED")}
        </g>`;
      }
      // 5~6단계: 별 지팡이 / 8단계: 황금 전설 지팡이
      const shaft = g8 ? "#F59E0B" : g7 ? "#3B82F6" : "#8B5E3C";
      const starFill = g8 ? "#FFF7CC" : "#FBBC04";
      return `<g>
        ${g7 ? `<circle cx="169" cy="96" r="24" fill="url(#${p}itemGlow)"/>
                <path d="M150 96 Q156 84 164 94 M188 96 Q182 84 174 94" fill="none" stroke="${g8 ? "#FDE047" : "#93C5FD"}" stroke-width="3.5" stroke-linecap="round"/>` : ""}
        <line x1="156" y1="214" x2="169" y2="104" stroke="${INK}" stroke-width="10.5" stroke-linecap="round"/>
        <line x1="156" y1="214" x2="169" y2="104" stroke="${shaft}" stroke-width="5" stroke-linecap="round"/>
        <path d="${starPath(169, 96, g7 ? 17 : 14, g7 ? 7.6 : 6.2)}" fill="${starFill}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        ${g7 ? `<circle cx="169" cy="96" r="4.5" fill="${g8 ? "#F59E0B" : "#38BDF8"}"/>
                ${sparkle4(184, 78, 6.5, "#FFF7CC", "#D97706")}
                ${sparkle4(150, 82, 5.5, "#FFF7CC", "#D97706")}` : sparkle4(184, 82, 5, "#FBBC04")}
      </g>`;
    }

    if (id === "cat") {
      if (!g5) {
        // 2~4단계: 나무칼 (오른손)
        return `<g>
          <path d="M160 176 L168 122 L175 114 L179 124 L171 177 Z" fill="#C48B56" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <rect x="152" y="172" width="24" height="7" rx="3" fill="#8C5A32" stroke="${INK}" stroke-width="3" transform="rotate(8 164 175)"/>
          <line x1="162" y1="179" x2="160" y2="195" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
          <line x1="162" y1="179" x2="160" y2="195" stroke="#6E4424" stroke-width="3.5" stroke-linecap="round"/>
        </g>`;
      }
      if (is7) {
        // 7단계: 더 크고 파랗게 빛나는 검 + 금 테두리 방패
        return `<g>
          <path d="M22 161 L44 154 L66 161 V186 Q66 204 44 212 Q22 204 22 186 Z" fill="#F59E0B" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M29 166 L44 161 L59 166 V185 Q59 197 44 203 Q29 197 29 185 Z" fill="#2563EB" stroke="#FDE047" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="${starPath(44, 182, 8.5, 3.8)}" fill="#FDE047" stroke="${INK}" stroke-width="1.8"/>
          <ellipse cx="174" cy="126" rx="22" ry="48" fill="url(#${p}blueBladeGlow)" transform="rotate(9 174 126)"/>
          <path d="M158 174 L170 86 L180 74 L186 88 L174 176 Z" fill="url(#${p}blueBlade)" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <line x1="176" y1="90" x2="166" y2="168" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.92"/>
          <rect x="148" y="170" width="32" height="9" rx="4" fill="#F59E0B" stroke="${INK}" stroke-width="3" transform="rotate(8 164 174)"/>
          <line x1="161" y1="179" x2="159" y2="196" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
          <line x1="161" y1="179" x2="159" y2="196" stroke="#1D4ED8" stroke-width="4" stroke-linecap="round"/>
          <circle cx="159" cy="197" r="5" fill="#FDE047" stroke="${INK}" stroke-width="2.4"/>
          ${sparkle4(188, 86, 7, "#E0F2FE", "#2563EB")}
          ${sparkle4(154, 114, 5.5, "#BAE6FD", "#2563EB")}
        </g>`;
      }
      // 5~6단계: 은빛 칼과 방패 / 8단계: 황금 검과 방패
      const blade = g8 ? `url(#${p}gold)` : `url(#${p}silver)`;
      const guard = g8 ? "#F59E0B" : "#FBBC04";
      const shieldMain = g8 ? `url(#${p}gold)` : "#EA4335";
      const shieldRim = g8 ? "#FFF7CC" : "#DCE5F2";
      return `<g>
        <!-- 왼손 방패 (x=20..62, y=156..210) -->
        <path d="M24 162 L44 156 L64 162 V185 Q64 202 44 210 Q24 202 24 185 Z" fill="${shieldRim}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M30 167 L44 162 L58 167 V184 Q58 196 44 202 Q30 196 30 184 Z" fill="${shieldMain}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="${starPath(44, 182, 8, 3.6)}" fill="${g8 ? "#FFFFFF" : "#FBBC04"}" stroke="${INK}" stroke-width="1.8"/>
        <!-- 오른손 검 (x=154..184) -->
        ${g7 ? `<ellipse cx="171" cy="134" rx="18" ry="38" fill="url(#${p}itemGlow)" transform="rotate(9 171 134)"/>` : ""}
        <path d="M159 174 L169 102 L177 92 L182 104 L172 176 Z" fill="${blade}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <line x1="173" y1="106" x2="165" y2="168" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
        <rect x="150" y="170" width="28" height="8" rx="4" fill="${guard}" stroke="${INK}" stroke-width="3" transform="rotate(8 164 174)"/>
        <line x1="161" y1="178" x2="159" y2="195" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
        <line x1="161" y1="178" x2="159" y2="195" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
        <circle cx="159" cy="196" r="4.5" fill="${guard}" stroke="${INK}" stroke-width="2.4"/>
        ${g7 ? sparkle4(184, 102, 6, "#FFF7CC", "#D97706") : ""}
      </g>`;
    }

    if (id === "bear") {
      if (!g5) {
        // 2~4단계: 돋보기 (오른손)
        return `<g>
          <line x1="154" y1="188" x2="164" y2="166" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
          <line x1="154" y1="188" x2="164" y2="166" stroke="#8C5A32" stroke-width="4" stroke-linecap="round"/>
          <circle cx="171" cy="150" r="16" fill="#E0F2FE" stroke="${INK}" stroke-width="4"/>
          <circle cx="171" cy="150" r="11.5" fill="#BAE6FD" opacity="0.55"/>
          <path d="M164 143 Q168 138 175 140" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        </g>`;
      }
      if (is7) {
        // 7단계: 보물 지도 + 더 큰 황금 나침반
        return `<g>
          <rect x="20" y="160" width="42" height="38" rx="5" fill="#FEF3C7" stroke="${INK}" stroke-width="3.6" transform="rotate(-8 41 179)"/>
          <path d="M27 188 Q36 176 42 180 T53 168" fill="none" stroke="#8C5A32" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/>
          <path d="M49 164 L57 172 M57 164 L49 172" stroke="#EA4335" stroke-width="3" stroke-linecap="round"/>
          <circle cx="170" cy="170" r="30" fill="url(#${p}itemGlow)"/>
          <circle cx="170" cy="144" r="5.5" fill="none" stroke="${INK}" stroke-width="3.2"/>
          <circle cx="170" cy="170" r="22" fill="url(#${p}gold)" stroke="${INK}" stroke-width="3.8"/>
          <circle cx="170" cy="170" r="15.5" fill="#FFFBEB" stroke="${INK}" stroke-width="2.2"/>
          <polygon points="170,156 174.5,170 165.5,170" fill="#EA4335"/>
          <polygon points="170,184 174.5,170 165.5,170" fill="#1D4ED8"/>
          <circle cx="170" cy="170" r="3.2" fill="${INK}"/>
          ${sparkle4(189, 146, 7, "#FFF7CC", "#D97706")}
        </g>`;
      }
      // 5~6단계: 보물 지도와 나침반 / 8단계: 황금 나침반과 보물 지도
      const rim = g8 ? `url(#${p}gold)` : g7 ? "#F59E0B" : "#D9A75A";
      const paper = g8 ? "#FFFBEB" : "#FDE6B4";
      return `<g>
        <!-- 왼손 보물 지도 (x=16..62, y=156..204) -->
        <rect x="20" y="160" width="42" height="38" rx="5" fill="${paper}" stroke="${INK}" stroke-width="3.6" transform="rotate(-8 41 179)"/>
        <path d="M27 188 Q36 176 42 180 T53 168" fill="none" stroke="#8C5A32" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/>
        <path d="M49 164 L57 172 M57 164 L49 172" stroke="#EA4335" stroke-width="3" stroke-linecap="round"/>
        <!-- 오른손 나침반 (x=148..188, y=152..194) -->
        ${g7 ? `<circle cx="168" cy="172" r="24" fill="url(#${p}itemGlow)"/>` : ""}
        <circle cx="168" cy="152" r="4.5" fill="none" stroke="${INK}" stroke-width="3"/>
        <circle cx="168" cy="172" r="16" fill="${rim}" stroke="${INK}" stroke-width="3.6"/>
        <circle cx="168" cy="172" r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <polygon points="168,162 171.5,172 164.5,172" fill="#EA4335"/>
        <polygon points="168,182 171.5,172 164.5,172" fill="#2563EB"/>
        <circle cx="168" cy="172" r="2.5" fill="${INK}"/>
        ${g7 ? sparkle4(184, 152, 6, "#FFF7CC", "#D97706") : ""}
      </g>`;
    }

    // fox: 손전등 → 광선 손전등 → 더 굵게 빛나는 전설 광선 손전등
    if (!g5) {
      return `<g>
        <path d="M174 166 L196 150 L196 184 Z" fill="#FEF08A" opacity="0.65"/>
        <rect x="148" y="168" width="24" height="12" rx="4" fill="#3B82F6" stroke="${INK}" stroke-width="3.4" transform="rotate(-12 160 174)"/>
        <path d="M168 164 L177 160 L180 180 L170 178 Z" fill="#FBBC04" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      </g>`;
    }
    if (is7) {
      return `<g>
        <circle cx="184" cy="158" r="24" fill="url(#${p}blueBladeGlow)"/>
        <path d="M174 159 L200 128 L200 186 L176 177 Z" fill="#38BDF8" opacity="0.62"/>
        <path d="M176 163 L200 144 L200 172 L177 173 Z" fill="#E0F2FE" opacity="0.88"/>
        <line x1="176" y1="167" x2="199" y2="157" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="145" y="166" width="28" height="15" rx="5" fill="#1E3A8A" stroke="${INK}" stroke-width="3.4" transform="rotate(-14 159 174)"/>
        <path d="M167 160 L181 153 L185 180 L170 178 Z" fill="#F97316" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="158" cy="174" r="3.4" fill="#38BDF8"/>
        ${sparkle4(191, 138, 6.5, "#FFF7CC", "#0284C7")}
      </g>`;
    }
    const bodyCol = g8 ? `url(#${p}gold)` : "#DCE6F4";
    const beamCol = g8 ? "#FDE047" : "#38BDF8";
    return `<g>
      ${g7 ? `<circle cx="182" cy="162" r="20" fill="url(#${p}itemGlow)"/>` : ""}
      <path d="M176 164 L198 144 L198 182 Z" fill="${beamCol}" opacity="0.55"/>
      <line x1="176" y1="166" x2="196" y2="160" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <rect x="146" y="167" width="26" height="14" rx="5" fill="${bodyCol}" stroke="${INK}" stroke-width="3.4" transform="rotate(-14 159 174)"/>
      <path d="M167 162 L179 156 L183 178 L170 177 Z" fill="${g8 ? "#F59E0B" : "#2563EB"}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="158" cy="174" r="3" fill="${beamCol}"/>
      ${g7 ? sparkle4(188, 146, 6, "#FFF7CC", "#D97706") : sparkle4(190, 152, 4.5, "#38BDF8")}
    </g>`;
  }

  function svg(id, level, opt = {}) {
    const heroId = has(id) ? id : "rabbit";
    const lv = Math.max(1, Math.min(8, Math.floor(+level) || 1));
    const p = "sh" + (++svgSeq) + "_";
    const cls = opt.className ? ` class="${opt.className}"` : "";
    const label = opt.decorative ? `aria-hidden="true"` : `role="img" aria-label="${lv}단계 ${BY_ID[heroId].name}"`;
    const lv7Defs = lv === 7 ? `
        <linearGradient id="${p}nightSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#6D28D9"/>
          <stop offset="100%" stop-color="#312E81"/>
        </linearGradient>
        <radialGradient id="${p}crystalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#A78BFA" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#7C3AED" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${p}crystalStar" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="45%" stop-color="#BAE6FD"/>
          <stop offset="100%" stop-color="#A78BFA"/>
        </linearGradient>
        <linearGradient id="${p}blueSilver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EFF6FF"/>
          <stop offset="50%" stop-color="#BFDBFE"/>
          <stop offset="100%" stop-color="#60A5FA"/>
        </linearGradient>
        <linearGradient id="${p}knightBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>
        <linearGradient id="${p}blueBlade" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="45%" stop-color="#7DD3FC"/>
          <stop offset="100%" stop-color="#2563EB"/>
        </linearGradient>
        <radialGradient id="${p}blueBladeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.92"/>
          <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#2563EB" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${p}bearNavy" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1E3A5F"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>` : "";

    return `<svg${cls} viewBox="0 0 200 240" ${label} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${p}aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFF7CC" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#FDE047" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${p}itemGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.9"/>
          <stop offset="65%" stop-color="#38BDF8" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${p}gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF3B0"/>
          <stop offset="48%" stop-color="#FACC15"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="${p}goldDeep" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <linearGradient id="${p}silver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="55%" stop-color="#DCE5F2"/>
          <stop offset="100%" stop-color="#94A3B8"/>
        </linearGradient>
        <linearGradient id="${p}blueRich" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#4285F4"/>
          <stop offset="100%" stop-color="#1E40AF"/>
        </linearGradient>
        <linearGradient id="${p}blueCape" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>
        <radialGradient id="${p}glass" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32"/>
          <stop offset="70%" stop-color="#BAE6FD" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.24"/>
        </radialGradient>${lv7Defs}
      </defs>
      ${drawAura(lv, p)}
      ${drawCapeOrPack(heroId, lv, p)}
      <ellipse cx="100" cy="227" rx="44" ry="8" fill="${INK}" opacity="0.12"/>
      ${drawEars(heroId, lv)}
      ${drawBodyAndOutfit(heroId, lv, p)}
      ${drawHeadAndFace(heroId)}
      ${drawHat(heroId, lv, p)}
      ${drawItems(heroId, lv, p)}
    </svg>`;
  }

  /* ---------- 첫 화면 카드 HTML ---------- */
  function homeCardHTML(S, user, hero) {
    if (!user) return "";
    if (!hero || !has(hero.id)) {
      return `<a class="hr-home-card pick" href="#/hero">
        <div class="hr-home-art" aria-hidden="true">${svg("rabbit", 1, { decorative: true })}</div>
        <div class="hr-home-body">
          <span class="hr-home-kicker">내 캐릭터</span>
          <b>내 캐릭터를 골라 보세요</b>
          <span class="hr-home-sub">수학을 공부할수록 캐릭터가 멋지게 자라요</span>
        </div>
        <span class="hr-home-go" aria-hidden="true">→</span>
      </a>`;
    }
    const ch = BY_ID[hero.id];
    const pr = progress(score(S));
    return `<a class="hr-home-card" href="#/hero">
      <div class="hr-home-art hr-float">${svg(ch.id, pr.level)}</div>
      <div class="hr-home-body">
        <span class="hr-home-kicker">내 캐릭터 · ${pr.score.toLocaleString("ko-KR")}점</span>
        <b>${pr.level}단계 · ${ch.name}</b>
        <div class="hr-bar" aria-label="다음 단계 진행도"><i style="width:${pr.pct.toFixed(1)}%"></i></div>
        <span class="hr-home-sub">${pr.isMax ? "최고 단계에 도착했어요!" : `다음 단계까지 ${pr.remain.toLocaleString("ko-KR")}점`}</span>
      </div>
      <span class="hr-home-go" aria-hidden="true">→</span>
    </a>`;
  }

  /* ---------- 연습 결과 화면 블록 HTML ---------- */
  function practiceResultHTML(S, user, hero, startScore) {
    if (!user || !hero || !has(hero.id)) return { html: "", leveledUp: false };
    const ch = BY_ID[hero.id];
    const afterScore = score(S);
    const beforeLv = levelOf(startScore);
    const pr = progress(afterScore);
    const gained = Math.max(0, afterScore - (Number.isFinite(+startScore) ? +startScore : afterScore));
    const leveledUp = pr.level > beforeLv;

    if (leveledUp) {
      return {
        leveledUp: true,
        html: `<section class="hr-res levelup" aria-live="polite">
          <div class="hr-res-art big hr-float">${svg(ch.id, pr.level)}</div>
          <div class="hr-res-info">
            <p class="hr-res-kicker">단계가 올랐어요!</p>
            <h2>${pr.level}단계가 됐어요! ${unlockText(ch.id, pr.level)}!</h2>
            <p class="hr-res-meta">이번 연습으로 +${gained}점 · ${pr.isMax ? "최고 단계 달성!" : `다음 단계까지 ${pr.remain.toLocaleString("ko-KR")}점`}</p>
            <div class="hr-bar"><i style="width:${pr.pct.toFixed(1)}%"></i></div>
            <a class="hr-res-link" href="#/hero">내 캐릭터 자세히 보기 →</a>
          </div>
        </section>`
      };
    }
    return {
      leveledUp: false,
      html: `<section class="hr-res">
        <div class="hr-res-art hr-float">${svg(ch.id, pr.level)}</div>
        <div class="hr-res-info">
          <p class="hr-res-kicker">${pr.level}단계 · ${ch.name}</p>
          <p class="hr-res-gain">${gained > 0 ? `이번 연습으로 성장 점수 +${gained}점을 얻었어요` : `현재 성장 점수 ${pr.score.toLocaleString("ko-KR")}점이에요`}</p>
          <div class="hr-bar"><i style="width:${pr.pct.toFixed(1)}%"></i></div>
          <p class="hr-res-meta">${pr.isMax ? "최고 단계에 도착했어요!" : `다음 단계까지 ${pr.remain.toLocaleString("ko-KR")}점`}</p>
          <a class="hr-res-link" href="#/hero">내 캐릭터 보기 →</a>
        </div>
      </section>`
    };
  }

  /* ---------- #/hero 화면 ---------- */
  function renderPage(app, ctx) {
    document.title = "내 캐릭터 · 1you 수학교실";
    const { S, user, hero, pickHero, openLogin } = ctx;
    const parts = scoreParts(S);
    const pr = progress(parts.total);

    // 1) 로그인 안 했을 때
    if (!user) {
      app.innerHTML = `
        <section class="hr-guest">
          <div class="hr-guest-head">
            <h1>만 14세부터 구글로 로그인하면 내 캐릭터를 키울 수 있어요</h1>
            <p>수학 문제를 풀고 별을 모을수록 캐릭터의 옷과 아이템이 8단계까지 멋지게 자라요. 로그인하지 않아도 학년별 연습과 게임은 그대로 할 수 있어요.</p>
            <div class="hr-guest-acts">
              <button type="button" class="btn fill" id="hr-login-btn">구글 로그인</button>
              <a class="btn line" href="#/">공부하러 가기</a>
            </div>
          </div>
          <h2 class="sec">네 캐릭터의 성장 모습 미리보기</h2>
          <div class="hr-preview-grid">
            ${HEROES.map(h => `
              <article class="hr-prev-card">
                <div class="hr-prev-pair">
                  <figure>
                    ${svg(h.id, 1)}
                    <figcaption>1단계</figcaption>
                  </figure>
                  <span class="hr-prev-arrow" aria-hidden="true">→</span>
                  <figure>
                    ${svg(h.id, 8)}
                    <figcaption>8단계</figcaption>
                  </figure>
                </div>
                <h3>${h.name}</h3>
                <p>${h.desc}</p>
              </article>
            `).join("")}
          </div>
        </section>`;
      const lb = app.querySelector("#hr-login-btn");
      if (lb) lb.addEventListener("click", () => { if (typeof openLogin === "function") openLogin(); });
      return;
    }

    // 2) 캐릭터 고르기 / 바꾸기 화면
    function drawPicker(isChange) {
      let chosen = isChange && hero && has(hero.id) ? hero.id : "";
      const previewLv = isChange ? pr.level : 1;
      app.innerHTML = `
        <section class="hr-pick">
          <div class="hr-pick-head">
            <h1>${isChange ? "캐릭터 바꾸기" : "내 캐릭터를 골라 보세요"}</h1>
            <p>${isChange
              ? "다른 캐릭터로 바꿔도 지금까지 모은 성장 점수(" + pr.score.toLocaleString("ko-KR") + "점)와 단계(" + pr.level + "단계)는 그대로 유지돼요."
              : "함께 수학을 공부할 캐릭터를 하나 골라 보세요. 나중에 언제든 바꿀 수 있어요."}</p>
          </div>
          <div class="hr-pick-grid" role="radiogroup" aria-label="캐릭터 고르기">
            ${HEROES.map(h => `
              <button type="button" class="hr-pick-card${chosen === h.id ? " on" : ""}" data-hid="${h.id}" role="radio" aria-checked="${chosen === h.id}">
                <span class="hr-pick-art">${svg(h.id, previewLv)}</span>
                <b class="hr-pick-name">${h.name}</b>
                <small class="hr-pick-desc">${h.desc}</small>
                <span class="hr-pick-mark">${chosen === h.id ? "선택됨" : "고르기"}</span>
              </button>
            `).join("")}
          </div>
          <div class="hr-pick-acts">
            <button type="button" class="btn fill" id="hr-confirm"${chosen ? "" : " disabled"}>${isChange ? "이 캐릭터로 바꾸기" : "이 캐릭터로 시작하기"}</button>
            ${isChange ? `<button type="button" class="btn line" id="hr-cancel">취소</button>` : ""}
          </div>
        </section>`;

      const confirmBtn = app.querySelector("#hr-confirm");
      app.querySelectorAll("[data-hid]").forEach(btn => {
        btn.addEventListener("click", () => {
          chosen = btn.dataset.hid;
          app.querySelectorAll("[data-hid]").forEach(b => {
            const on = b.dataset.hid === chosen;
            b.classList.toggle("on", on);
            b.setAttribute("aria-checked", String(on));
            const mk = b.querySelector(".hr-pick-mark");
            if (mk) mk.textContent = on ? "선택됨" : "고르기";
          });
          confirmBtn.disabled = false;
        });
      });
      confirmBtn.addEventListener("click", () => {
        if (!has(chosen)) return;
        pickHero(chosen);
        window.scrollTo(0, 0);
      });
      const cancelBtn = app.querySelector("#hr-cancel");
      if (cancelBtn) cancelBtn.addEventListener("click", () => { drawMain(); window.scrollTo(0, 0); });
    }

    // 3) 캐릭터를 고른 뒤 메인 화면
    function drawMain() {
      const ch = BY_ID[hero.id];
      const studyHref = S.grade >= 1 && S.grade <= 6 ? `#/g/${S.grade}` : "#/";
      app.innerHTML = `
        <section class="hr-main">
          <div class="hr-stage">
            <div class="hr-stage-art hr-float">${svg(ch.id, pr.level)}</div>
            <div class="hr-stage-info">
              <p class="hr-stage-kicker">내 캐릭터</p>
              <h1>${pr.level}단계 · ${ch.name}</h1>
              <p class="hr-stage-unlock">${unlockText(ch.id, pr.level)}</p>
              <div class="hr-score-box">
                <div class="hr-score-row">
                  <span>성장 점수 <b>${pr.score.toLocaleString("ko-KR")}점</b></span>
                  <span class="hr-remain">${pr.isMax ? "최고 단계 달성!" : `다음 단계까지 ${pr.remain.toLocaleString("ko-KR")}점`}</span>
                </div>
                <div class="hr-bar big" aria-label="성장 점수 진행도"><i style="width:${pr.pct.toFixed(1)}%"></i></div>
                <p class="hr-rule">모은 별 1개당 10점 + 연습에서 맞힌 문제 1개당 1점 (별 ${parts.stars}개 · 맞힌 문제 ${parts.correct}개)</p>
              </div>
              <div class="hr-stage-acts">
                <a class="btn fill" href="${studyHref}">공부하러 가기</a>
                <button type="button" class="btn line" id="hr-change-btn">캐릭터 바꾸기</button>
              </div>
              <p class="hr-change-note">캐릭터를 바꿔도 지금까지 모은 성장 점수는 그대로 유지돼요.</p>
            </div>
          </div>

          <h2 class="sec">1~8단계 성장 모습</h2>
          <div class="hr-steps">
            ${LEVELS.map((need, idx) => {
              const st = idx + 1;
              const unlocked = st <= pr.level;
              const current = st === pr.level;
              return `<article class="hr-step${unlocked ? " open" : " lock"}${current ? " now" : ""}">
                <div class="hr-step-top">
                  <span class="hr-step-lv">${st}단계</span>
                  ${current ? `<span class="hr-step-now">지금 모습</span>` : ""}
                </div>
                <div class="hr-step-art">${svg(ch.id, st, { decorative: !unlocked })}</div>
                <p class="hr-step-title">${unlocked ? ch.titles[idx] : `${need.toLocaleString("ko-KR")}점 필요`}</p>
              </article>`;
            }).join("")}
          </div>
        </section>`;
      const chBtn = app.querySelector("#hr-change-btn");
      if (chBtn) chBtn.addEventListener("click", () => { drawPicker(true); window.scrollTo(0, 0); });
    }

    if (!hero || !has(hero.id)) drawPicker(false);
    else drawMain();
  }

  window.SUHAK_HERO = {
    list: HEROES,
    byId,
    has,
    LEVELS,
    score,
    scoreParts,
    levelOf,
    progress,
    stageTitle,
    unlockText,
    svg,
    renderPage,
    homeCardHTML,
    practiceResultHTML
  };
})();
