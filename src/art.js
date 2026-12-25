/* 1you 수학교실 — 그림 (SVG)
   window.SUHAK_ART = { cover, scene }
   cover(학년): 그 학년에서 배우는 수학을 그린 표지 그림. 색은 currentColor를 따라가요.
   scene(이름): 게임·도구 카드 그림. 새 게임을 더할 때는 SCENES에 같은 모양으로 하나 더 그려요 (240×130). */
(() => {
  const range = n => Array.from({ length: n }, (_, i) => i);
  const T = (x, y, s, size, fill, extra = "") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-weight="900" font-family="'Gothic A1',sans-serif" ${extra}>${s}</text>`;
  const pt = (cx, cy, r, deg) => {
    const a = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
  };

  /* ---------- 학년 표지 (160×120) ---------- */
  const COVERS = {
    // 1학년: 십 배열판에 놓은 일곱 개
    1: () => range(10).map(i => {
      const x = 12 + (i % 5) * 28, y = 30 + Math.floor(i / 5) * 28;
      return `<rect x="${x}" y="${y}" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3"/>` +
        (i < 7 ? `<circle cx="${x + 14}" cy="${y + 14}" r="8.5" fill="currentColor"/>` : "");
    }).join(""),
    // 2학년: 5개씩 3묶음 (곱셈)
    2: () => range(3).map(r => {
      const y = 12 + r * 34;
      return `<rect x="8" y="${y}" width="144" height="28" rx="14" fill="currentColor" fill-opacity=".22"/>` +
        range(5).map(c => `<circle cx="${26 + c * 27}" cy="${y + 14}" r="8.5" fill="currentColor"/>`).join("");
    }).join(""),
    // 3학년: 넷으로 나눈 것 중 셋
    3: () => `<path d="M76 62V10A52 52 0 1 0 128 62Z" fill="currentColor"/>
      <path d="M84 54V2A52 52 0 0 1 136 54Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-dasharray="6 5"/>
      <path d="M24 62H76V114" fill="none" stroke="var(--g)" stroke-width="4"/>`,
    // 4학년: 각도기로 60°
    4: () => `<path d="M12 104A68 68 0 0 1 148 104Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
      ${range(13).map(i => { const d = i * 15; return `<path d="M${pt(80, 104, 68, d)}L${pt(80, 104, i % 2 ? 61 : 55, d)}" stroke="currentColor" stroke-width="2.5"/>`; }).join("")}
      <path d="M80 104L${pt(80, 104, 26, 0)}A26 26 0 0 0 ${pt(80, 104, 26, 60)}Z" fill="currentColor"/>
      <path d="M148 104H80L${pt(80, 104, 98, 60)}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    // 5학년: 모눈 위의 평행사변형 넓이
    5: () => `<path d="${range(8).map(i => `M${10 + i * 20} 10V110`).join("")}${range(6).map(i => `M10 ${10 + i * 20}H150`).join("")}" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M50 30H130L110 90H30Z" fill="currentColor"/>
      <path d="M50 30V90" stroke="var(--g)" stroke-width="3" stroke-dasharray="6 5"/><path d="M50 81H59V90" fill="none" stroke="var(--g)" stroke-width="2.5"/>`,
    // 6학년: 원기둥과 반지름
    6: () => `<path d="M32 30V92A48 17 0 0 0 128 92V30" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="3"/>
      <path d="M32 92A48 17 0 0 1 128 92" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 5" stroke-opacity=".7"/>
      <ellipse cx="80" cy="30" rx="48" ry="17" fill="currentColor"/>
      <path d="M80 30H128" stroke="var(--g)" stroke-width="3.5"/><circle cx="80" cy="30" r="4.5" fill="var(--g)"/>`
  };
  const cover = g => `<svg class="cover-art" viewBox="0 0 160 120" aria-hidden="true" focusable="false">${COVERS[g] ? COVERS[g]() : ""}</svg>`;

  /* ---------- 게임·도구 그림 (240×130) ---------- */
  const INK = "#1B2433", BLUE = "#1A56C7", SKY = "#8AB4FF", GREEN = "#1E7B3C", LIME = "#A8DDB5", RED = "#C9302C", YEL = "#FBBC04", W = "#fff";
  const card = (x, y, w, h, rot, s, size, bg = W, fg = INK) =>
    `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${bg}"/>${T(x + w / 2, y + h / 2 + size * 0.36, s, size, fg)}</g>`;
  const balloon = (x, y, r, c, s, fg = W) =>
    `<path d="M${x} ${y + r}q-7 22 2 60" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.9}" ry="${r}" fill="${c}"/><path d="M${x - 5} ${y + r + 5}h10l-5-7z" fill="${c}"/>${T(x, y + 8, s, 23, fg)}`;
  const coin = (x, y, r, s, bg = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="1.5"/>${T(x, y + r * 0.24, s, r * 0.68, INK)}`;

  const SCENES = {
    time: [BLUE, () => `<circle cx="120" cy="78" r="58" fill="#fff"/><path d="M120 78V20A58 58 0 1 1 69.8 107Z" fill="${YEL}"/>
      ${range(12).map(i => `<path d="M${pt(120, 78, 52, i * 30)}L${pt(120, 78, 45, i * 30)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join("")}
      <path d="M120 78L78 102" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="78" r="7" fill="${RED}"/>`],
    match: [GREEN, () => card(24, 32, 56, 74, -8, "?", 36, LIME, GREEN) + card(72, 26, 74, 84, -3, "3×4", 28) + card(144, 24, 74, 84, 6, "12", 34, YEL)],
    balloon: ["#CFE0FF", () => balloon(58, 58, 34, RED, "9") + balloon(122, 44, 36, YEL, "12", INK) + balloon(186, 66, 32, BLUE, "15")],
    team: [BLUE, () => `<path d="M132 0H240V130H108Z" fill="${RED}"/>${T(62, 88, "8", 72, W)}${T(180, 88, "7", 72, W)}<circle cx="120" cy="65" r="17" fill="${YEL}"/>${T(120, 72, ":", 24, INK)}`],
    line: [YEL, () => `<path d="M14 92H226" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${range(6).map(i => `<path d="M${30 + i * 36} 84V100" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${T(30 + i * 36, 121, i, 16, INK)}`).join("")}
      <path d="M30 84A54 58 0 0 1 138 84" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="7 7"/><circle cx="138" cy="78" r="12" fill="${RED}"/>`],
    bingo: [RED, () => range(16).map(i => {
      const x = 72 + (i % 4) * 25, y = 16 + Math.floor(i / 4) * 25, on = i % 5 === 0;
      return `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="${on ? YEL : W}"/>`;
    }).join("") + `<path d="M76 20L166 110" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`],
    puzzle: ["#E6EBF3", () => `<path d="M88 12H152L184 67H56Z" fill="${RED}"/><path d="M56 67H120L88 122Z" fill="#34A853"/><path d="M120 67H184L152 122H88Z" fill="#4285F4"/><path d="M198 40L226 88H170Z" transform="translate(14 -8)" fill="${YEL}"/>`],
    make: [BLUE, () => card(18, 38, 44, 56, -5, "6", 32) + T(80, 78, "×", 30, YEL) + card(98, 38, 44, 56, 4, "3", 32) + T(160, 76, "=", 30, YEL) + card(176, 34, 50, 62, 0, "18", 28, YEL)],
    updown: [INK, () => `<path d="M58 50L82 20L106 50Z" fill="${SKY}"/><path d="M58 80L82 110L106 80Z" fill="#fff" fill-opacity=".25"/><path d="M92 65H48" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>${T(160, 96, "?", 88, YEL)}`],
    shop: [YEL, () => `<rect x="20" y="24" width="122" height="60" rx="6" fill="${LIME}"/><rect x="27" y="31" width="108" height="46" rx="3" fill="none" stroke="${GREEN}" stroke-width="2"/>${T(81, 63, "1000", 26, GREEN)}` + coin(172, 58, 32, "500") + coin(112, 94, 27, "100") + coin(203, 98, 21, "50", "#F0C9A8")],
    stairs: [GREEN, () => range(6).map(i => `<rect x="${22 + i * 33}" y="${104 - i * 15}" width="33" height="${40 + i * 15}" fill="${i < 4 ? W : LIME}"/>`).join("") + `<circle cx="137.500" cy="47" r="12" fill="${YEL}"/><path d="M212 29V6L228 13L212 20" fill="${RED}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`],
    blocks: [BLUE, () => `<rect x="24" y="20" width="90" height="90" rx="3" fill="${YEL}"/><path d="${range(9).map(i => `M${33 + i * 9} 20V110M24 ${29 + i * 9}H114`).join("")}" stroke="${BLUE}" stroke-width="1.4"/>
      ${[134, 152].map(x => `<rect x="${x}" y="20" width="10" height="90" rx="2" fill="#fff"/><path d="${range(9).map(i => `M${x} ${29 + i * 9}h10`).join("")}" stroke="${BLUE}" stroke-width="1.4"/>`).join("")}
      ${range(5).map(i => `<rect x="${182 + (i % 2) * 18}" y="${96 - Math.floor(i / 2) * 18}" width="14" height="14" rx="2" fill="${SKY}"/>`).join("")}`],
    frac: [RED, () => [[2, 1, W], [3, 2, YEL], [4, 3, W]].map(([n, k, c], r) => range(n).map(i => {
      const w = 192 / n;
      return `<rect x="${(24 + i * w + 1.5).toFixed(1)}" y="${18 + r * 34}" width="${(w - 3).toFixed(1)}" height="28" rx="4" fill="${c}" fill-opacity="${i < k ? 1 : 0.25}"/>`;
    }).join("")).join("")],
    times: [GREEN, () => range(40).map(i => {
      const c = i % 8, r = Math.floor(i / 8), on = c === 5 || r === 2;
      return `<rect x="${28 + c * 23.5}" y="${8 + r * 23.5}" width="20" height="20" rx="4" fill="${c === 5 && r === 2 ? YEL : W}" fill-opacity="${on ? 1 : 0.25}"/>`;
    }).join("")],
    note: ["#E6EBF3", () => `<rect x="62" y="14" width="116" height="140" rx="8" fill="#fff"/><path d="M82 14V130" stroke="${RED}" stroke-width="2.5"/><path d="M62 44H178M62 66H178M62 88H178M62 110H178" stroke="${SKY}" stroke-width="1.8"/>${T(130, 62, "½ + ¼", 21, INK)}<path d="M96 84H164" stroke="${YEL}" stroke-width="9" stroke-linecap="round"/>`]
  };
  const scene = k => {
    const s = SCENES[k];
    return s ? `<svg class="scene" viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice" style="background:${s[0]}" aria-hidden="true" focusable="false">${s[1]()}</svg>` : "";
  };

  window.SUHAK_ART = { cover, scene };
})();
