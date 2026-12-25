/* 1you 수학교실 — 화면과 진도 */
(() => {
  const { G, check, answerHTML } = window.SUHAK_GEN;
  const AREAS = window.SUHAK_AREAS, CUR = window.SUHAK_CURRICULUM, GAMES = window.SUHAK_GAMES, NOTES = window.SUHAK_NOTES || {}, HARD = window.SUHAK_HARD || {}, DRILL = window.SUHAK_DRILL, HERO = window.SUHAK_HERO, ART = window.SUHAK_ART;
  const $ = s => document.querySelector(s);
  const app = $("#app");
  const PER = 10; // 한 번에 푸는 문제 수
  const TIME_SEC = 60; // 타임어택 제한 시간(초)

  /* ---------- 배울 내용 찾기 ---------- */
  const SKILLS = {};
  for (const g in CUR) for (const a of AREAS) (CUR[g][a.id] || []).forEach(([id, name], i) => { SKILLS[id] = { id, name, grade: +g, area: a.id, order: i, on: !!G[id] }; });
  const gradeSkills = g => AREAS.flatMap(a => (CUR[g][a.id] || []).map(([id]) => SKILLS[id]));

  /* ---------- 진도 저장 ---------- */
  const KEY = "suhak_v1";
  const today = () => new Date().toLocaleDateString("sv-SE");
  const blank = () => ({ v: 1, owner: "", grade: 0, last: "", skills: {}, days: {}, sound: true, games: {} });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  if (typeof S.owner !== "string") S.owner = "";
  if (!S.skills || typeof S.skills !== "object") S.skills = {};
  if (!S.days || typeof S.days !== "object") S.days = {};
  if (!S.games || typeof S.games !== "object") S.games = {};
  const listeners = [];
  function save(sync) {
    const keys = Object.keys(S.days).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete S.days[k]);
    let ok = false;
    try { localStorage.setItem(KEY, JSON.stringify(S)); ok = true; } catch {}
    if (sync) listeners.forEach(f => f(S));
    renderStats();
    return ok;
  }
  const stashKey = uid => `${KEY}@${uid}`;
  function mergeInto(target, source, uid) {
    if (!target || typeof target !== "object" || !source || typeof source !== "object") return;
    if (!target.skills || typeof target.skills !== "object") target.skills = {};
    for (const [id, r] of Object.entries(source.skills || {})) {
      if (!r || typeof r !== "object") continue;
      const l = target.skills[id] || { best: 0, solved: 0, correct: 0 };
      target.skills[id] = { best: Math.max(l.best || 0, r.best || 0), solved: Math.max(l.solved || 0, r.solved || 0), correct: Math.max(l.correct || 0, r.correct || 0) };
    }
    if (!target.days || typeof target.days !== "object") target.days = {};
    for (const [d, n] of Object.entries(source.days || {})) target.days[d] = Math.max(target.days[d] || 0, +n || 0);
    if (source.games && typeof source.games === "object") {
      if (!target.games || typeof target.games !== "object") target.games = {};
      for (const [gk, grem] of Object.entries(source.games)) {
        if (!grem || typeof grem !== "object") continue;
        const gloc = target.games[gk] && typeof target.games[gk] === "object" ? target.games[gk] : (target.games[gk] = {});
        for (const [id, val] of Object.entries(grem)) {
          if (typeof val !== "number" || !Number.isFinite(val)) continue;
          if (gk === "match" || gk === "bingo" || gk === "updown" || gk === "stairs") {
            if (val > 0) gloc[id] = gloc[id] > 0 ? Math.min(gloc[id], val) : val;
          } else {
            gloc[id] = Math.max(gloc[id] || 0, val);
          }
        }
      }
    }
    if (!target.grade && source.grade) target.grade = source.grade;
    if (!target.last && source.last) target.last = source.last;
    if (uid && HERO) {
      const validH = h => h && typeof h === "object" && HERO.has(h.id) && h.u === uid;
      const loc = validH(target.hero) ? target.hero : null;
      const rem = validH(source.hero) ? source.hero : null;
      if (loc && rem) {
        target.hero = (+rem.at || 0) > (+loc.at || 0) ? { id: rem.id, u: rem.u, at: +rem.at || 0 } : loc;
      } else if (rem) {
        target.hero = { id: rem.id, u: rem.u, at: +rem.at || 0 };
      } else if (loc) {
        target.hero = loc;
      }
    }
  }
  function readStash(uid) {
    if (!uid) return null;
    try {
      const raw = localStorage.getItem(stashKey(uid));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch { return null; }
  }
  function writeStash(uid, data) {
    if (!uid || !data || typeof data !== "object") return false;
    const box = blank();
    box.owner = uid;
    box.sound = !!data.sound;
    const prev = readStash(uid);
    if (prev) mergeInto(box, prev, uid);
    mergeInto(box, data, uid);
    const keys = Object.keys(box.days).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete box.days[k]);
    try {
      localStorage.setItem(stashKey(uid), JSON.stringify(box));
      return true;
    } catch { return false; }
  }
  /* ---------- 오답 저장 (브라우저 전용, 서버 미전송) ---------- */
  const WRONG_MAX = 50;
  const WRONG_KEYS = ["q", "type", "ans", "why", "choices", "reduced", "noReduce"];
  const WRONG_TYPES = new Set(["num", "dec", "frac", "qr", "choice"]);
  const wrongKey = uid => "suhak_wrong_v1@" + (uid || "guest");
  const wrongSig = (id, p) => JSON.stringify([id, p.q, p.ans, p.choices || null]);
  function packWrongProblem(p) {
    const out = {};
    for (const k of WRONG_KEYS) {
      if (p[k] !== undefined) out[k] = k === "choices" && Array.isArray(p[k]) ? p[k].slice() : p[k];
    }
    return out;
  }
  function isValidWrongItem(it) {
    if (!it || typeof it !== "object" || typeof it.id !== "string") return false;
    const sk = SKILLS[it.id];
    if (!sk || !sk.on) return false;
    const p = it.p;
    if (!p || typeof p !== "object" || typeof p.q !== "string" || !WRONG_TYPES.has(p.type) || p.ans === undefined) return false;
    if (p.type === "choice" && (!Array.isArray(p.choices) || !p.choices.length)) return false;
    if ((p.type === "frac" || p.type === "qr") && (!Array.isArray(p.ans) || p.ans.length !== 2)) return false;
    return true;
  }
  function readWrong(uid) {
    const key = wrongKey(uid !== undefined ? uid : S.owner);
    let raw;
    try { raw = JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const it of raw) {
      if (!isValidWrongItem(it)) continue;
      const p = packWrongProblem(it.p);
      const sig = wrongSig(it.id, p);
      if (seen.has(sig)) continue;
      seen.add(sig);
      const at = typeof it.at === "number" && Number.isFinite(it.at) ? it.at : 0;
      out.push({ id: it.id, at, p });
    }
    return out.slice(-WRONG_MAX);
  }
  function writeWrong(list, uid) {
    const key = wrongKey(uid !== undefined ? uid : S.owner);
    let arr = list.slice(-WRONG_MAX);
    if (!arr.length) {
      try { localStorage.removeItem(key); } catch {}
      return true;
    }
    while (arr.length > 0) {
      try {
        localStorage.setItem(key, JSON.stringify(arr));
        return true;
      } catch {
        arr = arr.slice(1);
      }
    }
    try { localStorage.removeItem(key); } catch {}
    return false;
  }
  function addWrong(id, p) {
    try {
      const sk = SKILLS[id];
      if (!sk || !sk.on) return;
      const packed = packWrongProblem(p);
      const item = { id, at: Date.now(), p: packed };
      if (!isValidWrongItem(item)) return;
      const sig = wrongSig(id, packed);
      const list = readWrong().filter(it => wrongSig(it.id, it.p) !== sig);
      list.push(item);
      writeWrong(list);
    } catch {}
  }
  function removeWrong(sig) {
    try {
      const next = readWrong().filter(it => wrongSig(it.id, it.p) !== sig);
      writeWrong(next);
    } catch {}
  }
  function mergeGuestWrongInto(uid) {
    const gKey = wrongKey("");
    const guest = readWrong("");
    if (!guest.length) {
      try { localStorage.removeItem(gKey); } catch {}
      return;
    }
    const mine = readWrong(uid);
    const map = new Map();
    for (const it of [...mine, ...guest]) {
      const sig = wrongSig(it.id, it.p);
      const prev = map.get(sig);
      if (!prev || it.at >= prev.at) map.set(sig, it);
    }
    const merged = Array.from(map.values()).sort((a, b) => a.at - b.at).slice(-WRONG_MAX);
    if (writeWrong(merged, uid)) {
      try { localStorage.removeItem(gKey); } catch {}
    }
  }

  function redrawUserPages() {
    if (RV && RV.owner !== (S.owner || "")) {
      stopTimers();
      RV = null;
      startReview();
      return;
    }
    if (P || TA || M || B || TM || LN || BG || PZ || MK || UD || SH || ST || RV) return;
    if (currentPage === "home") home();
    else if (currentPage === "grade" && currentGrade) gradePage(currentGrade, true);
    else if (currentPage === "hero") heroPage();
    else if (currentPage === "review") startReview();
  }
  function merge(remote) {
    if (!remote || typeof remote !== "object") return;
    const scoreBefore = HERO ? HERO.score(S) : 0;
    const u = authUser();
    const uid = (u && u.id) || S.owner || "";
    mergeInto(S, remote, uid);
    if (P && HERO) {
      const scoreAfter = HERO.score(S);
      P.startScore += (scoreAfter - scoreBefore);
    }
    save(false);
    redrawUserPages();
  }
  function setUser(uid) {
    if (typeof uid !== "string" || !uid) return false;
    const wasGuest = !S.owner;
    const ownerChanged = S.owner !== uid;
    if (S.owner && S.owner !== uid) {
      if (!writeStash(S.owner, S)) return false;
      const sound = S.sound;
      S = blank();
      S.sound = sound;
      S.owner = uid;
    } else if (!S.owner) {
      S.owner = uid;
    }
    if (S.hero && S.hero.u && S.hero.u !== uid) delete S.hero;
    const stash = readStash(uid);
    const scoreBefore = HERO ? HERO.score(S) : 0;
    if (stash) mergeInto(S, stash, uid);
    if (P && HERO) {
      const scoreAfter = HERO.score(S);
      P.startScore += (scoreAfter - scoreBefore);
    }
    const saved = save(false);
    if (stash && saved) {
      try { localStorage.removeItem(stashKey(uid)); } catch {}
    }
    if (wasGuest) mergeGuestWrongInto(uid);
    if (ownerChanged && (RV || currentPage === "review")) {
      stopTimers();
      RV = null;
      startReview();
      return saved;
    }
    redrawUserPages();
    return saved;
  }
  function logout() {
    if (!S.owner) {
      redrawUserPages();
      return true;
    }
    if (!writeStash(S.owner, S)) return false;
    const sound = S.sound;
    S = blank();
    S.sound = sound;
    S.owner = "";
    const saved = save(false);
    if (RV || currentPage === "review") {
      stopTimers();
      RV = null;
      startReview();
      return saved;
    }
    redrawUserPages();
    return saved;
  }
  const authUser = () => (window.SUHAK_AUTH && typeof window.SUHAK_AUTH.user === "function" ? window.SUHAK_AUTH.user() : null);
  function activeHero() {
    const u = authUser();
    if (!u || !u.id || !HERO) return null;
    const h = S.hero;
    if (!h || typeof h !== "object" || !HERO.has(h.id) || h.u !== u.id) return null;
    return h;
  }
  function pickHero(id) {
    const u = authUser();
    if (!u || !u.id || !HERO || !HERO.has(id)) return;
    S.hero = { id, u: u.id, at: Date.now() };
    save(true);
    if (currentPage === "hero" || currentPage === "home") route();
  }
  function streak() {
    const d = new Date();
    if (!S.days[today()]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (S.days[d.toLocaleDateString("sv-SE")] > 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const stars = id => (S.skills[id] && S.skills[id].best) || 0;
  const hardStars = id => (S.games && S.games.hard && S.games.hard[id]) || 0;
  const starHTML = n => `<span class="stars" aria-label="별 ${n}개">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
  const timeBest = id => (S.games.time && S.games.time[id]) || 0;
  const maxTimeBest = () => Math.max(0, ...Object.values((S.games && S.games.time) || {}).map(v => +v || 0));
  const matchBest = id => (S.games.match && S.games.match[id]) || 0;
  const minMatchBest = () => {
    const vals = Object.values((S.games && S.games.match) || {}).map(v => +v || 0).filter(v => v > 0);
    return vals.length ? Math.min(...vals) : 0;
  };
  const balloonBest = id => (S.games.balloon && S.games.balloon[id]) || 0;
  const maxBalloonBest = () => Math.max(0, ...Object.values((S.games && S.games.balloon) || {}).map(v => +v || 0));
  const lineBest = g => (S.games.line && S.games.line["g" + g]) || 0;
  const maxLineBest = () => Math.max(0, ...Object.values((S.games && S.games.line) || {}).map(v => +v || 0));
  const bingoBest = id => (S.games.bingo && S.games.bingo[id]) || 0;
  const minBingoBest = () => {
    const vals = Object.values((S.games && S.games.bingo) || {}).map(v => +v || 0).filter(v => v > 0);
    return vals.length ? Math.min(...vals) : 0;
  };
  const puzzleCleared = n => !!((S.games && S.games.puzzle && S.games.puzzle["lv" + n]) > 0);
  const puzzleDoneCount = () => PUZZLE_LEVELS.filter(l => puzzleCleared(l.id)).length;
  const makeBest = id => (S.games && S.games.make && S.games.make[id]) || 0;
  const maxMakeBest = () => Math.max(0, ...Object.values((S.games && S.games.make) || {}).map(v => +v || 0));
  const updownBest = id => (S.games && S.games.updown && S.games.updown[id]) || 0;
  const minUpdownBest = () => {
    const vals = Object.values((S.games && S.games.updown) || {}).map(v => +v || 0).filter(v => v > 0);
    return vals.length ? Math.min(...vals) : 0;
  };
  const shopBest = id => (S.games && S.games.shop && S.games.shop[id]) || 0;
  const maxShopBest = () => Math.max(0, ...Object.values((S.games && S.games.shop) || {}).map(v => +v || 0));
  const stairsBest = id => (S.games && S.games.stairs && S.games.stairs[id]) || 0;
  const minStairsBest = () => {
    const vals = Object.values((S.games && S.games.stairs) || {}).map(v => +v || 0).filter(v => v > 0);
    return vals.length ? Math.min(...vals) : 0;
  };
  window.SUHAK_STORE = { get: () => S, merge, setUser, logout, onSave: f => listeners.push(f) };

  function renderStats() {
    $("#stats").innerHTML = `<span title="연속으로 공부한 날">연속 <b>${streak()}</b>일</span><span title="오늘 푼 문제">오늘 <b>${S.days[today()] || 0}</b>문제</span>`;
    $("#soundBtn").innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${S.sound ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
    $("#soundBtn").setAttribute("aria-label", S.sound ? "소리 끄기" : "소리 켜기");
  }
  $("#soundBtn").addEventListener("click", () => { S.sound = !S.sound; save(false); });

  /* ---------- 수직선 뛰어 세기 (첫 화면·결과 화면) ----------
     marks: 칸마다 true(맞힘)·false(틀림)·null(아직), from: 왼쪽 끝 수 */
  function hopsHTML(marks, from, label) {
    const last = marks.reduce((k, m, i) => (m === null ? k : i), -1);
    return `<div class="nl" role="img" aria-label="${label}">
      <span class="nl-0">${from}</span>
      ${marks.map((m, i) => `<span class="hop${m === true ? " o" : m === false ? " x" : ""}${i === last ? " at" : ""}" style="--i:${i}"><i></i><b>${from + i + 1}</b></span>`).join("")}
    </div>`;
  }

  /* ---------- 소리 ---------- */
  let ac;
  function beep(ok) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notes = ok ? [660, 880] : [300, 220];
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12;
        o.type = ok ? "sine" : "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch {}
  }

  /* ---------- 공통 문제 입력 (연습 · 타임어택 함께 사용) ---------- */
  const fields = p => (p.type === "frac" ? ["w", "n", "d"] : p.type === "qr" ? ["q", "r"] : ["a"]);
  const defaultField = p => (p.type === "frac" ? "n" : p.type === "qr" ? "q" : "a");
  const fld = (k, v, f) => `<button type="button" class="field${f === k ? " on" : ""}" data-k="${k}" aria-label="${{ a: "답", w: "자연수", n: "분자", d: "분모", q: "몫", r: "나머지" }[k]}">${v[k] || ""}</button>`;
  function answerArea(p, v, f) {
    const t = p.type;
    if (t === "choice") {
      const maxLen = Math.max(...p.choices.map(c => String(c).length));
      const cls = maxLen > 8 ? " long" : maxLen >= 4 ? " mid" : "";
      return `<div class="choices${cls}">${p.choices.map(c => `<button type="button" class="choice" data-c="${c}">${c}</button>`).join("")}</div>`;
    }
    if (t === "frac") return `<div class="fracin"><label>${fld("w", v, f)}<small>자연수</small></label><div class="stack">${fld("n", v, f)}<hr>${fld("d", v, f)}</div></div>
      <p class="tip">${p.reduced ? "기약분수로 써요." : "1보다 크면 왼쪽 칸에 자연수를 써도 돼요. 자연수 칸은 비워도 돼요."}</p>`;
    if (t === "qr") return `<div class="qrin"><label>몫 ${fld("q", v, f)}</label><label>나머지 ${fld("r", v, f)}</label></div>`;
    return `<div class="single">${fld("a", v, f)}</div>`;
  }
  function keypad(p) {
    if (p.type === "choice") return "";
    const multi = fields(p).length > 1;
    const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", p.type === "dec" ? "." : "", "0", "⌫"];
    return `<div class="pad">${keys.map(k => (k ? `<button type="button" data-key="${k}" aria-label="${k === "⌫" ? "지우기" : k}">${k}</button>` : "<span></span>")).join("")}
      ${multi ? `<button type="button" class="wide2" data-key="tab">다음 칸 →</button>` : ""}
      <button type="button" class="ok ${multi ? "wide1" : "wide3"}" data-key="enter">확인</button></div>`;
  }
  function refreshFields(sess) {
    app.querySelectorAll(".field").forEach(b => { b.textContent = sess.v[b.dataset.k] || ""; b.classList.toggle("on", b.dataset.k === sess.f); });
  }
  function checkReadyOrShake(sess) {
    const p = sess.p, v = sess.v;
    const filled = k => v[k] && v[k] !== "." && !v[k].endsWith(".");
    const ready = p.type === "frac" ? (filled("n") && filled("d")) || (filled("w") && !v.n && !v.d)
                : p.type === "qr" ? filled("q") && filled("r") : filled("a");
    if (!ready) {
      const empty = fields(p).find(k => !filled(k) && k !== "w");
      if (empty) { sess.f = empty; refreshFields(sess); }
      const a = app.querySelector(".ans"); if (a) { a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake"); }
      return false;
    }
    return true;
  }
  function markChoices(p, choice) {
    if (p.type === "choice") app.querySelectorAll(".choice").forEach(b => {
      b.disabled = true;
      if (b.dataset.c === p.ans) b.classList.add("right");
      else if (b.dataset.c === choice) b.classList.add("wrong");
    });
  }
  function pressKey(sess, k) {
    if (!sess || !sess.p) return;
    if (sess.state === "wrong") { if (k === "enter" && sess.onAdvance) sess.onAdvance(); return; }
    if (sess.state !== "ask") return;
    const fs = fields(sess.p);
    if (k === "enter") return sess.onSubmit();
    if (k === "tab") { sess.f = fs[(fs.indexOf(sess.f) + 1) % fs.length]; return refreshFields(sess); }
    if (k === "back") { sess.f = fs[(fs.indexOf(sess.f) - 1 + fs.length) % fs.length]; return refreshFields(sess); }
    const cur = sess.v[sess.f] || "";
    if (k === "⌫") sess.v[sess.f] = cur.slice(0, -1);
    else if (k === ".") { if (sess.p.type === "dec" && !cur.includes(".")) sess.v[sess.f] = (cur || "0") + "."; }
    else if (/^\d$/.test(k) && cur.replace(".", "").length < 12) sess.v[sess.f] = cur === "0" ? k : cur + k;
    refreshFields(sess);
  }

  /* ---------- 화면 고르기 ---------- */
  let P = null; // 지금 풀고 있는 연습
  let TA = null; // 지금 하고 있는 60초 타임어택
  let M = null; // 지금 하고 있는 짝 맞추기
  let B = null; // 지금 하고 있는 정답 풍선 터뜨리기
  let TM = null; // 지금 하고 있는 두 팀 대결
  let LN = null; // 지금 하고 있는 수직선 점프
  let BG = null; // 지금 하고 있는 수 빙고
  let PZ = null; // 지금 하고 있는 도형 퍼즐
  let MK = null; // 지금 하고 있는 수 만들기 퍼즐
  let UD = null; // 지금 하고 있는 업다운 수 맞히기
  let SH = null; // 지금 하고 있는 문구점 거스름돈
  let ST = null; // 지금 하고 있는 계단 오르기
  let RV = null; // 지금 하고 있는 오답 다시 풀기
  let currentPage = "", currentGrade = 0;
  let pTimer = null, taTick = null, taNextTimer = null, mTick = null, mFlipTimer = null, blTimer = null, tmCdTimer = null, lnTimer = null, lnRaf = null, bgTick = null, bgWinTimer = null, bgMsgTimer = null, bgShoutTimer = null, pzMsgTimer = null, mkTimer = null, shTimer = null, stTimer = null, rvTimer = null;
  let taGrade = 0, matchGrade = 0, blGrade = 0, tmGrade = 0, tmGoal = 10, bgGrade = 0, stGrade = 0; // 게임에서 고른 학년·목표 점수

  function stopTimers() {
    clearTimeout(pTimer); pTimer = null;
    clearInterval(taTick); taTick = null;
    clearTimeout(taNextTimer); taNextTimer = null;
    clearInterval(mTick); mTick = null;
    clearTimeout(mFlipTimer); mFlipTimer = null;
    clearTimeout(blTimer); blTimer = null;
    clearTimeout(tmCdTimer); tmCdTimer = null;
    clearTimeout(lnTimer); lnTimer = null;
    if (lnRaf) { cancelAnimationFrame(lnRaf); lnRaf = null; }
    clearInterval(bgTick); bgTick = null;
    clearTimeout(bgWinTimer); bgWinTimer = null;
    clearTimeout(bgMsgTimer); bgMsgTimer = null;
    clearTimeout(bgShoutTimer); bgShoutTimer = null;
    clearTimeout(pzMsgTimer); pzMsgTimer = null;
    clearTimeout(mkTimer); mkTimer = null;
    clearTimeout(shTimer); shTimer = null;
    clearTimeout(stTimer); stTimer = null;
    clearTimeout(rvTimer); rvTimer = null;
    if (TM && TM.teams) {
      TM.teams.forEach(t => {
        clearTimeout(t.lockTimer); t.lockTimer = null;
        clearTimeout(t.flashTimer); t.flashTimer = null;
      });
    }
  }
  const activeInput = () => (P && P.state !== "done" ? P : RV && RV.state !== "done" ? RV : TA && TA.state !== "done" ? TA : ST && ST.state !== "done" ? ST : null);

  function setTab(tab) {
    document.querySelectorAll("#tabs a").forEach(a => {
      const on = a.dataset.tab === tab;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function route() {
    const h = location.hash;
    let m;
    stopTimers();
    const nd = $("#noteDlg"); if (nd && nd.open) nd.close();
    P = null;
    TA = null;
    M = null;
    B = null;
    TM = null;
    LN = null;
    BG = null;
    PZ = null;
    MK = null;
    UD = null;
    SH = null;
    ST = null;
    RV = null;
    currentPage = "";
    currentGrade = 0;
    document.body.classList.toggle("playing", /^#\/(p|h)\/|^#\/review$|^#\/game\/(time|stairs)\/./.test(h));
    if (h === "#/daily") { setTab("daily"); return dailyPage(); }
    if ((m = h.match(/^#\/daily\/s\/([^/]+?)(\/v)?$/))) { setTab("daily"); return dailySheetPage(decodeURIComponent(m[1]), !!m[2]); }
    if ((m = h.match(/^#\/daily\/a\/([^/]+)$/))) { setTab("daily"); return dailyAnswerPage(decodeURIComponent(m[1])); }
    if (h === "#/games") { setTab("games"); return gamesPage(); }
    if (h === "#/game/time") { setTab("games"); return timePickerPage(); }
    if ((m = h.match(/^#\/game\/time\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) { setTab("games"); return startTimeAttack(m[1]); }
    if (h === "#/game/match") { setTab("games"); return matchPickerPage(); }
    if ((m = h.match(/^#\/game\/match\/([\w-]+)$/)) && SKILLS[m[1]] && isMatchSkill(m[1])) { setTab("games"); return startMatch(m[1]); }
    if (h === "#/game/balloon") { setTab("games"); return balloonPickerPage(); }
    if ((m = h.match(/^#\/game\/balloon\/([\w-]+)$/)) && SKILLS[m[1]] && isBalloonSkill(m[1])) { setTab("games"); return startBalloon(m[1]); }
    if (h === "#/game/team") { setTab("games"); return teamPickerPage(); }
    if ((m = h.match(/^#\/game\/team\/([\w-]+)$/)) && SKILLS[m[1]] && isBalloonSkill(m[1])) { setTab("games"); return startTeam(m[1]); }
    if (h === "#/game/line") { setTab("games"); return linePickerPage(); }
    if ((m = h.match(/^#\/game\/line\/([1-6])$/))) { setTab("games"); return startLine(+m[1]); }
    if (h === "#/game/bingo") { setTab("games"); return bingoPickerPage(); }
    if ((m = h.match(/^#\/game\/bingo\/([\w-]+)$/)) && SKILLS[m[1]] && isBingoSkill(m[1])) { setTab("games"); return startBingo(m[1]); }
    if (h === "#/game/puzzle") { setTab("games"); return puzzlePickerPage(); }
    if ((m = h.match(/^#\/game\/puzzle\/([1-8])$/))) { setTab("games"); return startPuzzle(+m[1]); }
    if (h === "#/game/make") { setTab("games"); return makePickerPage(); }
    if ((m = h.match(/^#\/game\/make\/(g12|g34|g56)$/))) { setTab("games"); return startMake(m[1]); }
    if (h === "#/game/updown") { setTab("games"); return updownPickerPage(); }
    if ((m = h.match(/^#\/game\/updown\/(g12|g34|g56)$/))) { setTab("games"); return startUpdown(m[1]); }
    if (h === "#/game/shop") { setTab("games"); return shopPickerPage(); }
    if ((m = h.match(/^#\/game\/shop\/(easy|hard)$/))) { setTab("games"); return startShop(m[1]); }
    if (h === "#/game/stairs") { setTab("games"); return stairsPickerPage(); }
    if ((m = h.match(/^#\/game\/stairs\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) { setTab("games"); return startStairs(m[1]); }
    if (h === "#/sheet") { setTab("sheet"); return sheetPage(); }
    if (h === "#/notes") { setTab("notes"); return notesPage(); }
    if ((m = h.match(/^#\/note\/([\w-]+)$/)) && SKILLS[m[1]] && NOTES[m[1]]) { setTab("notes"); return noteDetailPage(m[1]); }
    if (h === "#/tools") { setTab("tools"); return window.SUHAK_TOOLS.list(app); }
    if (h === "#/tools/blocks") { setTab("tools"); return window.SUHAK_TOOLS.blocks(app); }
    if (h === "#/tools/frac") { setTab("tools"); return window.SUHAK_TOOLS.frac(app); }
    if (h === "#/tools/times") { setTab("tools"); return window.SUHAK_TOOLS.times(app); }
    if (h === "#/hero") { setTab("hero"); return heroPage(); }
    if (h === "#/review") { setTab("practice"); return startReview(); }
    if ((m = h.match(/^#\/g\/([1-6])$/))) { setTab("practice"); return gradePage(+m[1]); }
    if ((m = h.match(/^#\/p\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) { setTab("practice"); return startPractice(m[1]); }
    if ((m = h.match(/^#\/h\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on && HARD[m[1]]) { setTab("practice"); return startPractice(m[1], true); }
    setTab("practice");
    home();
  }
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

  function heroPage() {
    currentPage = "hero";
    if (!HERO) return;
    HERO.renderPage(app, {
      S,
      user: authUser(),
      hero: activeHero(),
      pickHero,
      openLogin: () => { if (window.SUHAK_AUTH) window.SUHAK_AUTH.openLogin(); }
    });
  }

  /* ---------- 첫 화면 ---------- */
  function home() {
    currentPage = "home";
    document.title = "1you 수학교실";
    const last = SKILLS[S.last];
    const heroCard = HERO ? HERO.homeCardHTML(S, authUser(), activeHero()) : "";
    const wrongCnt = readWrong().length;
    const solved = S.days[today()] || 0, from = solved ? Math.floor((solved - 1) / PER) * PER : 0;
    app.innerHTML = `
      <section class="hero home${heroCard ? " hero-split" : ""}">
        <div class="hero-copy">
          <h1>오늘도 수학 한 걸음!</h1>
          <p>${solved ? `오늘 ${solved}문제를 풀었어요. ${streak() > 1 ? `${streak()}일째 이어서 공부하고 있어요!` : "한 문제에 한 칸씩 앞으로 가요."}` : "한 문제를 풀면 수직선에서 한 칸 뛰어요. 학년을 골라 시작해 보세요."}</p>
          ${last && last.on ? `<a class="btn go" href="#/p/${last.id}">이어서 하기 · ${last.grade}학년 ${last.name}</a>` : ""}
        </div>
        ${heroCard}
        ${hopsHTML(Array.from({ length: PER }, (_, i) => (from + i < solved ? true : null)), from, `오늘 ${solved}문제를 풀었어요`)}
      </section>
      ${wrongCnt > 0 ? `<a class="rv-banner" href="#/review">
        <span class="rv-bico" aria-hidden="true">${wrongCnt}</span>
        <span class="rv-bbody">
          <b>틀린 문제 다시 풀기<span class="sr"> ${wrongCnt}개</span></b>
          <small>연습에서 틀렸던 문제를 다시 풀어 해결해 보세요</small>
        </span>
        <span class="rv-bgo" aria-hidden="true">→</span>
      </a>` : ""}
      <h2 class="sec">학년 고르기</h2>
      <div class="grades">
        ${[1, 2, 3, 4, 5, 6].map(g => {
          const sk = gradeSkills(g).filter(s => s.on), got = sk.reduce((t, s) => t + stars(s.id), 0), max = sk.length * 3;
          return `<a class="grade g${g}${S.grade === g ? " mine" : ""}" href="#/g/${g}">
            <span class="cover">
              <span class="gnum">${g}<small>학년</small></span>
              ${ART.cover(g)}
            </span>
            ${S.grade === g ? `<span class="gmine">내 학년</span>` : ""}
            <span class="gmeta">배울 내용 ${sk.length}개<span>★ ${got}/${max}</span></span>
            <span class="bar"><i style="width:${max ? (got / max) * 100 : 0}%"></i></span>
          </a>`;
        }).join("")}
      </div>`;
  }

  /* ---------- 학년 화면 ---------- */
  function gameCard(gm) {
    return `<a class="game" href="${gm.url}" target="_blank" rel="noopener"><span class="gi">${gm.icon}</span><span><b>게임으로 더 연습하기: ${gm.name}</b><small>${gm.desc}</small></span><span class="go">↗</span></a>`;
  }
  function gradePage(g, silent) {
    currentPage = "grade";
    currentGrade = g;
    document.title = `${g}학년 · 1you 수학교실`;
    if (!silent && S.grade !== g) { S.grade = g; save(true); }
    const all = gradeSkills(g), on = all.filter(s => s.on);
    const got = on.reduce((t, s) => t + stars(s.id), 0);
    const next = on.find(s => stars(s.id) < 3);
    const games = GAMES.filter(x => x.grades.includes(g));
    app.innerHTML = `
      <nav class="crumb"><a href="#/">← 학년 고르기</a></nav>
      <header class="ghead g${g}">
        <div class="ghead-copy">
          <h1>${g}학년</h1>
          <p>배울 내용 ${on.length}개 · ★ ${got}/${on.length * 3}${all.length > on.length ? ` (곧 나와요 ${all.length - on.length}개)` : ""}</p>
          ${next ? `<a class="next" href="#/p/${next.id}"><span><small>오늘의 추천</small><b>${next.name}</b></span><span class="btn fill">시작하기</span></a>`
                 : on.length ? `<p class="next done">${g}학년 배울 내용을 모두 별 3개로 마쳤어요!</p>` : ""}
        </div>
        ${ART.cover(g)}
      </header>
      ${games.filter(x => x.area === "top").map(gameCard).join("")}
      ${AREAS.map(a => {
        const list = all.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <ol class="toc">
            ${list.map(s => {
              const no = `<span class="tno" aria-hidden="true">${all.indexOf(s) + 1}</span>`;
              if (!s.on) return `<li class="toc-row soon">${no}<span class="tmain"><span class="sname">${s.name}</span><span class="smeta">곧 나와요</span></span></li>`;
              const rec = S.skills[s.id];
              return `<li class="toc-row">
                <a class="toc-a" href="#/p/${s.id}">${no}<span class="tmain"><span class="sname">${s.name}</span><span class="smeta">${rec ? `푼 문제 ${rec.solved}개` : "처음 해 봐요"}</span></span>${starHTML(stars(s.id))}</a>
                ${HARD[s.id] ? `<a class="hard-link" href="#/h/${s.id}"><span class="hl-lbl">어려운 문제</span>${starHTML(hardStars(s.id))}</a>` : ""}
              </li>`;
            }).join("")}
          </ol>
          ${games.filter(x => x.area === a.id).map(gameCard).join("")}
        </section>`;
      }).join("")}`;
  }

  /* ---------- 연습 ---------- */
  function startPractice(id, hard) {
    const sk = SKILLS[id];
    const isHard = !!(hard && HARD[id]);
    document.title = `${sk.name}${isHard ? " · 어려운 문제" : ""} · 1you 수학교실`;
    if (!isHard) { S.last = id; save(false); }
    P = { sk, hard: isHard, i: 0, ok: 0, marks: [], p: null, v: {}, f: "a", state: "ask", seen: new Set(), startScore: HERO ? HERO.score(S) : 0, onSubmit: submitPractice, onAdvance: advancePractice };
    nextProblem();
  }
  function nextProblem() {
    let p, tries = 0;
    const gen = P.hard ? HARD[P.sk.id] : G[P.sk.id];
    do { p = gen(); tries++; } while (P.seen.has(p.q) && tries < 20);
    P.seen.add(p.q);
    P.p = p; P.v = {}; P.state = "ask";
    P.f = defaultField(p);
    drawPractice();
  }
  function drawPractice() {
    const sk = P.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/g/${sk.grade}">← ${sk.grade}학년</a></nav>
      <div class="phead">
        <div class="phead-title">
          <h1>${sk.name}</h1>
          ${P.hard ? `<span class="hard-badge">어려운 문제</span>` : ""}
          ${NOTES[sk.id] ? `<button type="button" class="btn line sm" id="openNote">개념 보기</button>` : ""}
        </div>
        <ol class="dots" aria-label="${PER}문제 중 ${P.i + 1}번째">${Array.from({ length: PER }, (_, i) => `<li class="${P.marks[i] === true ? "o" : P.marks[i] === false ? "x" : i === P.i ? "now" : ""}"></li>`).join("")}</ol>
      </div>
      <section class="qcard${P.hard ? " hard-q" : ""}">
        <p class="qno">${P.i + 1}번</p>
        <div class="q">${P.p.q}</div>
        <div class="ans">${answerArea(P.p, P.v, P.f)}</div>
        <div class="fb" role="status" aria-live="polite"></div>
      </section>
      ${keypad(P.p)}`;
    const nb = $("#openNote");
    if (nb) nb.addEventListener("click", () => openNoteDialog(sk.id));
  }
  function submitPractice(choice) {
    const p = P.p, v = P.v;
    if (p.type === "choice") v.c = choice;
    else if (!checkReadyOrShake(P)) return;
    const ok = check(p, v);
    if (!ok) addWrong(P.sk.id, p);
    P.marks[P.i] = ok; if (ok) P.ok++;
    const rec = S.skills[P.sk.id] || (S.skills[P.sk.id] = { best: 0, solved: 0, correct: 0 });
    rec.solved++; if (ok) rec.correct++;
    S.days[today()] = (S.days[today()] || 0) + 1;
    save(true); // 로그인했으면 문제마다 올려요 (auth.js가 0.8초 모아서 보내요)
    beep(ok);
    const fb = app.querySelector(".fb");
    const dot = app.querySelectorAll(".dots li")[P.i]; if (dot) dot.className = ok ? "o" : "x";
    markChoices(p, choice);
    if (ok) {
      P.state = "right";
      fb.className = "fb good"; fb.innerHTML = `<b>정답이에요! 🎉</b>`;
      pTimer = setTimeout(advancePractice, 900);
    } else {
      P.state = "wrong";
      fb.className = "fb bad";
      fb.innerHTML = `<b>아쉬워요. 정답은 ${answerHTML(p)}</b><p class="why">${p.why}</p><button type="button" class="btn fill" data-key="enter">다음 문제 →</button>`;
      const pad = app.querySelector(".pad"); if (pad) pad.classList.add("off");
      fb.querySelector("button").focus();
    }
  }
  function advancePractice() {
    if (!P || P.state === "ask") return;
    P.i++;
    if (P.i >= PER) return finishPractice();
    nextProblem();
    const qcard = app.querySelector(".qcard");
    if (qcard) {
      const topEl = document.querySelector(".top");
      const headerH = topEl ? topEl.getBoundingClientRect().height : 0;
      const rect = qcard.getBoundingClientRect();
      if (rect.top < headerH) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - headerH - 8), behavior: "auto" });
      }
    }
  }
  function finishPractice() {
    const sk = P.sk, n = P.ok, isHard = !!P.hard;
    const st = n === PER ? 3 : n >= 8 ? 2 : n >= 6 ? 1 : 0;
    let before = 0;
    if (isHard) {
      if (!S.games || typeof S.games !== "object") S.games = {};
      if (!S.games.hard || typeof S.games.hard !== "object") S.games.hard = {};
      before = S.games.hard[sk.id] || 0;
      S.games.hard[sk.id] = Math.max(before, st);
    } else {
      const rec = S.skills[sk.id] || (S.skills[sk.id] = { best: 0, solved: 0, correct: 0 });
      before = rec.best || 0;
      rec.best = Math.max(before, st);
    }
    save(true);
    const list = gradeSkills(sk.grade).filter(s => s.on), idx = list.findIndex(s => s.id === sk.id);
    const nx = list.slice(idx + 1).find(s => stars(s.id) < 3) || list.find(s => stars(s.id) < 3 && s.id !== sk.id);
    const msg = st === 3 ? "모두 맞혔어요! 정말 멋져요!" : st === 2 ? "아주 잘했어요! 한 번 더 하면 별 3개도 받을 수 있어요." : st === 1 ? "좋아요! 조금만 더 연습해 봐요." : "괜찮아요. 풀이를 보며 한 번 더 해 봐요.";
    const hr = HERO ? HERO.practiceResultHTML(S, authUser(), activeHero(), P.startScore) : { html: "", leveledUp: false };
    const wrongCnt = readWrong().length;
    P.state = "done";
    app.innerHTML = `
      <nav class="crumb"><a href="#/g/${sk.grade}">← ${sk.grade}학년</a></nav>
      <section class="result">
        <p class="rname">${sk.grade}학년 · ${sk.name}${isHard ? " · 어려운 문제" : ""}</p>
        <div class="bigstars">${starHTML(st)}</div>
        <h1>${PER}문제 중 ${n}문제 맞혔어요</h1>
        ${hopsHTML(P.marks.slice(0, PER), 0, `${PER}문제 가운데 ${n}문제를 맞혔어요`)}
        <p>${msg}${st > before ? " 새 별을 받았어요!" : ""}</p>
        ${hr.html}
        <div class="row">
          <a class="btn fill" href="#/${isHard ? "h" : "p"}/${sk.id}" data-again>다시 하기</a>
          ${wrongCnt > 0 ? `<a class="btn line rv-btn" href="#/review">틀린 문제 다시 풀기 · ${wrongCnt}개</a>` : ""}
          ${isHard
            ? `<a class="btn line" href="#/p/${sk.id}">원래 문제 풀기</a>`
            : `${st === 3 && HARD[sk.id] ? `<a class="btn line hard-go" href="#/h/${sk.id}">어려운 문제 도전</a>` : ""}${nx ? `<a class="btn line" href="#/p/${nx.id}">다음: ${nx.name}</a>` : ""}`}
          <a class="btn line" href="#/g/${sk.grade}">${sk.grade}학년 목록</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    app.querySelector("[data-again]").addEventListener("click", e => { e.preventDefault(); startPractice(sk.id, isHard); window.scrollTo(0, 0); });
    if (st === 3 || hr.leveledUp) confetti();
  }

  /* ---------- 오답 다시 풀기 ---------- */
  function startReview() {
    stopTimers();
    currentPage = "review";
    document.title = "틀린 문제 다시 풀기 · 1you 수학교실";
    const all = readWrong().sort((a, b) => a.at - b.at);
    if (!all.length) {
      RV = null;
      app.innerHTML = `
        <nav class="crumb"><a href="#/">← 첫 화면</a></nav>
        <section class="result rv-empty">
          <div class="rv-ico" aria-hidden="true">🎉</div>
          <h1>틀린 문제가 없어요!</h1>
          <p>연습에서 틀린 문제가 생기면 여기에 차곡차곡 모여요.</p>
          <div class="row">
            <a class="btn fill" href="#/">첫 화면</a>
          </div>
        </section>`;
      window.scrollTo(0, 0);
      return;
    }
    const items = all.slice(0, PER);
    RV = {
      owner: S.owner || "",
      items,
      i: 0,
      fixed: 0,
      marks: [],
      p: null,
      v: {},
      f: "a",
      state: "ask",
      onSubmit: submitReview,
      onAdvance: advanceReview
    };
    loadReviewProblem();
    window.scrollTo(0, 0);
  }
  function loadReviewProblem() {
    if (!RV) return;
    const it = RV.items[RV.i];
    RV.p = it.p;
    RV.v = {};
    RV.state = "ask";
    RV.f = defaultField(RV.p);
    drawReview();
  }
  function drawReview() {
    if (!RV) return;
    const it = RV.items[RV.i];
    const sk = SKILLS[it.id];
    const total = RV.items.length;
    app.innerHTML = `
      <nav class="crumb"><a href="#/">← 첫 화면</a></nav>
      <div class="phead rv-head">
        <div class="phead-title">
          <h1>틀린 문제 다시 풀기</h1>
        </div>
        <ol class="dots" aria-label="${total}문제 중 ${RV.i + 1}번째">${Array.from({ length: total }, (_, i) => `<li class="${RV.marks[i] === true ? "o" : RV.marks[i] === false ? "x" : i === RV.i ? "now" : ""}"></li>`).join("")}</ol>
      </div>
      <section class="qcard rv-qcard">
        <p class="rv-skill">${sk ? `${sk.grade}학년 · ${sk.name}` : ""}</p>
        <p class="qno">${RV.i + 1} / ${total}</p>
        <div class="q">${RV.p.q}</div>
        <div class="ans">${answerArea(RV.p, RV.v, RV.f)}</div>
        <div class="fb" role="status" aria-live="polite"></div>
      </section>
      ${keypad(RV.p)}`;
  }
  function submitReview(choice) {
    if (!RV || RV.state !== "ask") return;
    const it = RV.items[RV.i];
    const p = RV.p, v = RV.v;
    if (p.type === "choice") v.c = choice;
    else if (!checkReadyOrShake(RV)) return;
    const ok = check(p, v);
    RV.marks[RV.i] = ok;
    S.days[today()] = (S.days[today()] || 0) + 1;
    save(true);
    beep(ok);
    const fb = app.querySelector(".fb");
    const dot = app.querySelectorAll(".dots li")[RV.i]; if (dot) dot.className = ok ? "o" : "x";
    markChoices(p, choice);
    if (ok) {
      RV.fixed++;
      removeWrong(wrongSig(it.id, it.p));
      RV.state = "right";
      if (fb) {
        fb.className = "fb good";
        fb.innerHTML = `<b>해결했어요! 🎉</b>`;
      }
      rvTimer = setTimeout(advanceReview, 900);
    } else {
      addWrong(it.id, it.p);
      RV.state = "wrong";
      if (fb) {
        fb.className = "fb bad";
        fb.innerHTML = `<b>아쉬워요.<br>정답은 ${answerHTML(p)}</b>${p.why ? `<p class="why">${p.why}</p>` : ""}<button type="button" class="btn fill" data-key="enter">다음 문제 →</button>`;
        const btn = fb.querySelector("button");
        if (btn) btn.focus();
      }
      const pad = app.querySelector(".pad"); if (pad) pad.classList.add("off");
    }
  }
  function advanceReview() {
    if (!RV || RV.state === "ask") return;
    clearTimeout(rvTimer); rvTimer = null;
    RV.i++;
    if (RV.i >= RV.items.length) return finishReview();
    loadReviewProblem();
    const qcard = app.querySelector(".qcard");
    if (qcard) {
      const topEl = document.querySelector(".top");
      const headerH = topEl ? topEl.getBoundingClientRect().height : 0;
      const rect = qcard.getBoundingClientRect();
      if (rect.top < headerH) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - headerH - 8), behavior: "auto" });
      }
    }
  }
  function finishReview() {
    if (!RV) return;
    stopTimers();
    const total = RV.items.length;
    const fixed = RV.fixed;
    const left = readWrong().length;
    RV.state = "done";
    app.innerHTML = `
      <nav class="crumb"><a href="#/">← 첫 화면</a></nav>
      <section class="result rv-result">
        <p class="rname">틀린 문제 다시 풀기</p>
        <h1>${total}문제 중 ${fixed}문제를 해결했어요</h1>
        <p>${left > 0 ? `남은 오답이 ${left}개 있어요. 이어서 풀어 볼까요?` : "남은 오답이 없어요! 모두 해결해서 정말 멋져요!"}</p>
        <div class="row">
          ${left > 0 ? `<button type="button" class="btn fill" data-rvmore>더 풀기</button>` : ""}
          <a class="btn ${left > 0 ? "line" : "fill"}" href="#/">첫 화면</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    const more = app.querySelector("[data-rvmore]");
    if (more) more.addEventListener("click", () => startReview());
    if ((fixed === total && total > 0) || left === 0) confetti();
  }

  /* ---------- 수학 게임 목록 ---------- */
  function gamesPage() {
    document.title = "수학 게임 · 1you 수학교실";
    const best = maxTimeBest(), mBest = minMatchBest(), bBest = maxBalloonBest(), lBest = maxLineBest(), bgBest = minBingoBest(), pzDone = puzzleDoneCount(), mkBest = maxMakeBest(), udBest = minUpdownBest(), shBest = maxShopBest(), stBest = minStairsBest();
    app.innerHTML = `
      <section class="hero">
        <h1>수학 게임</h1>
        <p>재미있게 도전하면서 수학 실력을 키워 보세요.</p>
      </section>
      <div class="glist">
        <a class="gcard" href="#/game/time">
          ${ART.scene("time")}
          <span class="gcard-body">
            <b>60초 타임어택</b>
            <small>60초 동안 문제를 최대한 많이 맞혀 보세요. 연속으로 맞히면 콤보가 올라가요.</small>
            <span class="gcard-tag">${best > 0 ? `내 최고 기록 ${best}점` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/match">
          ${ART.scene("match")}
          <span class="gcard-body">
            <b>짝 맞추기</b>
            <small>카드 12장 속에서 문제와 답의 짝을 모두 찾아 보세요. 적게 누를수록 좋아요.</small>
            <span class="gcard-tag">${mBest > 0 ? `내 최소 기록 ${mBest}번` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/balloon">
          ${ART.scene("balloon")}
          <span class="gcard-body">
            <b>정답 풍선 터뜨리기</b>
            <small>떠오르는 풍선 중 정답 풍선을 터뜨려요</small>
            <span class="gcard-tag">${bBest > 0 ? `내 최고 기록 ${bBest}점` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/team">
          ${ART.scene("team")}
          <span class="gcard-body">
            <b>두 팀 대결</b>
            <small>전자칠판에서 두 팀이 나란히 풀어요</small>
            <span class="gcard-tag">바로 대결하기 →</span>
          </span>
        </a>
        <a class="gcard" href="#/game/line">
          ${ART.scene("line")}
          <span class="gcard-body">
            <b>수직선 점프</b>
            <small>개구리를 수직선의 알맞은 자리로 점프시켜요</small>
            <span class="gcard-tag">${lBest > 0 ? `내 최고 기록 ${lBest}점` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/bingo">
          ${ART.scene("bingo")}
          <span class="gcard-body">
            <b>수 빙고</b>
            <small>문제의 답을 빙고판에서 찾아 가로·세로·대각선 줄을 완성해요</small>
            <span class="gcard-tag">${bgBest > 0 ? `내 최고 기록 ${bgBest}초` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/puzzle">
          ${ART.scene("puzzle")}
          <span class="gcard-body">
            <b>도형 퍼즐</b>
            <small>패턴 블록으로 빈 모양을 빈틈없이 채워요</small>
            <span class="gcard-tag">완성한 단계 ${pzDone}/${PUZZLE_LEVELS.length}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/make">
          ${ART.scene("make")}
          <span class="gcard-body">
            <b>수 만들기 퍼즐</b>
            <small>수 카드와 +−×÷로 목표 수를 만들어요</small>
            <span class="gcard-tag">${mkBest > 0 ? `내 최고 기록 ${mkBest}문제` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/updown">
          ${ART.scene("updown")}
          <span class="gcard-body">
            <b>업다운 수 맞히기</b>
            <small>힌트를 보고 숨은 수를 적은 횟수로 맞혀요</small>
            <span class="gcard-tag">${udBest > 0 ? `내 최소 기록 ${udBest}번` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/shop">
          ${ART.scene("shop")}
          <span class="gcard-body">
            <b>문구점 거스름돈</b>
            <small>물건값을 동전·지폐로 내고 거스름돈을 계산해요</small>
            <span class="gcard-tag">${shBest > 0 ? `내 최고 기록 ${shBest}문제` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard" href="#/game/stairs">
          ${ART.scene("stairs")}
          <span class="gcard-body">
            <b>계단 오르기</b>
            <small>맞히면 한 칸 올라가고 틀리면 한 칸 내려가요</small>
            <span class="gcard-tag">${stBest > 0 ? `내 최소 기록 ${stBest}문제` : "바로 도전하기 →"}</span>
          </span>
        </a>
      </div>
      <h2 class="sec">1you 수학 게임</h2>
      ${GAMES.map(gm => `<a class="game" href="${gm.url}" target="_blank" rel="noopener"><span class="gi">${gm.icon}</span><span><b>${gm.name}</b><small>${gm.grades.join("·")}학년 · ${gm.desc}</small></span><span class="go">↗</span></a>`).join("")}`;
  }

  /* ---------- 60초 타임어택 ---------- */
  function timePickerPage(g) {
    document.title = "60초 타임어택 · 1you 수학교실";
    taGrade = g || taGrade || S.grade || 1;
    const on = gradeSkills(taGrade).filter(s => s.on);
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>60초 타임어택</h1>
          <p>학년과 배울 내용을 고르면 바로 60초 도전이 시작돼요.</p>
        </div>
        ${ART.scene("time")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === taGrade ? " on" : ""}" data-tgrade="${n}" role="tab" aria-selected="${n === taGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => {
              const best = timeBest(s.id);
              return `<a class="skill tskill" href="#/game/time/${s.id}">
                <span class="sname">${s.name}</span>
                ${best > 0 ? `<span class="tbest">🏆 최고 ${best}점</span>` : ""}
                <span class="smeta">${best > 0 ? "기록 깨기에 도전해요" : "처음 도전해요"}</span>
              </a>`;
            }).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-tgrade]").forEach(b => b.addEventListener("click", () => timePickerPage(+b.dataset.tgrade)));
  }

  function startTimeAttack(id) {
    stopTimers();
    const sk = SKILLS[id];
    taGrade = sk.grade;
    document.title = `60초 타임어택 · ${sk.name} · 1you 수학교실`;
    TA = {
      sk, score: 0, solved: 0, combo: 0, maxCombo: 0,
      endAt: Date.now() + TIME_SEC * 1000,
      p: null, v: {}, f: "a", state: "ask", lastQ: "",
      onSubmit: submitTime, onAdvance: null
    };
    drawTimeShell();
    nextTimeProblem();
    updateTimeBar();
    taTick = setInterval(updateTimeBar, 100);
  }

  function drawTimeShell() {
    const sk = TA.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/time" data-tback>← 배울 내용 고르기</a></nav>
      <div class="thud">
        <div class="thud-top">
          <span class="thud-title">⏱️ ${sk.grade}학년 · ${sk.name}</span>
          <div class="thud-nums">
            <span class="tchip score" id="ta-score">점수 0</span>
            <span class="tchip combo" id="ta-combo" style="display:none"></span>
            <span class="tchip sec" id="ta-sec">${TIME_SEC}초</span>
          </div>
        </div>
        <div class="tbar" id="ta-bar" aria-label="남은 시간"><i style="width:100%"></i></div>
      </div>
      <div id="ta-stage"></div>`;
    app.querySelector("[data-tback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      TA = null;
      if (location.hash !== "#/game/time") location.hash = "#/game/time";
      else timePickerPage(sk.grade);
    });
  }

  function updateTimeBar() {
    if (!TA || TA.state === "done") return;
    const left = Math.max(0, TA.endAt - Date.now());
    const sec = Math.ceil(left / 1000);
    const pct = (left / (TIME_SEC * 1000)) * 100;
    const low = sec <= 10;
    const bar = $("#ta-bar"), secEl = $("#ta-sec");
    if (bar) {
      bar.classList.toggle("low", low);
      const fill = bar.querySelector("i");
      if (fill) fill.style.width = pct + "%";
    }
    if (secEl) {
      secEl.textContent = `${sec}초`;
      secEl.classList.toggle("low", low);
    }
    if (left <= 0) finishTimeAttack();
  }

  function updateTimeHud() {
    const sc = $("#ta-score"), cb = $("#ta-combo");
    if (sc) sc.textContent = `점수 ${TA.score}`;
    if (cb) {
      if (TA.combo >= 1) {
        cb.style.display = "";
        cb.textContent = `🔥 ${TA.combo}콤보`;
      } else {
        cb.style.display = "none";
      }
    }
  }

  function nextTimeProblem() {
    if (!TA || TA.state === "done") return;
    let p, tries = 0;
    do { p = G[TA.sk.id](); tries++; } while (p.q === TA.lastQ && tries < 10);
    TA.lastQ = p.q;
    TA.p = p; TA.v = {}; TA.state = "ask";
    TA.f = defaultField(p);
    const stage = $("#ta-stage");
    if (!stage) return;
    stage.innerHTML = `
      <section class="qcard">
        <p class="qno">${TA.solved + 1}번 문제</p>
        <div class="q">${TA.p.q}</div>
        <div class="ans">${answerArea(TA.p, TA.v, TA.f)}</div>
        <div class="fb" role="status" aria-live="polite"></div>
      </section>
      ${keypad(TA.p)}`;
  }

  function submitTime(choice) {
    if (!TA || TA.state !== "ask") return;
    const p = TA.p, v = TA.v;
    if (p.type === "choice") v.c = choice;
    else if (!checkReadyOrShake(TA)) return;
    const ok = check(p, v);
    TA.solved++;
    S.days[today()] = (S.days[today()] || 0) + 1;
    save(true);
    beep(ok);
    const fb = app.querySelector(".fb");
    markChoices(p, choice);
    if (ok) {
      TA.score++;
      TA.combo++;
      if (TA.combo > TA.maxCombo) TA.maxCombo = TA.combo;
      TA.state = "right";
      updateTimeHud();
      if (fb) {
        fb.className = "fb good";
        fb.innerHTML = `<b>+1점!${TA.combo >= 2 ? ` 🔥 ${TA.combo}콤보!` : " 정답이에요!"}</b>`;
      }
      taNextTimer = setTimeout(nextTimeProblem, 320);
    } else {
      TA.combo = 0;
      TA.state = "wrong";
      updateTimeHud();
      if (fb) {
        fb.className = "fb bad";
        fb.innerHTML = `<b>정답은 ${answerHTML(p)}</b>`;
      }
      const pad = app.querySelector(".pad"); if (pad) pad.classList.add("off");
      taNextTimer = setTimeout(nextTimeProblem, 1000);
    }
  }

  function finishTimeAttack() {
    if (!TA || TA.state === "done") return;
    stopTimers();
    TA.state = "done";
    const sk = TA.sk, score = TA.score, solved = TA.solved, maxCombo = TA.maxCombo;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.time || typeof S.games.time !== "object") S.games.time = {};
    const prevBest = S.games.time[sk.id] || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) {
      S.games.time[sk.id] = score;
      save(true);
    }
    const best = S.games.time[sk.id] || 0;
    const msg = isNewBest && score > 0
      ? "최고 기록을 새로 썼어요! 정말 멋져요!"
      : score >= 10
        ? "빠르고 정확하게 잘 풀었어요!"
        : score > 0
          ? "잘했어요! 한 번 더 도전하면 더 높은 점수를 받을 수 있어요."
          : "괜찮아요! 다시 도전해서 첫 점수를 만들어 봐요.";
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/time">← 배울 내용 고르기</a></nav>
      <section class="result">
        <p class="rname">⏱️ 60초 타임어택 · ${sk.grade}학년 ${sk.name}</p>
        <div class="bigscore">${score}점</div>
        ${isNewBest && score > 0 ? `<div class="newbest">🎉 새 최고 기록!</div>` : ""}
        <h1>최고 기록 ${best}점</h1>
        <p>${TIME_SEC}초 동안 ${solved}문제를 풀고 ${score}문제를 맞혔어요.${maxCombo >= 2 ? ` 최대 ${maxCombo}콤보!` : ""}</p>
        <p>${msg}</p>
        <div class="row">
          <button type="button" class="btn fill" data-tagain>다시 하기</button>
          <a class="btn line" href="#/game/time">다른 내용 고르기</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-tagain]").addEventListener("click", () => startTimeAttack(sk.id));
    if (isNewBest && score > 0) confetti();
  }

  /* ---------- 짝 맞추기 ---------- */
  const matchSupport = {};
  function isMatchSkill(id) {
    if (id in matchSupport) return matchSupport[id];
    if (!G[id]) return (matchSupport[id] = false);
    const vals = new Set();
    for (let i = 0; i < 40 && vals.size < 6; i++) {
      const p = G[id]();
      if (p && (p.type === "num" || p.type === "dec")) vals.add(answerHTML(p));
    }
    return (matchSupport[id] = vals.size >= 6);
  }
  function cardSizeClass(html, kind) {
    const plain = String(html).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    const len = plain.length;
    if (kind === "a") return len <= 4 ? "sz-xl" : len <= 7 ? "sz-lg" : "sz-md";
    if (/<svg\b/i.test(html)) return "sz-svg";
    if (/class="eq"/.test(html) && len <= 13) return "sz-lg";
    if (len <= 14) return "sz-md";
    if (len <= 25) return "sz-sm";
    return "sz-xs";
  }
  function formatSec(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m ? `${m}분 ${s}초` : `${s}초`;
  }
  function shuffleArr(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function matchPickerPage(g) {
    document.title = "짝 맞추기 · 1you 수학교실";
    matchGrade = g || matchGrade || S.grade || 1;
    const on = gradeSkills(matchGrade).filter(s => isMatchSkill(s.id));
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>짝 맞추기</h1>
          <p>학년과 배울 내용을 고르면 문제 6개와 답 6개로 카드 게임이 시작돼요.</p>
        </div>
        ${ART.scene("match")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === matchGrade ? " on" : ""}" data-mgrade="${n}" role="tab" aria-selected="${n === matchGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => {
              const best = matchBest(s.id);
              return `<a class="skill tskill" href="#/game/match/${s.id}">
                <span class="sname">${s.name}</span>
                ${best > 0 ? `<span class="tbest">🏆 최소 ${best}번</span>` : ""}
                <span class="smeta">${best > 0 ? "더 적은 횟수에 도전해요" : "처음 도전해요"}</span>
              </a>`;
            }).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-mgrade]").forEach(b => b.addEventListener("click", () => matchPickerPage(+b.dataset.mgrade)));
  }

  function startMatch(id) {
    stopTimers();
    const sk = SKILLS[id];
    matchGrade = sk.grade;
    document.title = `짝 맞추기 · ${sk.name} · 1you 수학교실`;
    const pairs = [];
    const usedAns = new Set();
    for (let tries = 0; pairs.length < 6 && tries < 400; tries++) {
      const p = G[id]();
      if (!p || (p.type !== "num" && p.type !== "dec")) continue;
      const aText = answerHTML(p);
      if (usedAns.has(aText)) continue;
      usedAns.add(aText);
      pairs.push({ idx: pairs.length, q: p.q, a: aText });
    }
    const cards = shuffleArr(pairs.flatMap(pr => [
      { pair: pr.idx, kind: "q", html: pr.q, flipped: false, matched: false },
      { pair: pr.idx, kind: "a", html: pr.a, flipped: false, matched: false }
    ]));
    M = { sk, cards, open: [], flips: 0, matched: 0, startAt: Date.now(), lock: false, done: false };
    drawMatch();
    mTick = setInterval(() => {
      if (!M || M.done) return;
      const el = $("#m-time");
      if (el) el.textContent = `⏱️ ${formatSec(Math.floor((Date.now() - M.startAt) / 1000))}`;
    }, 250);
  }

  function drawMatch() {
    const sk = M.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/match">← 배울 내용 고르기</a></nav>
      <div class="thud">
        <div class="thud-top">
          <span class="thud-title">🃏 ${sk.grade}학년 · ${sk.name}</span>
          <div class="thud-nums">
            <span class="tchip score" id="m-pairs">맞힌 짝 0/6</span>
            <span class="tchip" id="m-flips">누른 횟수 0번</span>
            <span class="tchip sec" id="m-time">⏱️ 0초</span>
          </div>
        </div>
      </div>
      <div class="mgrid" id="m-grid">
        ${M.cards.map((c, i) => `
          <button type="button" class="mcard" data-mi="${i}" aria-label="${i + 1}번 카드 뒤집기">
            <span class="mcard-in">
              <span class="mface mfront"><span class="mnum">${i + 1}</span><span class="mq">?</span></span>
              <span class="mface mback">
                <span class="mkind ${c.kind}">${c.kind === "q" ? "문제" : "답"}</span>
                <span class="mbody ${cardSizeClass(c.html, c.kind)}">${c.html}</span>
              </span>
            </span>
          </button>`).join("")}
      </div>`;
    $("#m-grid").addEventListener("click", e => {
      const btn = e.target.closest("[data-mi]");
      if (btn) flipMatchCard(+btn.dataset.mi);
    });
  }

  function flipMatchCard(idx) {
    if (!M || M.done || M.lock) return;
    const c = M.cards[idx];
    if (!c || c.flipped || c.matched) return;
    const btn = app.querySelector(`[data-mi="${idx}"]`);
    c.flipped = true;
    M.flips++;
    if (btn) btn.classList.add("flip");
    const flEl = $("#m-flips");
    if (flEl) flEl.textContent = `누른 횟수 ${M.flips}번`;
    M.open.push(idx);
    if (M.open.length < 2) return;

    const [i1, i2] = M.open;
    const c1 = M.cards[i1], c2 = M.cards[i2];
    const b1 = app.querySelector(`[data-mi="${i1}"]`), b2 = app.querySelector(`[data-mi="${i2}"]`);
    if (c1.pair === c2.pair && c1.kind !== c2.kind) {
      c1.matched = true;
      c2.matched = true;
      M.open = [];
      M.matched++;
      [b1, b2].forEach(b => { if (b) { b.classList.add("done"); b.disabled = true; } });
      S.days[today()] = (S.days[today()] || 0) + 1;
      save(true);
      beep(true);
      const prEl = $("#m-pairs");
      if (prEl) prEl.textContent = `맞힌 짝 ${M.matched}/6`;
      if (M.matched === M.cards.length / 2) {
        M.done = true;
        const elapsed = Math.max(1, Math.floor((Date.now() - M.startAt) / 1000));
        clearInterval(mTick); mTick = null;
        mFlipTimer = setTimeout(() => finishMatch(elapsed), 650);
      }
    } else {
      M.lock = true;
      [b1, b2].forEach(b => { if (b) b.classList.add("miss"); });
      beep(false);
      mFlipTimer = setTimeout(() => {
        if (!M || M.done) return;
        c1.flipped = false;
        c2.flipped = false;
        [b1, b2].forEach(b => { if (b) b.classList.remove("flip", "miss"); });
        M.open = [];
        M.lock = false;
      }, 1000);
    }
  }

  function finishMatch(elapsed) {
    if (!M) return;
    stopTimers();
    const sk = M.sk, flips = M.flips;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.match || typeof S.games.match !== "object") S.games.match = {};
    const prevBest = S.games.match[sk.id] || 0;
    const isNewBest = !prevBest || flips < prevBest;
    if (isNewBest) {
      S.games.match[sk.id] = flips;
      save(true);
    }
    const best = S.games.match[sk.id];
    const msg = flips === 12
      ? "한 번도 안 틀리고 모두 맞혔어요! 정말 대단해요!"
      : isNewBest
        ? "가장 적은 횟수로 최고 기록을 세웠어요!"
        : "모든 짝을 잘 찾았어요! 더 적은 횟수에 도전해 보세요.";
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/match">← 배울 내용 고르기</a></nav>
      <section class="result">
        <p class="rname">🃏 짝 맞추기 · ${sk.grade}학년 ${sk.name}</p>
        <div class="bigscore">${flips}번</div>
        ${isNewBest ? `<div class="newbest">🎉 새 최고 기록!</div>` : ""}
        <h1>짝 6개를 모두 맞혔어요!</h1>
        <p>걸린 시간 ${formatSec(elapsed)} · 이 단원 최소 기록 ${best}번</p>
        <p>${msg}</p>
        <div class="row">
          <button type="button" class="btn fill" data-magain>다시 하기</button>
          <a class="btn line" href="#/game/match">다른 내용 고르기</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-magain]").addEventListener("click", () => startMatch(sk.id));
    confetti();
  }

  /* ---------- 정답 풍선 터뜨리기 ---------- */
  const BALLOON_TOTAL = 15;
  const BALLOON_LIVES = 3;
  const balloonSupport = {};
  function isBalloonSkill(id) {
    if (id in balloonSupport) return balloonSupport[id];
    if (!G[id]) return (balloonSupport[id] = false);
    for (let i = 0; i < 40; i++) {
      const p = G[id]();
      if (p && (p.type === "num" || p.type === "dec")) return (balloonSupport[id] = true);
    }
    return (balloonSupport[id] = false);
  }

  function swapDigits(n) {
    const s = String(n);
    const out = [];
    if (s.length >= 2) {
      const a = s.split("");
      [a[a.length - 2], a[a.length - 1]] = [a[a.length - 1], a[a.length - 2]];
      const v1 = +a.join("");
      if (v1 !== n) out.push(v1);
      if (s.length >= 3) {
        const b = s.split("");
        [b[0], b[1]] = [b[1], b[0]];
        if (b[0] !== "0") {
          const v2 = +b.join("");
          if (v2 !== n) out.push(v2);
        }
      }
    }
    return out;
  }

  function makeBalloonChoices(p) {
    const ansText = answerHTML(p);
    const wrongs = [];
    const seen = new Set([ansText]);
    const pushVal = (t) => {
      if (wrongs.length < 4 && !seen.has(t)) { seen.add(t); wrongs.push(t); return true; }
      return false;
    };

    if (p.type === "dec") {
      const ansStr = String(+p.ans.toFixed(6));
      const dot = ansStr.indexOf(".");
      const dp = dot >= 0 ? ansStr.length - dot - 1 : 0;
      const pow = 10 ** dp;
      const scaled = Math.round(p.ans * pow);
      const fmt = s => (dp > 0 ? (s / pow).toFixed(dp) : String(s));
      // 최소 2개는 마지막 자리 ±1 (또는 ±1·±2)
      const tight = shuffleArr([scaled + 1, scaled - 1].filter(s => s >= 0 && s !== scaled));
      for (const s of tight) pushVal(fmt(s));
      const near = [
        scaled + 2, scaled - 2, scaled + 10, scaled - 10,
        scaled + 3, scaled - 3, scaled + 5, scaled - 5,
        scaled + 20, scaled - 20, ...swapDigits(scaled)
      ];
      if (dp >= 2) near.push(scaled + 100, scaled - 100);
      const clean = shuffleArr([...new Set(near.filter(s => Number.isInteger(s) && s >= 0 && s !== scaled))]);
      const prefer = clean.filter(s => dp === 0 || s % 10 !== 0);
      const rest = clean.filter(s => dp > 0 && s % 10 === 0);
      for (const s of [...prefer, ...rest]) {
        if (wrongs.length >= 4) break;
        pushVal(fmt(s));
      }
      for (let k = 1; wrongs.length < 4 && k < 50; k++) {
        for (const s of [scaled + k, scaled - k]) {
          if (s >= 0 && s !== scaled && pushVal(fmt(s))) break;
        }
      }
    } else {
      const ans = p.ans;
      const fmt = n => n.toLocaleString("ko-KR");
      if (ans <= 20) {
        // 작은 수(20 이하): ±1·±2·±3 안에서 먼저 고르기
        const close = shuffleArr([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans - 3].filter(x => x >= 0 && x !== ans));
        for (const x of close) pushVal(fmt(x));
        for (const x of [ans + 4, ans - 4, ans + 5, ans - 5, ans + 6]) {
          if (x >= 0 && x !== ans) pushVal(fmt(x));
        }
      } else {
        // 20보다 큰 수: 최소 2개는 ±1(가장 작은 자리 ±1)
        for (const x of shuffleArr([ans + 1, ans - 1])) pushVal(fmt(x));
        const raw = [ans + 2, ans - 2, ans + 10, ans - 10, ...swapDigits(ans)];
        if (ans >= 1000) {
          let u = 10;
          while (ans % (u * 10) === 0 && u * 10 <= ans) u *= 10;
          raw.push(ans + u, ans - u, ans + u * 2, ans - u * 2, ans + 100, ans - 100);
        }
        raw.push(ans + 3, ans - 3, ans + 5, ans - 5, ans + 20, ans - 20);
        const clean = shuffleArr([...new Set(raw.filter(x => Number.isInteger(x) && x >= 0 && x !== ans))]);
        for (const x of clean) {
          if (wrongs.length >= 4) break;
          pushVal(fmt(x));
        }
      }
      for (let k = 1; wrongs.length < 4 && k < 50; k++) {
        for (const x of [ans + k, ans - k]) {
          if (x >= 0 && x !== ans && pushVal(fmt(x))) break;
        }
      }
    }
    return shuffleArr([{ text: ansText, ok: true }, ...wrongs.slice(0, 4).map(text => ({ text, ok: false }))]);
  }

  function balloonPickerPage(g) {
    document.title = "정답 풍선 터뜨리기 · 1you 수학교실";
    blGrade = g || blGrade || S.grade || 1;
    const on = gradeSkills(blGrade).filter(s => isBalloonSkill(s.id));
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>정답 풍선 터뜨리기</h1>
          <p>학년과 배울 내용을 고르면 떠오르는 풍선 속에서 정답을 찾는 게임이 시작돼요.</p>
        </div>
        ${ART.scene("balloon")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === blGrade ? " on" : ""}" data-bgrade="${n}" role="tab" aria-selected="${n === blGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => {
              const best = balloonBest(s.id);
              return `<a class="skill tskill" href="#/game/balloon/${s.id}">
                <span class="sname">${s.name}</span>
                ${best > 0 ? `<span class="tbest">🏆 최고 ${best}점</span>` : ""}
                <span class="smeta">${best > 0 ? "기록 깨기에 도전해요" : "처음 도전해요"}</span>
              </a>`;
            }).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-bgrade]").forEach(b => b.addEventListener("click", () => balloonPickerPage(+b.dataset.bgrade)));
  }

  function startBalloon(id) {
    stopTimers();
    const sk = SKILLS[id];
    blGrade = sk.grade;
    document.title = `정답 풍선 터뜨리기 · ${sk.name} · 1you 수학교실`;
    B = { sk, idx: 0, score: 0, lives: BALLOON_LIVES, wrongs: [], p: null, lastQ: "", locked: false, done: false, round: 0 };
    drawBalloonShell();
    nextBalloonProblem();
    setTimeout(() => {
      if (!B || B.done) return;
      const qc = $("#bl-qcard");
      if (qc) qc.scrollIntoView({ behavior: "auto", block: "start" });
    }, 80);
  }

  function drawBalloonShell() {
    const sk = B.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/balloon" data-bback>← 배울 내용 고르기</a></nav>
      <div class="thud">
        <div class="thud-top">
          <span class="thud-title">🎈 ${sk.grade}학년 · ${sk.name}</span>
          <div class="thud-nums">
            <span class="tchip" id="bl-prog">1 / ${BALLOON_TOTAL}</span>
            <span class="tchip score" id="bl-score">점수 0</span>
            <span class="tchip lives" id="bl-lives" aria-label="남은 목숨 ${BALLOON_LIVES}개">${"❤️".repeat(BALLOON_LIVES)}</span>
          </div>
        </div>
      </div>
      <section class="bl-qcard" id="bl-qcard"></section>
      <div class="bl-sky" id="bl-sky" aria-label="떠오르는 풍선 영역"></div>`;
    app.querySelector("[data-bback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      B = null;
      if (location.hash !== "#/game/balloon") location.hash = "#/game/balloon";
      else balloonPickerPage(sk.grade);
    });
  }

  function updateBalloonHud() {
    if (!B) return;
    const pr = $("#bl-prog"), sc = $("#bl-score"), lv = $("#bl-lives");
    if (pr) pr.textContent = `${Math.min(B.idx + 1, BALLOON_TOTAL)} / ${BALLOON_TOTAL}`;
    if (sc) sc.textContent = `점수 ${B.score}`;
    if (lv) {
      lv.textContent = "❤️".repeat(Math.max(0, B.lives)) + "🤍".repeat(Math.max(0, BALLOON_LIVES - B.lives));
      lv.setAttribute("aria-label", `남은 목숨 ${Math.max(0, B.lives)}개`);
    }
  }

  function nextBalloonProblem() {
    if (!B || B.done) return;
    if (B.idx >= BALLOON_TOTAL || B.lives <= 0) return finishBalloon();
    let p = null;
    for (let tries = 0; tries < 80; tries++) {
      const cand = G[B.sk.id]();
      if (!cand || (cand.type !== "num" && cand.type !== "dec")) continue;
      p = cand;
      if (cand.q !== B.lastQ || tries > 20) break;
    }
    if (!p) return finishBalloon();
    B.p = p;
    B.lastQ = p.q;
    B.locked = false;
    B.round++;
    const round = B.round;
    updateBalloonHud();

    const qcard = $("#bl-qcard"), sky = $("#bl-sky");
    if (!qcard || !sky) return;
    qcard.innerHTML = `<div class="q">${p.q}</div>`;

    const choices = makeBalloonChoices(p);
    const colors = shuffleArr(["c-blue", "c-green", "c-red", "c-yellow", "c-purple", "c-teal"]).slice(0, 5);
    const lanes = shuffleArr([0.02, 0.25, 0.5, 0.75, 0.98]).map(v => Math.max(0.01, Math.min(0.99, +(v + (Math.random() * 0.06 - 0.03)).toFixed(3))));
    const baseDur = Math.max(4.8, 9.2 - B.score * 0.28);
    const delays = shuffleArr([0, 0.42, 0.85, 1.28, 1.7]).map(d => +(d * (baseDur / 9.2)).toFixed(2));

    sky.classList.remove("paused");
    sky.style.setProperty("--dist", `${Math.max(360, sky.clientHeight) + 170}px`);
    sky.innerHTML = `<div class="bl-toast" id="bl-toast" hidden role="status" aria-live="polite"></div>`;

    let recordedWrong = false;
    const recordWrong = () => {
      if (!recordedWrong) {
        recordedWrong = true;
        B.wrongs.push({ q: p.q, ans: answerHTML(p), why: p.why });
      }
    };

    choices.forEach((ch, i) => {
      const lane = document.createElement("div");
      lane.className = "bl-lane";
      const dur = +(baseDur * (0.88 + Math.random() * 0.26)).toFixed(2);
      lane.style.setProperty("--lane", String(lanes[i]));
      lane.style.setProperty("--dur", `${dur}s`);
      lane.style.setProperty("--delay", `${delays[i]}s`);

      const btn = document.createElement("button");
      btn.type = "button";
      const sz = ch.text.length >= 7 ? " sz-xs" : ch.text.length >= 5 ? " sz-sm" : "";
      btn.className = `bl-btn ${colors[i]}${sz}`;
      btn.textContent = ch.text;
      btn.setAttribute("aria-label", `풍선 ${ch.text}`);

      const str = document.createElement("span");
      str.className = "bl-str";
      str.setAttribute("aria-hidden", "true");

      lane.append(btn, str);
      sky.appendChild(lane);

      btn.addEventListener("click", () => {
        if (!B || B.done || B.locked || B.round !== round || btn.disabled) return;
        if (ch.ok) {
          B.locked = true;
          B.score++;
          S.days[today()] = (S.days[today()] || 0) + 1;
          save(true);
          beep(true);
          sky.classList.add("paused");
          lane.classList.add("popping");
          btn.classList.add("pop");
          updateBalloonHud();
          blTimer = setTimeout(() => {
            if (!B || B.done || B.round !== round) return;
            B.idx++;
            if (B.idx >= BALLOON_TOTAL) finishBalloon();
            else nextBalloonProblem();
          }, 420);
        } else {
          btn.disabled = true;
          btn.classList.add("shake-b", "wrong");
          B.lives--;
          recordWrong();
          beep(false);
          updateBalloonHud();
          if (B.lives <= 0) {
            B.locked = true;
            sky.classList.add("paused");
            const toast = $("#bl-toast");
            if (toast) {
              toast.className = "bl-toast bad";
              toast.innerHTML = `정답은 ${answerHTML(p)}예요!`;
              toast.hidden = false;
            }
            blTimer = setTimeout(() => {
              if (!B || B.done || B.round !== round) return;
              finishBalloon();
            }, 1150);
          }
        }
      });

      if (ch.ok) {
        lane.addEventListener("animationend", e => {
          if (e.target !== lane || !B || B.done || B.locked || B.round !== round) return;
          B.locked = true;
          B.lives--;
          recordWrong();
          beep(false);
          sky.classList.add("paused");
          updateBalloonHud();
          const toast = $("#bl-toast");
          if (toast) {
            toast.className = "bl-toast bad";
            toast.innerHTML = `풍선을 놓쳤어요! 정답은 ${answerHTML(p)}`;
            toast.hidden = false;
          }
          blTimer = setTimeout(() => {
            if (!B || B.done || B.round !== round) return;
            B.idx++;
            if (B.lives <= 0 || B.idx >= BALLOON_TOTAL) finishBalloon();
            else nextBalloonProblem();
          }, 1200);
        });
      }
    });
  }

  function finishBalloon() {
    if (!B || B.done) return;
    stopTimers();
    B.done = true;
    const sk = B.sk, score = B.score, wrongs = B.wrongs;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.balloon || typeof S.games.balloon !== "object") S.games.balloon = {};
    const prevBest = S.games.balloon[sk.id] || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) {
      S.games.balloon[sk.id] = score;
      save(true);
    }
    const best = S.games.balloon[sk.id] || 0;
    const msg = score === BALLOON_TOTAL
      ? "15문제를 모두 맞혔어요! 정말 대단해요!"
      : isNewBest && score > 0
        ? "최고 기록을 새로 세웠어요! 멋져요!"
        : score > 0
          ? "잘했어요! 다시 도전해서 더 많은 풍선을 터뜨려 보세요."
          : "괜찮아요! 차근차근 다시 도전해 봐요.";
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/balloon">← 배울 내용 고르기</a></nav>
      <section class="result">
        <p class="rname">🎈 정답 풍선 터뜨리기 · ${sk.grade}학년 ${sk.name}</p>
        <div class="bigscore">${score}점</div>
        ${isNewBest && score > 0 ? `<div class="newbest">🎉 새 최고 기록!</div>` : ""}
        <h1>최고 기록 ${best}점</h1>
        <p>${BALLOON_TOTAL}문제 중 ${score}문제를 맞혔어요.</p>
        <p>${msg}</p>
        ${wrongs.length ? `
          <div class="bl-wrongs">
            <h2>틀린 문제 다시 보기 (${wrongs.length}개)</h2>
            ${wrongs.map(w => `
              <article class="bl-witem">
                <div class="bl-wq">${w.q}</div>
                <div class="bl-wans">정답: ${w.ans}</div>
                <p class="bl-wwhy">${w.why}</p>
              </article>`).join("")}
          </div>` : ""}
        <div class="row">
          <button type="button" class="btn fill" data-bagain>다시 하기</button>
          <a class="btn line" href="#/game/balloon">다른 내용 고르기</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-bagain]").addEventListener("click", () => startBalloon(sk.id));
    if (score === BALLOON_TOTAL || (isNewBest && score > 0)) confetti();
  }

  /* ---------- 두 팀 대결 ---------- */
  function teamPickerPage(g) {
    document.title = "두 팀 대결 · 1you 수학교실";
    tmGrade = g || tmGrade || S.grade || 1;
    const on = gradeSkills(tmGrade).filter(s => isBalloonSkill(s.id));
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>두 팀 대결</h1>
          <p>교실 전자칠판에서 파랑 팀과 빨강 팀이 나란히 서서 먼저 목표 점수에 도전해요.</p>
        </div>
        ${ART.scene("team")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === tmGrade ? " on" : ""}" data-tmgrade="${n}" role="tab" aria-selected="${n === tmGrade}">${n}학년</button>`).join("")}
      </div>
      <div class="tm-goal-row">
        <span class="tm-goal-lbl">목표 점수</span>
        <div class="gpicks" role="radiogroup" aria-label="목표 점수 고르기">
          ${[5, 10, 15].map(n => `<button type="button" class="gpick${n === tmGoal ? " on" : ""}" data-tmgoal="${n}" role="radio" aria-checked="${n === tmGoal}">${n}점</button>`).join("")}
        </div>
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => `<a class="skill tskill" href="#/game/team/${s.id}">
              <span class="sname">${s.name}</span>
              <span class="smeta">목표 ${tmGoal}점 대결 시작 →</span>
            </a>`).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-tmgrade]").forEach(b => b.addEventListener("click", () => teamPickerPage(+b.dataset.tmgrade)));
    app.querySelectorAll("[data-tmgoal]").forEach(b => b.addEventListener("click", () => {
      tmGoal = +b.dataset.tmgoal;
      teamPickerPage(tmGrade);
    }));
  }

  function makeTeamProblem(skId, lastQ) {
    let p = null;
    for (let tries = 0; tries < 80; tries++) {
      const cand = G[skId]();
      if (!cand || (cand.type !== "num" && cand.type !== "dec")) continue;
      p = cand;
      if (cand.q !== lastQ || tries > 20) break;
    }
    return p;
  }

  const decSupport = {};
  function skillHasDec(id) {
    if (id in decSupport) return decSupport[id];
    if (!G[id]) return (decSupport[id] = false);
    for (let i = 0; i < 40; i++) {
      const p = G[id]();
      if (p && p.type === "dec") return (decSupport[id] = true);
    }
    return (decSupport[id] = false);
  }

  function teamPanelHTML(idx, cls, name, allowDec) {
    const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "⌫"];
    return `
      <section class="tm-side ${cls}" id="tm-side-${idx}" aria-label="${name}">
        <div class="tm-side-head">
          <span class="tm-badge">${name}</span>
          <span class="tm-fb" id="tm-fb-${idx}" aria-live="polite"></span>
        </div>
        <div class="tm-qbox">
          <div class="tm-q" id="tm-q-${idx}">준비하세요!</div>
        </div>
        <div class="tm-ans empty" id="tm-ans-${idx}" aria-live="polite"></div>
        <div class="tm-pad" id="tm-pad-${idx}">
          ${keys.map(k => `<button type="button" data-tk="${k}"${k === "." ? ` data-tdot="${idx}"${allowDec ? "" : " disabled"}` : ""} aria-label="${k === "⌫" ? "지우기" : k === "." ? "소수점" : k}">${k}</button>`).join("")}
          <button type="button" class="tm-ok" data-tk="ok">확인</button>
        </div>
      </section>`;
  }

  function startTeam(id) {
    stopTimers();
    const sk = SKILLS[id];
    const allowDec = skillHasDec(id);
    tmGrade = sk.grade;
    document.title = `두 팀 대결 · ${sk.name} · 1you 수학교실`;
    TM = {
      sk, goal: tmGoal, phase: "countdown", allowDec,
      teams: [
        { id: 0, cls: "blue", name: "🔵 파랑 팀", score: 0, p: null, val: "", lastQ: "", locked: false, lockTimer: null, flashTimer: null },
        { id: 1, cls: "red", name: "🔴 빨강 팀", score: 0, p: null, val: "", lastQ: "", locked: false, lockTimer: null, flashTimer: null }
      ]
    };

    app.innerHTML = `
      <div class="tm-stage tm-play" id="tm-stage">
        <div class="tm-top">
          <nav class="crumb"><a href="#/game/team" data-tmback>← 배울 내용 고르기</a></nav>
          <span class="tm-title-tag">⚔️ ${sk.grade}학년 · ${sk.name}</span>
        </div>
        <div class="tm-hud">
          <div class="tm-scores">
            <div class="tm-sc blue"><span class="tm-sc-name">🔵 파랑 팀</span><span class="tm-sc-num" id="tm-sc-0">0</span></div>
            <span class="tm-goal-badge">목표 ${TM.goal}점</span>
            <div class="tm-sc red"><span class="tm-sc-num" id="tm-sc-1">0</span><span class="tm-sc-name">🔴 빨강 팀</span></div>
          </div>
          <div class="tm-tug" aria-label="줄다리기 진행 막대">
            <div class="tm-tug-blue" id="tm-tug-blue"></div>
            <div class="tm-tug-mid"></div>
            <div class="tm-tug-knot" id="tm-tug-knot" aria-hidden="true">⚔️</div>
          </div>
        </div>
        <div class="tm-board-wrap">
          <div class="tm-board">
            ${teamPanelHTML(0, "blue", "🔵 파랑 팀", allowDec)}
            ${teamPanelHTML(1, "red", "🔴 빨강 팀", allowDec)}
          </div>
          <div class="tm-cd" id="tm-cd" role="status" aria-live="assertive">
            <div class="tm-cd-num" id="tm-cd-num">3</div>
            <div class="tm-cd-sub">두 팀 모두 준비하세요!</div>
          </div>
        </div>
      </div>`;

    app.querySelector("[data-tmback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      TM = null;
      if (location.hash !== "#/game/team") location.hash = "#/game/team";
      else teamPickerPage(sk.grade);
    });

    [0, 1].forEach(tid => {
      const pad = $(`#tm-pad-${tid}`);
      if (!pad) return;
      pad.addEventListener("pointerdown", e => {
        const btn = e.target.closest("button[data-tk]");
        if (!btn || btn.disabled) return;
        e.preventDefault();
        btn.classList.add("hit");
        setTimeout(() => btn.classList.remove("hit"), 110);
        handleTeamKey(tid, btn.dataset.tk);
      });
    });

    const syncTeamTop = () => {
      const st = $("#tm-stage");
      if (!st) return;
      const topEl = document.querySelector(".top");
      const h = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 60;
      st.style.setProperty("--tm-top-h", `${h}px`);
    };
    syncTeamTop();
    if (!window._tmResizeBound) {
      window._tmResizeBound = true;
      window.addEventListener("resize", () => {
        const st = $("#tm-stage");
        if (!st) return;
        const topEl = document.querySelector(".top");
        const h = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 60;
        st.style.setProperty("--tm-top-h", `${h}px`);
      });
    }

    setTimeout(() => {
      if (!TM || TM.phase === "done") return;
      syncTeamTop();
      const st = $("#tm-stage");
      if (st) st.scrollIntoView({ behavior: "auto", block: "start" });
    }, 80);
    runTeamCountdown(3);
  }

  function runTeamCountdown(n) {
    if (!TM || TM.phase !== "countdown") return;
    const cd = $("#tm-cd"), numEl = $("#tm-cd-num");
    if (n > 0) {
      if (numEl) {
        numEl.textContent = String(n);
        numEl.style.animation = "none";
        void numEl.offsetWidth;
        numEl.style.animation = "";
      }
      tmCdTimer = setTimeout(() => runTeamCountdown(n - 1), 750);
    } else {
      TM.phase = "play";
      if (cd) cd.hidden = true;
      beep(true);
      nextTeamProblem(0);
      nextTeamProblem(1);
    }
  }

  function updateTeamHud() {
    if (!TM) return;
    const b = TM.teams[0].score, r = TM.teams[1].score;
    const s0 = $("#tm-sc-0"), s1 = $("#tm-sc-1");
    if (s0) s0.textContent = String(b);
    if (s1) s1.textContent = String(r);
    const pct = b >= TM.goal ? 96 : r >= TM.goal ? 4 : Math.max(8, Math.min(92, 50 + ((b - r) / TM.goal) * 42));
    const bar = $("#tm-tug-blue"), knot = $("#tm-tug-knot");
    if (bar) bar.style.width = `${pct}%`;
    if (knot) knot.style.left = `${pct}%`;
  }

  function renderTeamAns(tid) {
    if (!TM) return;
    const t = TM.teams[tid];
    const el = $(`#tm-ans-${tid}`);
    if (!el) return;
    el.textContent = t.val;
    el.classList.toggle("empty", !t.val);
  }

  function nextTeamProblem(tid) {
    if (!TM || TM.phase !== "play") return;
    const t = TM.teams[tid];
    const p = makeTeamProblem(TM.sk.id, t.lastQ);
    if (!p) return;
    t.p = p;
    t.lastQ = p.q;
    t.val = "";
    const qEl = $(`#tm-q-${tid}`);
    if (qEl) qEl.innerHTML = p.q;
    const dot = app.querySelector(`[data-tdot="${tid}"]`);
    if (dot) dot.disabled = !(TM.allowDec && p.type === "dec");
    renderTeamAns(tid);
  }

  function handleTeamKey(tid, k) {
    if (!TM || TM.phase !== "play") return;
    const t = TM.teams[tid];
    if (!t || !t.p || t.locked) return;
    if (k === "ok") return submitTeam(tid);
    if (k === "⌫") {
      t.val = t.val.slice(0, -1);
      return renderTeamAns(tid);
    }
    if (k === ".") {
      if (t.p.type === "dec" && !t.val.includes(".")) {
        t.val = (t.val || "0") + ".";
        renderTeamAns(tid);
      }
      return;
    }
    if (/^\d$/.test(k) && t.val.replace(".", "").length < 10) {
      t.val = t.val === "0" ? k : t.val + k;
      renderTeamAns(tid);
    }
  }

  function submitTeam(tid) {
    if (!TM || TM.phase !== "play") return;
    const t = TM.teams[tid];
    if (!t || !t.p || t.locked) return;
    const ansEl = $(`#tm-ans-${tid}`);
    const ready = t.val && t.val !== "." && !t.val.endsWith(".");
    if (!ready) {
      if (ansEl) { ansEl.classList.remove("shake-a"); void ansEl.offsetWidth; ansEl.classList.add("shake-a"); }
      return;
    }
    const side = $(`#tm-side-${tid}`), fb = $(`#tm-fb-${tid}`), pad = $(`#tm-pad-${tid}`);
    const ok = check(t.p, { a: t.val });
    if (ok) {
      t.score++;
      updateTeamHud();
      beep(true);
      if (fb) { fb.className = "tm-fb ok"; fb.textContent = "+1점! 정답!"; }
      if (side) {
        side.classList.remove("flash-ok");
        void side.offsetWidth;
        side.classList.add("flash-ok");
      }
      clearTimeout(t.flashTimer);
      t.flashTimer = setTimeout(() => {
        if (side) side.classList.remove("flash-ok");
        if (fb && fb.classList.contains("ok")) fb.textContent = "";
      }, 450);
      if (t.score >= TM.goal) return finishTeam(tid);
      nextTeamProblem(tid);
    } else {
      t.locked = true;
      t.val = "";
      renderTeamAns(tid);
      beep(false);
      if (pad) pad.classList.add("locked");
      if (side) { side.classList.remove("shake-ng"); void side.offsetWidth; side.classList.add("shake-ng"); }
      if (fb) { fb.className = "tm-fb ng"; fb.textContent = "틀렸어요! 잠시 멈춤"; }
      clearTimeout(t.lockTimer);
      t.lockTimer = setTimeout(() => {
        if (!TM || TM.phase !== "play") return;
        t.locked = false;
        if (pad) pad.classList.remove("locked");
        if (side) side.classList.remove("shake-ng");
        if (fb && fb.classList.contains("ng")) fb.textContent = "";
      }, 1500);
    }
  }

  function finishTeam(winIdx) {
    if (!TM || TM.phase === "done") return;
    stopTimers();
    TM.phase = "done";
    const sk = TM.sk, w = TM.teams[winIdx], b = TM.teams[0].score, r = TM.teams[1].score;
    app.innerHTML = `
      <div class="tm-stage">
        <nav class="crumb"><a href="#/game/team">← 배울 내용 고르기</a></nav>
        <section class="tm-win ${w.cls}">
          <p class="rname">⚔️ 두 팀 대결 · ${sk.grade}학년 ${sk.name}</p>
          <h1>${w.name} 승리!</h1>
          <div class="tm-win-score">
            <span class="b">🔵 ${b}</span>
            <span>:</span>
            <span class="r">${r} 🔴</span>
          </div>
          <div class="row">
            <button type="button" class="btn fill" data-tmagain>다시 하기</button>
            <a class="btn line" href="#/game/team">다른 내용 고르기</a>
            <a class="btn line" href="#/games">수학 게임 목록</a>
          </div>
        </section>
      </div>`;
    app.querySelector("[data-tmagain]").addEventListener("click", () => startTeam(sk.id));
    confetti();
  }

  /* ---------- 수직선 점프 ---------- */
  const LINE_TOTAL = 10;
  const LINE_DESC = {
    1: "0~20 자연수 (1씩 눈금)",
    2: "0~100 5씩 뛰기 (5의 배수)",
    3: "분수(0~1)와 소수 한 자리",
    4: "진분수·가분수·대분수와 소수 두 자리",
    5: "0이 아닌 시작점 · 같은 크기의 분수와 소수",
    6: "분수·소수 바꾸어 수직선에서 찾기"
  };
  const lnR = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const lnPick = a => a[Math.floor(Math.random() * a.length)];
  const lnF = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const lnM = (w, n, d) => (w ? `${w}${lnF(n, d)}` : lnF(n, d));
  const lnGcd = (a, b) => (b ? lnGcd(b, a % b) : Math.abs(a));
  const LN_DIG = "영일이삼사오육칠팔구";
  const j = (x, t) => {
    const s = String(x), fr = [...s.matchAll(/class="fr"><span>(\d+)<\/span>/g)].pop();
    const plain = fr ? fr[1] : s.replace(/<[^>]*>/g, "").replace(/[□\s]/g, "");
    const last = plain.slice(-1);
    let syl = last;
    if (/\d/.test(last)) syl = /0$/.test(plain) && !plain.includes(".") && plain !== "0" ? "십" : LN_DIG[+last];
    const k = syl.charCodeAt(0) - 0xac00, jong = k >= 0 && k < 11172 ? k % 28 : 0, has = jong > 0;
    const P = { 은는: has ? "은" : "는", 이가: has ? "이" : "가", 을를: has ? "을" : "를", 과와: has ? "과" : "와",
      으로: has && jong !== 8 ? "으로" : "로", 이에요: has ? "이에요" : "예요", 이라서: has ? "이라서" : "라서" };
    return s + P[t];
  };
  const lnFracRead = (n, d) => `${d}분의 ${n}`;
  const lnMixRead = (w, n, d) => (w ? `${j(w, "과와")} ${d}분의 ${n}` : `${d}분의 ${n}`);

  function makeLineProblem(grade, lastKey) {
    for (let tries = 0; tries < 25; tries++) {
      const p = buildLineProblem(grade);
      if (p.key !== lastKey || tries > 15) return p;
    }
    return buildLineProblem(grade);
  }

  function buildLineProblem(grade) {
    if (grade === 1) {
      const k = lnPick(Array.from({ length: 19 }, (_, i) => i + 1).filter(n => n !== 10));
      return {
        min: 0, max: 20, steps: 20,
        isMajor: i => i === 0 || i === 10 || i === 20,
        labels: { 0: "0", 10: "10", 20: "20" },
        targetVal: k, targetHTML: String(k), targetPlain: String(k),
        tickHTML: i => String(i), tickPlain: i => String(i),
        key: `1-${k}`
      };
    }
    if (grade === 2) {
      const idx = lnPick(Array.from({ length: 19 }, (_, i) => i + 1).filter(i => i !== 10));
      const val = idx * 5;
      return {
        min: 0, max: 100, steps: 20,
        isMajor: i => i % 2 === 0,
        labels: { 0: "0", 10: "50", 20: "100" },
        targetVal: val, targetHTML: String(val), targetPlain: String(val),
        tickHTML: i => String(i * 5), tickPlain: i => String(i * 5),
        key: `2-${val}`
      };
    }
    const makeFrac01 = () => {
      const d = lnR(2, 10), k = lnR(1, d - 1);
      return {
        min: 0, max: 1, steps: d,
        isMajor: i => i === 0 || i === d,
        labels: { 0: "0", [d]: "1" },
        targetVal: k / d, targetHTML: lnF(k, d), targetPlain: lnFracRead(k, d),
        tickHTML: i => (i === 0 ? "0" : i === d ? "1" : lnF(i, d)),
        tickPlain: i => (i === 0 ? "0" : i === d ? "1" : lnFracRead(i, d)),
        key: `f01-${k}/${d}`
      };
    };
    const makeDec01 = (start) => {
      const k = lnR(1, 9), val = +(start + k * 0.1).toFixed(1);
      return {
        min: start, max: start + 1, steps: 10,
        isMajor: i => i === 0 || i === 5 || i === 10,
        labels: { 0: String(start), 10: String(start + 1) },
        targetVal: val, targetHTML: val.toFixed(1), targetPlain: val.toFixed(1),
        tickHTML: i => (i === 0 ? String(start) : i === 10 ? String(start + 1) : (start + i * 0.1).toFixed(1)),
        tickPlain: i => (i === 0 ? String(start) : i === 10 ? String(start + 1) : (start + i * 0.1).toFixed(1)),
        key: `d1-${start}-${k}`
      };
    };
    const makeFracMulti = (start, span) => {
      const d = lnR(2, 6), steps = span * d;
      const labels = {};
      for (let w = 0; w <= span; w++) labels[w * d] = String(start + w);
      const valid = [];
      for (let i = 1; i < steps; i++) if (i % d !== 0) valid.push(i);
      const idx = lnPick(valid);
      const totalNum = start * d + idx;
      const w = Math.floor(totalNum / d), rem = totalNum % d;
      const asImp = w > 0 && Math.random() < 0.45;
      const targetHTML = w === 0 || asImp ? lnF(totalNum, d) : lnM(w, rem, d);
      const targetPlain = w === 0 || asImp ? lnFracRead(totalNum, d) : lnMixRead(w, rem, d);
      return {
        min: start, max: start + span, steps,
        isMajor: i => i % d === 0,
        labels,
        targetVal: totalNum / d, targetHTML, targetPlain,
        tickHTML: i => {
          const tn = start * d + i;
          if (tn % d === 0) return String(tn / d);
          const ww = Math.floor(tn / d), rr = tn % d;
          return ww ? lnM(ww, rr, d) : lnF(rr, d);
        },
        tickPlain: i => {
          const tn = start * d + i;
          if (tn % d === 0) return String(tn / d);
          const ww = Math.floor(tn / d), rr = tn % d;
          return ww ? lnMixRead(ww, rr, d) : lnFracRead(rr, d);
        },
        key: `fm-${start}-${span}-${d}-${idx}-${asImp}`
      };
    };
    const makeDec2 = (minBase, maxBase) => {
      const base = lnR(minBase, maxBase);
      const min = +(base / 10).toFixed(1), max = +((base + 1) / 10).toFixed(1);
      const k = lnR(1, 9), val = +(min + k * 0.01).toFixed(2);
      const lb0 = min % 1 === 0 ? String(min) : min.toFixed(1);
      const lb1 = max % 1 === 0 ? String(max) : max.toFixed(1);
      return {
        min, max, steps: 10,
        isMajor: i => i === 0 || i === 5 || i === 10,
        labels: { 0: lb0, 10: lb1 },
        targetVal: val, targetHTML: val.toFixed(2), targetPlain: val.toFixed(2),
        tickHTML: i => (i === 0 ? lb0 : i === 10 ? lb1 : (min + i * 0.01).toFixed(2)),
        tickPlain: i => (i === 0 ? lb0 : i === 10 ? lb1 : (min + i * 0.01).toFixed(2)),
        key: `d2-${base}-${k}`
      };
    };
    const makeEquiv = () => {
      const mode = lnR(0, 2);
      if (mode === 0) {
        // 0.1 눈금 위에 분수 목표(1/2, 1/5, 2/5, 3/5, 4/5 또는 대분수)
        const start = lnPick([0, 0, 1, 2]);
        const [n, d, idx] = lnPick([[1, 2, 5], [1, 5, 2], [2, 5, 4], [3, 5, 6], [4, 5, 8], [2, 4, 5], [3, 6, 5]]);
        const val = start + idx / 10;
        const targetHTML = start ? lnM(start, n, d) : lnF(n, d);
        const targetPlain = start ? lnMixRead(start, n, d) : lnFracRead(n, d);
        return {
          min: start, max: start + 1, steps: 10,
          isMajor: i => i === 0 || i === 5 || i === 10,
          labels: { 0: String(start), 10: String(start + 1) },
          targetVal: val, targetHTML, targetPlain,
          tickHTML: i => (i === 0 ? String(start) : i === 10 ? String(start + 1) : (start + i * 0.1).toFixed(1)),
          tickPlain: i => (i === 0 ? String(start) : i === 10 ? String(start + 1) : (start + i * 0.1).toFixed(1)),
          key: `eqfd-${start}-${n}/${d}`
        };
      }
      if (mode === 1) {
        // 분수 눈금(2, 4, 5, 8칸) 위에 소수 목표
        const start = lnPick([0, 0, 1, 2]);
        const spec = lnPick([
          [2, 1, "0.5"],
          [4, 1, "0.25"], [4, 2, "0.5"], [4, 3, "0.75"],
          [5, 1, "0.2"], [5, 2, "0.4"], [5, 3, "0.6"], [5, 4, "0.8"],
          [8, 2, "0.25"], [8, 4, "0.5"], [8, 6, "0.75"]
        ]);
        const [steps, idx, decPart] = spec;
        const val = start + idx / steps;
        const decStr = start ? String(+(start + +decPart).toFixed(2)) : decPart;
        return {
          min: start, max: start + 1, steps,
          isMajor: i => i === 0 || i === steps,
          labels: { 0: String(start), [steps]: String(start + 1) },
          targetVal: val, targetHTML: decStr, targetPlain: decStr,
          tickHTML: i => (i === 0 ? String(start) : i === steps ? String(start + 1) : start ? lnM(start, i, steps) : lnF(i, steps)),
          tickPlain: i => (i === 0 ? String(start) : i === steps ? String(start + 1) : start ? lnMixRead(start, i, steps) : lnFracRead(i, steps)),
          key: `eqdf-${start}-${steps}-${idx}`
        };
      }
      // 눈금 분모와 다른 동치 분수 (예: 6칸 눈금에 1/2, 2/3; 8칸 눈금에 3/4; 4칸 눈금에 1/2 또는 3/6)
      const start = lnPick([0, 0, 1, 2]);
      const spec = lnPick([
        [4, 2, 1, 2], [4, 2, 3, 6],
        [6, 3, 1, 2], [6, 2, 1, 3], [6, 4, 2, 3],
        [8, 2, 1, 4], [8, 4, 1, 2], [8, 6, 3, 4],
        [9, 3, 1, 3], [9, 6, 2, 3],
        [10, 5, 1, 2], [10, 2, 1, 5], [10, 4, 2, 5], [10, 6, 3, 5], [10, 8, 4, 5],
        [2, 1, 2, 4], [2, 1, 3, 6], [3, 1, 2, 6], [3, 2, 4, 6]
      ]);
      const [steps, idx, tn, td] = spec;
      const g = lnGcd(tn, td);
      const val = start + idx / steps;
      const targetHTML = start ? lnM(start, tn, td) : lnF(tn, td);
      const targetPlain = start ? lnMixRead(start, tn, td) : lnFracRead(tn, td);
      return {
        min: start, max: start + 1, steps,
        isMajor: i => i === 0 || i === steps,
        labels: { 0: String(start), [steps]: String(start + 1) },
        targetVal: val, targetHTML, targetPlain,
        tickHTML: i => (i === 0 ? String(start) : i === steps ? String(start + 1) : start ? lnM(start, i, steps) : lnF(i, steps)),
        tickPlain: i => (i === 0 ? String(start) : i === steps ? String(start + 1) : start ? lnMixRead(start, i, steps) : lnFracRead(i, steps)),
        key: `eqff-${start}-${steps}-${tn}/${td}-${g}`
      };
    };

    if (grade === 3) return Math.random() < 0.5 ? makeFrac01() : makeDec01(0);
    if (grade === 4) return Math.random() < 0.5 ? makeFracMulti(0, lnPick([2, 3])) : makeDec2(0, 19);
    // 5·6학년
    const r = Math.random();
    if (grade === 5) {
      if (r < 0.35) return makeEquiv();
      if (r < 0.55) return makeDec01(lnR(1, 8));
      if (r < 0.75) return makeFracMulti(lnR(1, 4), lnPick([1, 2]));
      if (r < 0.88) return makeDec2(10, 39);
      return makeFracMulti(0, lnPick([2, 3]));
    }
    if (r < 0.52) return makeEquiv();
    if (r < 0.7) return makeFracMulti(lnR(1, 5), lnPick([1, 2]));
    if (r < 0.85) return makeDec01(lnR(2, 9));
    return makeDec2(15, 49);
  }

  function linePickerPage() {
    document.title = "수직선 점프 · 1you 수학교실";
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>수직선 점프</h1>
          <p>학년을 고르면 10문제 도전이 시작돼요. 개구리가 알맞은 눈금으로 점프하게 눌러 주세요!</p>
        </div>
        ${ART.scene("line")}
      </section>
      <div class="ln-grades">
        ${[1, 2, 3, 4, 5, 6].map(g => {
          const best = lineBest(g);
          return `<a class="ln-gcard g${g}" href="#/game/line/${g}">
            <div class="ln-gtop">
              <span class="ln-gnum">${g}학년</span>
              ${best > 0 ? `<span class="tbest">🏆 최고 ${best}점</span>` : ""}
            </div>
            <span class="ln-gdesc">${LINE_DESC[g]}</span>
            <span class="smeta">${best > 0 ? "10점 만점에 도전해요" : "10문제 시작하기 →"}</span>
          </a>`;
        }).join("")}
      </div>`;
  }

  function lineLabelWidth(lbl, fs) {
    let w = 0;
    for (const ch of lbl) w += /[가-힣]/.test(ch) ? fs * 1.05 : ch === " " ? fs * 0.42 : fs * 0.65;
    return Math.max(54, Math.ceil(w + 22));
  }

  function lineResultMarksSVG(prob, geo, idx, ok) {
    const { vw, X0, Y, tickX, frogY, flagFs } = geo;
    const xPick = tickX(idx);
    let out = "";
    if (idx > 0) {
      const arc = Math.max(40, Math.min(76, Math.abs(xPick - X0) * 0.24));
      const xm = +((X0 + xPick) / 2).toFixed(1);
      const yc = +(frogY - arc * 2).toFixed(1);
      out += `<path d="M${X0},${frogY} Q${xm},${yc} ${xPick},${frogY}" fill="none" stroke="#34A853" stroke-width="3" stroke-dasharray="6 6" opacity="0.72"/>`;
    }
    if (ok) {
      out += `<circle cx="${xPick}" cy="${Y}" r="10" fill="#34A853" stroke="#fff" stroke-width="3"/>`;
    } else {
      const ansIdx = Math.max(0, Math.min(prob.steps, Math.round(((prob.targetVal - prob.min) / (prob.max - prob.min)) * prob.steps)));
      const xAns = tickX(ansIdx);
      const lbl = prob.targetPlain;
      const bw = Math.min(vw - 8, lineLabelWidth(lbl, flagFs));
      const bx = Math.max(bw / 2 + 4, Math.min(vw - bw / 2 - 4, xAns));
      const pillH = Math.max(28, flagFs + 12);
      out +=
        `<circle cx="${xPick}" cy="${Y}" r="9" fill="#EA4335" stroke="#fff" stroke-width="3"/>` +
        `<circle cx="${xAns}" cy="${Y}" r="9" fill="#34A853" stroke="#fff" stroke-width="3"/>` +
        `<line x1="${xAns}" y1="${Y - 9}" x2="${xAns}" y2="${Y - 58}" stroke="#1D7A3A" stroke-width="3.5" stroke-linecap="round"/>` +
        `<polygon points="${xAns},${Y - 58} ${xAns + 22},${Y - 49} ${xAns},${Y - 40}" fill="#34A853" stroke="#1D7A3A" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<rect x="${(bx - bw / 2).toFixed(1)}" y="${Y - 62 - pillH}" width="${bw}" height="${pillH}" rx="9" fill="#34A853"/>` +
        `<text x="${bx.toFixed(1)}" y="${Y - 62 - pillH / 2}" font-size="${flagFs}" font-weight="900" fill="#fff" text-anchor="middle" dominant-baseline="central">${lbl}</text>`;
    }
    return out;
  }

  function drawLineSVG() {
    if (!LN || LN.done || !LN.prob) return null;
    const board = $("#ln-board");
    if (!board) return null;
    const prob = LN.prob;
    const cs = getComputedStyle(board);
    const padLR = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const rawW = board.clientWidth - padLR;
    const vw = Math.max(260, Math.round(rawW > 0 ? rawW : Math.min(880, window.innerWidth - 76)));
    const narrow = vw < 480;
    const numFs = narrow ? 16 : Math.min(22, Math.max(17, Math.round(vw / 32)));
    const frogFs = narrow ? 32 : Math.min(40, Math.max(34, Math.round(vw / 18)));
    const flagFs = narrow ? 15 : 16;
    const padX = Math.max(22, Math.min(40, Math.round(vw * 0.06)));
    const X0 = padX, X1 = vw - padX, W = X1 - X0;
    const Y = 124, vh = 178;
    const frogY = Y - Math.round(frogFs * 0.72);
    const tickX = i => +(X0 + (W * i) / prob.steps).toFixed(2);
    const lineW = narrow ? 4 : 4.5;
    const majorW = 3.5;
    const minorW = 3;

    let ticksSVG = "";
    for (let i = 0; i <= prob.steps; i++) {
      const x = tickX(i);
      const major = prob.isMajor(i);
      const dy = major ? 15 : 9;
      ticksSVG += `<line x1="${x}" y1="${Y - dy}" x2="${x}" y2="${Y + dy}" stroke="#1B2433" stroke-width="${major ? majorW : minorW}" stroke-linecap="round"/>`;
      if (i in prob.labels) {
        ticksSVG += `<text x="${x}" y="${Y + 38}" font-size="${numFs}" font-weight="900" fill="#1B2433" text-anchor="middle">${prob.labels[i]}</text>`;
      }
    }

    const geo = { vw, vh, X0, X1, W, Y, tickX, frogY, frogFs, flagFs };
    LN.geo = geo;
    const frogX = LN.graded && LN.pickedIdx !== null ? tickX(LN.pickedIdx) : X0;
    const marksHTML = LN.graded && LN.pickedIdx !== null ? lineResultMarksSVG(prob, geo, LN.pickedIdx, LN.ok) : "";

    board.innerHTML = `
      <svg id="ln-svg" viewBox="0 0 ${vw} ${vh}" aria-hidden="true">
        <line x1="${X0}" y1="${Y}" x2="${X1}" y2="${Y}" stroke="#1B2433" stroke-width="${lineW}" stroke-linecap="round"/>
        ${ticksSVG}
        <g id="ln-marks">${marksHTML}</g>
        <g id="ln-frog" transform="translate(${frogX}, ${frogY})">
          <text x="0" y="0" font-size="${frogFs}" text-anchor="middle" dominant-baseline="central">🐸</text>
        </g>
      </svg>`;
    return geo;
  }

  function startLine(grade) {
    stopTimers();
    document.title = `수직선 점프 · ${grade}학년 · 1you 수학교실`;
    LN = { grade, idx: 0, score: 0, locked: false, done: false, lastKey: "", prob: null, round: 0, geo: null, pickedIdx: null, graded: false, ok: false };
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/line" data-lnback>← 학년 고르기</a></nav>
      <div class="thud">
        <div class="thud-top">
          <span class="thud-title">🐸 수직선 점프 · ${grade}학년</span>
          <div class="thud-nums">
            <span class="tchip" id="ln-prog">1 / ${LINE_TOTAL}</span>
            <span class="tchip score" id="ln-score">점수 0</span>
          </div>
        </div>
      </div>
      <div id="ln-stage"></div>`;
    app.querySelector("[data-lnback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      LN = null;
      if (location.hash !== "#/game/line") location.hash = "#/game/line";
      else linePickerPage();
    });
    if (!window._lnResizeBound) {
      window._lnResizeBound = true;
      let lnResizeRaf = 0;
      window.addEventListener("resize", () => {
        if (!LN || LN.done || !LN.prob || lnRaf) return;
        cancelAnimationFrame(lnResizeRaf);
        lnResizeRaf = requestAnimationFrame(() => {
          if (LN && !LN.done && LN.prob && !lnRaf) drawLineSVG();
        });
      });
    }
    renderLineProblem();
  }

  function renderLineProblem() {
    if (!LN || LN.done) return;
    if (LN.idx >= LINE_TOTAL) return finishLine();
    const prob = makeLineProblem(LN.grade, LN.lastKey);
    LN.prob = prob;
    LN.lastKey = prob.key;
    LN.locked = false;
    LN.pickedIdx = null;
    LN.graded = false;
    LN.ok = false;
    LN.round++;
    const round = LN.round;

    const pr = $("#ln-prog"), sc = $("#ln-score");
    if (pr) pr.textContent = `${LN.idx + 1} / ${LINE_TOTAL}`;
    if (sc) sc.textContent = `점수 ${LN.score}`;

    const stage = $("#ln-stage");
    if (!stage) return;
    stage.innerHTML = `
      <section class="ln-card">
        <div class="ln-prompt">
          <span>이 수로 점프해요:</span>
          <span class="ln-target">${prob.targetHTML}</span>
        </div>
        <p class="ln-hint">수직선에서 알맞은 눈금을 눌러 주세요!</p>
        <div class="ln-board" id="ln-board" role="application" aria-label="수직선 눈금 고르기"></div>
        <div class="ln-fb" id="ln-fb" role="status" aria-live="polite"></div>
      </section>`;

    drawLineSVG();
    const board = $("#ln-board");
    if (!board) return;
    board.addEventListener("pointerdown", e => {
      if (!LN || LN.done || LN.locked || LN.round !== round || !LN.geo) return;
      const svg = $("#ln-svg");
      if (!svg) return;
      e.preventDefault();
      const geo = LN.geo;
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((e.clientX - rect.left) / rect.width) * geo.vw;
      const idx = Math.max(0, Math.min(prob.steps, Math.round(((svgX - geo.X0) / geo.W) * prob.steps)));
      LN.locked = true;
      LN.pickedIdx = idx;
      board.classList.add("locked");

      const xEnd = geo.tickX(idx);
      const frog = $("#ln-frog"), marks = $("#ln-marks");
      const arc = Math.max(40, Math.min(76, Math.abs(xEnd - geo.X0) * 0.24));
      if (marks && idx > 0) {
        const xm = +((geo.X0 + xEnd) / 2).toFixed(1);
        const yc = +(geo.frogY - arc * 2).toFixed(1);
        marks.innerHTML = `<path d="M${geo.X0},${geo.frogY} Q${xm},${yc} ${xEnd},${geo.frogY}" fill="none" stroke="#34A853" stroke-width="3" stroke-dasharray="6 6" opacity="0.72"/>`;
      }

      const t0 = performance.now(), dur = 420;
      const step = now => {
        if (!LN || LN.done || LN.round !== round) return;
        const t = Math.min(1, (now - t0) / dur);
        const cx = +(geo.X0 + (xEnd - geo.X0) * t).toFixed(2);
        const cy = +(geo.frogY - 4 * arc * t * (1 - t)).toFixed(2);
        if (frog) frog.setAttribute("transform", `translate(${cx}, ${cy})`);
        if (t < 1) {
          lnRaf = requestAnimationFrame(step);
        } else {
          lnRaf = null;
          gradeLineJump(idx, round, geo);
        }
      };
      lnRaf = requestAnimationFrame(step);
    });
  }

  function gradeLineJump(idx, round, geo) {
    if (!LN || LN.done || LN.round !== round) return;
    const prob = LN.prob;
    const pickedVal = prob.min + (prob.max - prob.min) * (idx / prob.steps);
    const ok = Math.abs(pickedVal - prob.targetVal) < 1e-9;
    LN.graded = true;
    LN.ok = ok;
    const marks = $("#ln-marks"), fb = $("#ln-fb");

    if (ok) {
      LN.score++;
      S.days[today()] = (S.days[today()] || 0) + 1;
      save(true);
      beep(true);
      const sc = $("#ln-score");
      if (sc) sc.textContent = `점수 ${LN.score}`;
      if (marks) marks.innerHTML = lineResultMarksSVG(prob, geo, idx, true);
      if (fb) {
        fb.className = "ln-fb good";
        fb.innerHTML = `<div class="ln-fb-row">🎉 맞았어요!</div>`;
      }
    } else {
      beep(false);
      if (marks) marks.innerHTML = lineResultMarksSVG(prob, geo, idx, false);
      if (fb) {
        fb.className = "ln-fb bad";
        fb.innerHTML =
          `<div class="ln-fb-row">초록 깃발이 정답 자리예요.</div>` +
          `<div class="ln-fb-row ln-fb-sub"><span>누른 눈금:</span> <b>${prob.tickHTML(idx)}</b> <span class="ln-fb-sep">·</span> <span>정답:</span> <b class="ln-fb-ans">${prob.targetHTML}</b></div>`;
      }
    }

    lnTimer = setTimeout(() => {
      if (!LN || LN.done || LN.round !== round) return;
      LN.idx++;
      if (LN.idx >= LINE_TOTAL) finishLine();
      else renderLineProblem();
    }, 1500);
  }

  function finishLine() {
    if (!LN || LN.done) return;
    stopTimers();
    LN.done = true;
    const g = LN.grade, score = LN.score, key = "g" + g;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.line || typeof S.games.line !== "object") S.games.line = {};
    const prevBest = S.games.line[key] || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) {
      S.games.line[key] = score;
      save(true);
    }
    const best = S.games.line[key] || 0;
    const msg = score === LINE_TOTAL
      ? "10문제를 모두 맞혔어요! 수직선 박사예요!"
      : isNewBest && score > 0
        ? "최고 기록을 새로 세웠어요! 정말 멋져요!"
        : score > 0
          ? "잘했어요! 한 번 더 도전하면 더 높은 점수를 받을 수 있어요."
          : "괜찮아요! 눈금 하나가 얼마인지 차근차근 세어 보고 다시 도전해 봐요.";
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/line">← 학년 고르기</a></nav>
      <section class="result">
        <p class="rname">🐸 수직선 점프 · ${g}학년</p>
        <div class="bigscore">${score}점</div>
        ${isNewBest && score > 0 ? `<div class="newbest">🎉 새 최고 기록!</div>` : ""}
        <h1>최고 기록 ${best}점</h1>
        <p>${LINE_TOTAL}문제 중 ${score}문제를 맞혔어요.</p>
        <p>${msg}</p>
        <div class="row">
          <button type="button" class="btn fill" data-lnagain>다시 하기</button>
          <a class="btn line" href="#/game/line">다른 학년 고르기</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-lnagain]").addEventListener("click", () => startLine(g));
    if (score === LINE_TOTAL || (isNewBest && score > 0)) confetti();
  }

  /* ---------- 수 빙고 ---------- */
  const bingoSupport = {};
  function isBingoSkill(id) {
    if (id in bingoSupport) return bingoSupport[id];
    if (!SKILLS[id] || !SKILLS[id].on || !G[id]) return (bingoSupport[id] = false);
    const seen = new Set();
    for (let i = 0; i < 220; i++) {
      const p = G[id]();
      if (p && p.type === "num" && Number.isFinite(p.ans)) {
        seen.add(p.ans);
        if (seen.size >= 9) return (bingoSupport[id] = true);
      }
    }
    return (bingoSupport[id] = false);
  }

  function bingoPickerPage(g) {
    document.title = "수 빙고 · 1you 수학교실";
    bgGrade = g || bgGrade || S.grade || 1;
    const on = gradeSkills(bgGrade).filter(s => isBingoSkill(s.id));
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>수 빙고</h1>
          <p>학년과 배울 내용을 고르면 빙고판이 열려요. 문제의 답을 찾아 가로·세로·대각선 빙고를 완성해 보세요!</p>
        </div>
        ${ART.scene("bingo")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === bgGrade ? " on" : ""}" data-bggrade="${n}" role="tab" aria-selected="${n === bgGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => {
              const best = bingoBest(s.id);
              return `<a class="skill tskill" href="#/game/bingo/${s.id}">
                <span class="sname">${s.name}</span>
                <span class="smeta">${best > 0 ? `🏆 최고 ${best}초` : "빙고 시작 →"}</span>
              </a>`;
            }).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-bggrade]").forEach(b => b.addEventListener("click", () => bingoPickerPage(+b.dataset.bggrade)));
  }

  function makeBingoBoard(skId) {
    const byAns = new Map();
    for (let tries = 0; tries < 450 && byAns.size < 16; tries++) {
      const p = G[skId]();
      if (!p || p.type !== "num" || !Number.isFinite(p.ans)) continue;
      if (!byAns.has(p.ans)) byAns.set(p.ans, p);
    }
    const all = [...byAns.values()];
    const size = all.length >= 16 ? 4 : 3;
    const goal = size === 4 ? 3 : 2;
    const picked = all.slice(0, size * size);
    const cells = shuffleArr(picked).map(p => ({ ans: p.ans, marked: false }));
    const queue = shuffleArr(picked);
    return { size, goal, cells, queue };
  }

  function bingoLines(size, cells) {
    const lines = [];
    for (let r = 0; r < size; r++) {
      const idxs = [];
      for (let c = 0; c < size; c++) idxs.push(r * size + c);
      if (idxs.every(i => cells[i].marked)) lines.push({ kind: "r", idx: r, idxs });
    }
    for (let c = 0; c < size; c++) {
      const idxs = [];
      for (let r = 0; r < size; r++) idxs.push(r * size + c);
      if (idxs.every(i => cells[i].marked)) lines.push({ kind: "c", idx: c, idxs });
    }
    const d1 = [], d2 = [];
    for (let i = 0; i < size; i++) {
      d1.push(i * size + i);
      d2.push(i * size + (size - 1 - i));
    }
    if (d1.every(i => cells[i].marked)) lines.push({ kind: "d1", idx: 0, idxs: d1 });
    if (d2.every(i => cells[i].marked)) lines.push({ kind: "d2", idx: 1, idxs: d2 });
    return lines;
  }

  function bingoLinesSVG(size, lines) {
    const S1 = size * 100;
    return lines.map(ln => {
      let x1, y1, x2, y2;
      if (ln.kind === "r") { x1 = 22; y1 = ln.idx * 100 + 50; x2 = S1 - 22; y2 = y1; }
      else if (ln.kind === "c") { x1 = ln.idx * 100 + 50; y1 = 22; x2 = x1; y2 = S1 - 22; }
      else if (ln.kind === "d1") { x1 = 26; y1 = 26; x2 = S1 - 26; y2 = S1 - 26; }
      else { x1 = S1 - 26; y1 = 26; x2 = 26; y2 = S1 - 26; }
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,.78)" stroke-width="18" stroke-linecap="round"/>` +
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1E8E3E" stroke-width="10" stroke-linecap="round"/>`;
    }).join("");
  }

  function startBingo(id) {
    stopTimers();
    const sk = SKILLS[id];
    bgGrade = sk.grade;
    document.title = `수 빙고 · ${sk.name} · 1you 수학교실`;
    const board = makeBingoBoard(id);
    BG = {
      sk,
      size: board.size,
      goal: board.goal,
      cells: board.cells,
      queue: board.queue,
      qIdx: 0,
      solved: 0,
      misses: 0,
      lines: [],
      wrongs: [],
      wrongSet: new Set(),
      startAt: Date.now(),
      locked: false,
      done: false
    };

    const fmtCell = n => n.toLocaleString("ko-KR");
    const cellCls = n => {
      const len = fmtCell(n).length;
      return len >= 9 ? " xs" : len >= 6 ? " sm" : "";
    };

    app.innerHTML = `
      <div class="bg-stage" id="bg-stage">
        <div class="bg-top">
          <div class="bg-top-left">
            <nav class="crumb"><a href="#/game/bingo" data-bgback>← 배울 내용 고르기</a></nav>
            <span class="bg-title">🎯 ${sk.grade}학년 · ${sk.name}</span>
          </div>
          <div class="bg-chips">
            <span class="tchip score" id="bg-lines-chip">빙고 0 / ${BG.goal}</span>
            <span class="tchip" id="bg-time">⏱ 0초</span>
            <span class="tchip" id="bg-miss">틀림 0</span>
          </div>
        </div>
        <section class="bg-qcard" id="bg-qcard">
          <div class="bg-q" id="bg-q"></div>
          <div class="bg-msg" id="bg-msg" role="status" aria-live="polite"></div>
        </section>
        <div class="bg-board-wrap">
          <div class="bg-board" id="bg-board" style="--n:${BG.size}">
            <div class="bg-grid" id="bg-grid">
              ${BG.cells.map((c, i) => `<button type="button" class="bg-cell${cellCls(c.ans)}" data-bgcell="${i}">${fmtCell(c.ans)}</button>`).join("")}
            </div>
            <svg class="bg-lines" id="bg-svg" viewBox="0 0 ${BG.size * 100} ${BG.size * 100}" preserveAspectRatio="none" aria-hidden="true"></svg>
            <div class="bg-shout" id="bg-shout" hidden>🎉 빙고!</div>
          </div>
        </div>
      </div>`;

    app.querySelector("[data-bgback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      BG = null;
      if (location.hash !== "#/game/bingo") location.hash = "#/game/bingo";
      else bingoPickerPage(sk.grade);
    });

    $("#bg-grid").addEventListener("click", e => {
      const btn = e.target.closest("button[data-bgcell]");
      if (!btn || !BG || BG.done || BG.locked) return;
      handleBingoTap(+btn.dataset.bgcell, btn);
    });

    const syncBgTop = () => {
      const st = $("#bg-stage");
      if (!st) return;
      const topEl = document.querySelector(".top");
      const h = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 60;
      st.style.setProperty("--bg-top-h", `${h}px`);
    };
    syncBgTop();
    if (!window._bgResizeBound) {
      window._bgResizeBound = true;
      window.addEventListener("resize", () => {
        const st = $("#bg-stage");
        if (!st) return;
        const topEl = document.querySelector(".top");
        const h = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 60;
        st.style.setProperty("--bg-top-h", `${h}px`);
      });
    }

    renderBingoQuestion();
    bgTick = setInterval(() => {
      if (!BG || BG.done) return;
      const tEl = $("#bg-time");
      if (tEl) tEl.textContent = `⏱ ${Math.floor((Date.now() - BG.startAt) / 1000)}초`;
    }, 250);

    setTimeout(() => {
      if (!BG || BG.done) return;
      syncBgTop();
      const st = $("#bg-stage");
      if (st) st.scrollIntoView({ behavior: "auto", block: "start" });
    }, 80);
  }

  function renderBingoQuestion() {
    if (!BG || BG.done) return;
    const p = BG.queue[BG.qIdx];
    const qEl = $("#bg-q");
    if (qEl && p) qEl.innerHTML = p.q;
  }

  function setBingoMsg(text, cls) {
    const el = $("#bg-msg");
    if (!el) return;
    el.className = `bg-msg${cls ? " " + cls : ""}`;
    el.textContent = text;
    clearTimeout(bgMsgTimer);
    if (text) {
      bgMsgTimer = setTimeout(() => {
        if (!BG || BG.done) return;
        const cur = $("#bg-msg");
        if (cur && cur.textContent === text) { cur.textContent = ""; cur.className = "bg-msg"; }
      }, 1100);
    }
  }

  function handleBingoTap(idx, btn) {
    const cell = BG.cells[idx];
    const cur = BG.queue[BG.qIdx];
    if (!cell || !cur || cell.marked) return;

    if (cell.ans === cur.ans) {
      cell.marked = true;
      btn.classList.add("on");
      btn.disabled = true;
      BG.solved++;
      S.days[today()] = (S.days[today()] || 0) + 1;
      save(true);
      beep(true);

      const prevCount = BG.lines.length;
      BG.lines = bingoLines(BG.size, BG.cells);
      const svg = $("#bg-svg");
      if (svg) svg.innerHTML = bingoLinesSVG(BG.size, BG.lines);

      const inLine = new Set(BG.lines.flatMap(l => l.idxs));
      app.querySelectorAll("button[data-bgcell]").forEach(b => {
        b.classList.toggle("in-bingo", inLine.has(+b.dataset.bgcell));
      });

      const lc = $("#bg-lines-chip");
      if (lc) lc.textContent = `빙고 ${BG.lines.length} / ${BG.goal}`;

      if (BG.lines.length > prevCount) {
        setBingoMsg(`🎉 빙고! (${BG.lines.length}줄 완성)`, "bingo");
        const sh = $("#bg-shout");
        if (sh) {
          sh.textContent = `🎉 ${BG.lines.length}빙고!`;
          sh.hidden = false;
          sh.classList.remove("pop");
          void sh.offsetWidth;
          sh.classList.add("pop");
          clearTimeout(bgShoutTimer);
          bgShoutTimer = setTimeout(() => { if (sh) sh.hidden = true; }, 800);
        }
      } else {
        setBingoMsg("정답이에요!", "ok");
      }

      BG.qIdx++;
      if (BG.lines.length >= BG.goal || BG.qIdx >= BG.queue.length) {
        BG.locked = true;
        clearInterval(bgTick); bgTick = null;
        const finalSec = Math.max(1, Math.round((Date.now() - BG.startAt) / 1000));
        bgWinTimer = setTimeout(() => finishBingo(finalSec), 680);
      } else {
        renderBingoQuestion();
      }
    } else {
      BG.misses++;
      beep(false);
      const mEl = $("#bg-miss");
      if (mEl) mEl.textContent = `틀림 ${BG.misses}`;
      if (!BG.wrongSet.has(cur.ans)) {
        BG.wrongSet.add(cur.ans);
        BG.wrongs.push({ q: cur.q, ans: answerHTML(cur), why: cur.why });
      }
      btn.classList.remove("shake");
      void btn.offsetWidth;
      btn.classList.add("shake");
      setBingoMsg("다시 찾아봐요!", "ng");
    }
  }

  function finishBingo(sec) {
    if (!BG || BG.done) return;
    stopTimers();
    BG.done = true;
    const sk = BG.sk, solved = BG.solved, misses = BG.misses, lines = BG.lines.length, wrongs = BG.wrongs;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.bingo || typeof S.games.bingo !== "object") S.games.bingo = {};
    const prev = S.games.bingo[sk.id] || 0;
    const isNewBest = !prev || sec < prev;
    if (isNewBest) {
      S.games.bingo[sk.id] = sec;
      save(true);
    }
    const best = S.games.bingo[sk.id] || sec;
    const msg = misses === 0
      ? "한 번도 틀리지 않고 빙고를 완성했어요! 대단해요!"
      : isNewBest
        ? "가장 빠른 기록을 새로 세웠어요! 정말 멋져요!"
        : "잘했어요! 다시 도전해서 기록을 줄여 보세요.";
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/bingo">← 배울 내용 고르기</a></nav>
      <section class="result">
        <p class="rname">🎯 수 빙고 · ${sk.grade}학년 ${sk.name}</p>
        <div class="bigscore">${sec}초</div>
        ${isNewBest ? `<div class="newbest">🎉 새 최고 기록!</div>` : ""}
        <h1>${lines}빙고 완성! (최고 ${best}초)</h1>
        <div class="bg-res-stats">
          <span>푼 문제 <b>${solved}문제</b></span>
          <span>걸린 시간 <b>${sec}초</b></span>
          <span>틀린 수 <b>${misses}번</b></span>
        </div>
        <p>${msg}</p>
        ${wrongs.length ? `
          <div class="bl-wrongs">
            <h2>틀렸던 문제 (${wrongs.length}개)</h2>
            ${wrongs.map(w => `
              <article class="bl-witem">
                <div class="bl-wq">${w.q}</div>
                <div class="bl-wans">정답: ${w.ans}</div>
                <p class="bl-wwhy">${w.why}</p>
              </article>`).join("")}
          </div>` : ""}
        <div class="row">
          <button type="button" class="btn fill" data-bgagain>다시 하기</button>
          <a class="btn line" href="#/game/bingo">다른 내용 고르기</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-bgagain]").addEventListener("click", () => startBingo(sk.id));
    confetti();
  }

  /* ---------- 도형 퍼즐 (패턴 블록) ---------- */
  const PZ_S = 64, PZ_H = PZ_S * Math.sqrt(3) / 2;
  const pzKey = (r, c) => `${r},${c}`;
  const pzUp = (r, c) => ((r + c) & 1) === 0;
  const pzTriVerts = (r, c, s = PZ_S) => {
    const h = s * Math.sqrt(3) / 2;
    const x0 = c * (s / 2), x1 = (c + 1) * (s / 2), x2 = (c + 2) * (s / 2);
    const y0 = r * h, y1 = (r + 1) * h;
    return pzUp(r, c)
      ? [[x1, y0], [x2, y1], [x0, y1]]
      : [[x0, y0], [x2, y0], [x1, y1]];
  };
  const pzCenter = (r, c, s = PZ_S) => {
    const h = s * Math.sqrt(3) / 2;
    return [(c + 1) * (s / 2), (r + (pzUp(r, c) ? 2 / 3 : 1 / 3)) * h];
  };
  // 여러 정삼각형 칸의 바깥 윤곽선 다각형 구하기
  function pzOuterLoops(cells, s = PZ_S) {
    const ptKey = ([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`;
    const edges = new Map(), pts = new Map();
    for (const [r, c] of cells) {
      const vs = pzTriVerts(r, c, s);
      for (let i = 0; i < 3; i++) {
        const a = vs[i], b = vs[(i + 1) % 3];
        const ka = ptKey(a), kb = ptKey(b);
        pts.set(ka, a); pts.set(kb, b);
        const rev = `${kb}|${ka}`;
        if (edges.has(rev)) edges.delete(rev);
        else edges.set(`${ka}|${kb}`, [ka, kb]);
      }
    }
    const next = new Map();
    for (const [ka, kb] of edges.values()) {
      if (!next.has(ka)) next.set(ka, []);
      next.get(ka).push(kb);
    }
    const loops = [], used = new Set();
    for (const [ek, [ka, kb]] of edges.entries()) {
      if (used.has(ek)) continue;
      const loop = [ka];
      used.add(ek);
      let nxt = kb;
      while (nxt !== ka) {
        loop.push(nxt);
        const cands = (next.get(nxt) || []).filter(k => !used.has(`${nxt}|${k}`));
        if (!cands.length) break;
        const nn = cands[0];
        used.add(`${nxt}|${nn}`);
        nxt = nn;
      }
      loops.push(loop.map(k => pts.get(k)));
    }
    return loops;
  }
  const pzPtsStr = pts => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  const PZ_BLOCKS = [
    {
      id: "tri", name: "정삼각형", count: 1, fill: "#34A853", stroke: "#1E7B3A",
      orients: [
        [[0, 0]],
        [[0, 1]]
      ]
    },
    {
      id: "rhom", name: "마름모", count: 2, fill: "#4285F4", stroke: "#1F5CC4",
      orients: [
        [[0, 0], [0, 1]],
        [[0, 1], [0, 2]],
        [[0, 0], [1, 0]]
      ]
    },
    {
      id: "trap", name: "사다리꼴", count: 3, fill: "#EA4335", stroke: "#B52319",
      orients: [
        [[0, 0], [0, 1], [0, 2]],
        [[0, 1], [0, 2], [1, 2]],
        [[0, 2], [1, 2], [1, 1]],
        [[1, 2], [1, 1], [1, 0]],
        [[1, 1], [1, 0], [0, 0]],
        [[1, 0], [0, 0], [0, 1]]
      ]
    },
    {
      id: "hex", name: "정육각형", count: 6, fill: "#FBBC04", stroke: "#B88600",
      orients: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0]]
      ]
    }
  ];
  const PZ_BLOCK_MAP = Object.fromEntries(PZ_BLOCKS.map(b => [b.id, b]));
  const pzShapeAt = (type, rot) => {
    const b = PZ_BLOCK_MAP[type];
    return b.orients[((rot % b.orients.length) + b.orients.length) % b.orients.length];
  };

  const PUZZLE_LEVELS = [
    { id: 1, name: "정육각형", tag: "쉬움", min: 1, cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]] },
    { id: 2, name: "사다리꼴", tag: "쉬움", min: 2, cells: [[0,0],[0,1],[0,2],[0,3],[0,4]] },
    { id: 3, name: "큰 정삼각형", tag: "쉬움", min: 2, cells: [[0,2],[1,1],[1,2],[1,3]] },
    { id: 4, name: "평행사변형", tag: "보통", min: 2, cells: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]] },
    { id: 5, name: "왕관", tag: "보통", min: 3, cells: [[0,0],[0,2],[0,4],[1,0],[1,1],[1,2],[1,3],[1,4]] },
    { id: 6, name: "피라미드", tag: "보통", min: 3, cells: [[0,2],[1,1],[1,2],[1,3],[2,0],[2,1],[2,2],[2,3],[2,4]] },
    { id: 7, name: "별 모양", tag: "도전", min: 6, cells: [[0,2],[1,0],[1,1],[1,2],[1,3],[1,4],[2,0],[2,1],[2,2],[2,3],[2,4],[3,2]] },
    {
      id: 8, name: "큰 육각형", tag: "도전", min: 6,
      cells: [
        [0,2],[0,3],[0,4],[0,5],[0,6],
        [1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],
        [2,1],[2,2],[2,3],[2,4],[2,5],[2,6],[2,7],
        [3,2],[3,3],[3,4],[3,5],[3,6]
      ]
    }
  ];

  // 단계 미리보기·블록 단추용 작은 SVG 만들기
  function pzMiniSVG(cells, fill, stroke, size = 26) {
    const loops = pzOuterLoops(cells, size);
    const allPts = loops.flat();
    const minX = Math.min(...allPts.map(p => p[0])), maxX = Math.max(...allPts.map(p => p[0]));
    const minY = Math.min(...allPts.map(p => p[1])), maxY = Math.max(...allPts.map(p => p[1]));
    const pad = 5;
    const vx = (minX - pad).toFixed(1), vy = (minY - pad).toFixed(1);
    const vw = (maxX - minX + pad * 2).toFixed(1), vh = (maxY - minY + pad * 2).toFixed(1);
    const polys = loops.map(lp => `<polygon points="${pzPtsStr(lp)}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`).join("");
    return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" aria-hidden="true">${polys}</svg>`;
  }

  function puzzlePickerPage() {
    document.title = "도형 퍼즐 · 1you 수학교실";
    const done = puzzleDoneCount();
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>도형 퍼즐</h1>
          <p>패턴 블록으로 빈 모양을 빈틈없이 채워 보세요. <b>완성한 단계 ${done}/${PUZZLE_LEVELS.length}</b></p>
        </div>
        ${ART.scene("puzzle")}
      </section>
      <div class="pz-lvgrid">
        ${PUZZLE_LEVELS.map(lv => {
          const ok = puzzleCleared(lv.id);
          const fill = ok ? "#D7F3DF" : "#E5EBF3";
          const stroke = ok ? "#2C974B" : "#7D8CA3";
          return `
            <a class="pz-lvcard${ok ? " done" : ""}" href="#/game/puzzle/${lv.id}">
              <span class="pz-lvtop">
                <span class="pz-lvnum">${lv.id}단계</span>
                <span class="pz-lvbadge${ok ? " ok" : ""}">${ok ? "✓ 완성" : lv.tag}</span>
              </span>
              <span class="pz-lvart">${pzMiniSVG(lv.cells, fill, stroke, 24)}</span>
              <b class="pz-lvname">${lv.name}</b>
              <small class="pz-lvmeta">칸 ${lv.cells.length}개</small>
            </a>`;
        }).join("")}
      </div>`;
  }

  function startPuzzle(lvNum) {
    const lv = PUZZLE_LEVELS.find(l => l.id === lvNum);
    if (!lv) { location.hash = "#/game/puzzle"; return; }
    stopTimers();
    const targetSet = new Set(lv.cells.map(([r, c]) => pzKey(r, c)));
    // 보드 viewBox 계산
    const allVerts = lv.cells.flatMap(([r, c]) => pzTriVerts(r, c));
    const minX = Math.min(...allVerts.map(p => p[0])), maxX = Math.max(...allVerts.map(p => p[0]));
    const minY = Math.min(...allVerts.map(p => p[1])), maxY = Math.max(...allVerts.map(p => p[1]));
    const pad = 16;
    PZ = {
      lv,
      targetSet,
      viewBox: `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + pad * 2).toFixed(1)} ${(maxY - minY + pad * 2).toFixed(1)}`,
      outerLoops: pzOuterLoops(lv.cells),
      block: "trap",
      rot: 0,
      placed: [], // { id, type, cells: [[r,c],...], loops }
      occ: new Map(), // "r,c" -> placedId
      nextId: 1,
      hoverCells: null,
      done: false
    };
    if (lv.id === 1) PZ.block = "hex";
    document.title = `${lv.id}단계 ${lv.name} · 도형 퍼즐 · 1you 수학교실`;
    app.innerHTML = `
      <div class="pz-wrap">
        <div class="pz-top">
          <div class="pz-top-left">
            <nav class="crumb"><a href="#/game/puzzle">← 단계 고르기</a></nav>
            <h1 class="pz-title">${lv.id}단계 · ${lv.name}</h1>
          </div>
          <div class="pz-chips">
            <span class="tchip" data-pzfill>채운 칸 0/${lv.cells.length}</span>
            <span class="tchip score" data-pzused>쓴 블록 0개</span>
          </div>
        </div>

        <section class="pz-board-card" data-pzcard>
          <div class="pz-svg-wrap">
            <svg class="pz-svg" data-pzsvg viewBox="${PZ.viewBox}" role="img" aria-label="${lv.name} 도형 퍼즐 판"></svg>
          </div>
          <p class="pz-msg" data-pzmsg aria-live="polite">블록을 고르고 빈 칸을 눌러 채워 보세요. 놓인 블록을 누르면 빠져요.</p>
          <div class="pz-win" data-pzwin hidden></div>
        </section>

        <section class="pz-dock" aria-label="패턴 블록 고르기">
          <div class="pz-blocks" data-pzblocks></div>
          <div class="pz-acts">
            <button type="button" class="btn fill pz-rotbtn" data-pzrot>↻ 돌리기 (60°)</button>
            <button type="button" class="btn line" data-pzreset>↺ 처음부터</button>
          </div>
        </section>
      </div>`;

    const svgEl = app.querySelector("[data-pzsvg]");
    const blocksEl = app.querySelector("[data-pzblocks]");
    const rotBtn = app.querySelector("[data-pzrot]");
    const resetBtn = app.querySelector("[data-pzreset]");

    svgEl.addEventListener("click", e => {
      if (!PZ) return;
      const placedG = e.target.closest("[data-pid]");
      if (placedG) {
        removePuzzleBlock(+placedG.dataset.pid);
        return;
      }
      const cellEl = e.target.closest("[data-r]");
      if (!cellEl) return;
      const r = +cellEl.dataset.r, c = +cellEl.dataset.c;
      const pt = pzEventSvgPoint(svgEl, e);
      tryPlacePuzzleBlock(r, c, pt);
    });

    svgEl.addEventListener("pointermove", e => {
      if (!PZ || e.pointerType !== "mouse" || PZ.done) return;
      const cellEl = e.target.closest("[data-r]");
      if (!cellEl || e.target.closest("[data-pid]")) {
        if (PZ.hoverCells) { PZ.hoverCells = null; renderPuzzleBoard(); }
        return;
      }
      const r = +cellEl.dataset.r, c = +cellEl.dataset.c;
      const pt = pzEventSvgPoint(svgEl, e);
      const best = findBestPuzzlePlacement(r, c, pt);
      const sig = best ? best.map(([pr, pc]) => pzKey(pr, pc)).sort().join("|") : "";
      const prevSig = PZ.hoverCells ? PZ.hoverCells.map(([pr, pc]) => pzKey(pr, pc)).sort().join("|") : "";
      if (sig !== prevSig) {
        PZ.hoverCells = best;
        renderPuzzleBoard();
      }
    });
    svgEl.addEventListener("pointerleave", () => {
      if (PZ && PZ.hoverCells) { PZ.hoverCells = null; renderPuzzleBoard(); }
    });

    blocksEl.addEventListener("click", e => {
      const btn = e.target.closest("[data-btype]");
      if (!btn || !PZ) return;
      PZ.block = btn.dataset.btype;
      PZ.hoverCells = null;
      renderPuzzleDock();
      renderPuzzleBoard();
    });

    rotBtn.addEventListener("click", () => {
      if (!PZ) return;
      PZ.rot = (PZ.rot + 1) % 6;
      PZ.hoverCells = null;
      renderPuzzleDock();
      renderPuzzleBoard();
    });

    resetBtn.addEventListener("click", () => {
      if (!PZ) return;
      PZ.placed = [];
      PZ.occ.clear();
      PZ.done = false;
      PZ.hoverCells = null;
      setPuzzleMsg("블록을 고르고 빈 칸을 눌러 채워 보세요. 놓인 블록을 누르면 빠져요.");
      const winEl = app.querySelector("[data-pzwin]");
      if (winEl) { winEl.hidden = true; winEl.innerHTML = ""; }
      renderPuzzleBoard();
    });

    renderPuzzleDock();
    renderPuzzleBoard();
  }

  function pzEventSvgPoint(svgEl, e) {
    try {
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return null;
      const pt = svgEl.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const res = pt.matrixTransform(ctm.inverse());
      return [res.x, res.y];
    } catch { return null; }
  }

  // 누른 칸 (r, c)을 포함하는 자리 중 목표 안이고 겹치지 않는 최적의 자리 찾기
  function findBestPuzzlePlacement(r, c, clickPt) {
    if (!PZ) return null;
    const shape = pzShapeAt(PZ.block, PZ.rot);
    const clickedUp = pzUp(r, c);
    const cands = [];
    const seen = new Set();
    for (const [sr, sc] of shape) {
      if (pzUp(sr, sc) !== clickedUp) continue;
      const dr = r - sr, dc = c - sc;
      const placed = shape.map(([tr, tc]) => [tr + dr, tc + dc]);
      if (!placed.every(([pr, pc]) => PZ.targetSet.has(pzKey(pr, pc)) && !PZ.occ.has(pzKey(pr, pc)))) continue;
      const sig = placed.map(([pr, pc]) => pzKey(pr, pc)).sort().join("|");
      if (seen.has(sig)) continue;
      seen.add(sig);
      const cs = placed.map(([pr, pc]) => pzCenter(pr, pc));
      const mx = cs.reduce((a, p) => a + p[0], 0) / cs.length;
      const my = cs.reduce((a, p) => a + p[1], 0) / cs.length;
      const ref = clickPt || pzCenter(r, c);
      const dist = Math.hypot(mx - ref[0], my - ref[1]);
      cands.push({ placed, dist });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => a.dist - b.dist);
    return cands[0].placed;
  }

  function setPuzzleMsg(text, cls = "") {
    clearTimeout(pzMsgTimer);
    const el = app.querySelector("[data-pzmsg]");
    if (!el) return;
    el.textContent = text;
    el.className = "pz-msg" + (cls ? " " + cls : "");
    if (cls === "ng") {
      pzMsgTimer = setTimeout(() => {
        if (!PZ || PZ.done) return;
        const m = app.querySelector("[data-pzmsg]");
        if (m) {
          m.textContent = "블록을 돌리거나 다른 블록을 골라 보세요.";
          m.className = "pz-msg";
        }
      }, 1800);
    }
  }

  function tryPlacePuzzleBlock(r, c, clickPt) {
    if (!PZ || PZ.done) return;
    const cells = findBestPuzzlePlacement(r, c, clickPt);
    if (!cells) {
      beep(false);
      setPuzzleMsg("여기에는 들어가지 않아요", "ng");
      const card = app.querySelector("[data-pzcard]");
      if (card) {
        card.classList.remove("pz-shake");
        void card.offsetWidth;
        card.classList.add("pz-shake");
        card.addEventListener("animationend", () => card.classList.remove("pz-shake"), { once: true });
      }
      return;
    }
    const card = app.querySelector("[data-pzcard]");
    if (card) card.classList.remove("pz-shake");
    const id = PZ.nextId++;
    const loops = pzOuterLoops(cells);
    PZ.placed.push({ id, type: PZ.block, cells, loops });
    cells.forEach(([pr, pc]) => PZ.occ.set(pzKey(pr, pc), id));
    PZ.hoverCells = null;
    beep(true);
    setPuzzleMsg("좋아요! 빈 칸을 마저 채워 보세요.", "ok");
    renderPuzzleBoard();

    if (PZ.occ.size === PZ.lv.cells.length) {
      completePuzzle();
    }
  }

  function removePuzzleBlock(pid) {
    if (!PZ) return;
    const idx = PZ.placed.findIndex(p => p.id === pid);
    if (idx < 0) return;
    const item = PZ.placed[idx];
    item.cells.forEach(([pr, pc]) => PZ.occ.delete(pzKey(pr, pc)));
    PZ.placed.splice(idx, 1);
    PZ.done = false;
    PZ.hoverCells = null;
    const winEl = app.querySelector("[data-pzwin]");
    if (winEl) { winEl.hidden = true; winEl.innerHTML = ""; }
    setPuzzleMsg("블록을 뺐어요. 다른 모양으로 채워 보세요.");
    renderPuzzleBoard();
  }

  function completePuzzle() {
    if (!PZ || PZ.done) return;
    PZ.done = true;
    const lv = PZ.lv, used = PZ.placed.length;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.puzzle || typeof S.games.puzzle !== "object") S.games.puzzle = {};
    S.games.puzzle["lv" + lv.id] = 1;
    save(true);
    setPuzzleMsg(`🎉 완성! 블록 ${used}개로 빈 모양을 모두 채웠어요.`, "ok");
    const hint = used <= lv.min
      ? `가장 적은 블록 ${lv.min}개로 완벽하게 채웠어요! 정말 대단해요!`
      : `힌트: 블록 ${lv.min}개로도 채울 수 있어요. 다시 도전해 볼까요?`;
    const nextLv = lv.id < PUZZLE_LEVELS.length ? lv.id + 1 : 0;
    const winEl = app.querySelector("[data-pzwin]");
    if (winEl) {
      winEl.hidden = false;
      winEl.innerHTML = `
        <div class="pz-win-head">🎉 완성! <span>쓴 블록 <b>${used}개</b></span></div>
        <p class="pz-win-hint">${hint}</p>
        <div class="pz-win-acts">
          ${nextLv ? `<a class="btn fill" href="#/game/puzzle/${nextLv}">다음 단계 (${nextLv}단계) →</a>` : ""}
          <button type="button" class="btn line" data-pzagain>다시 도전</button>
          <a class="btn line" href="#/game/puzzle">단계 고르기</a>
        </div>`;
      winEl.querySelector("[data-pzagain]").addEventListener("click", () => {
        const resetBtn = app.querySelector("[data-pzreset]");
        if (resetBtn) resetBtn.click();
      });
    }
    confetti();
  }

  function renderPuzzleDock() {
    if (!PZ) return;
    const blocksEl = app.querySelector("[data-pzblocks]");
    if (!blocksEl) return;
    blocksEl.innerHTML = PZ_BLOCKS.map(b => {
      const on = PZ.block === b.id;
      const shape = pzShapeAt(b.id, PZ.rot);
      return `
        <button type="button" class="pz-bbtn${on ? " on" : ""}" data-btype="${b.id}" aria-pressed="${on}">
          <span class="pz-bico">${pzMiniSVG(shape, b.fill, b.stroke, 22)}</span>
          <span class="pz-bname">${b.name}</span>
          <span class="pz-bcnt">칸 ${b.count}개</span>
        </button>`;
    }).join("");
  }

  function renderPuzzleBoard() {
    if (!PZ) return;
    const svgEl = app.querySelector("[data-pzsvg]");
    if (!svgEl) return;
    const fillChip = app.querySelector("[data-pzfill]");
    const usedChip = app.querySelector("[data-pzused]");
    if (fillChip) fillChip.textContent = `채운 칸 ${PZ.occ.size}/${PZ.lv.cells.length}`;
    if (usedChip) usedChip.textContent = `쓴 블록 ${PZ.placed.length}개`;

    // 1) 빈 모양 배경 + 정삼각형 격자 칸
    const bgPolys = PZ.outerLoops.map(lp => `<polygon points="${pzPtsStr(lp)}" fill="#E7EDF5" stroke="#8C9BB0" stroke-width="2.6" stroke-linejoin="round"/>`).join("");
    const gridCells = PZ.lv.cells.map(([r, c]) => {
      const pts = pzPtsStr(pzTriVerts(r, c));
      return `<polygon class="pz-cell" data-r="${r}" data-c="${c}" points="${pts}" fill="transparent" stroke="#C5D0E0" stroke-width="1.3" stroke-linejoin="round"/>`;
    }).join("");

    // 2) 마우스 올림 미리보기
    let ghost = "";
    if (PZ.hoverCells && !PZ.done) {
      const b = PZ_BLOCK_MAP[PZ.block];
      const loops = pzOuterLoops(PZ.hoverCells);
      ghost = loops.map(lp => `<polygon points="${pzPtsStr(lp)}" fill="${b.fill}" fill-opacity="0.34" stroke="${b.stroke}" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round" pointer-events="none"/>`).join("");
    }

    // 3) 놓인 패턴 블록
    const placedSvg = PZ.placed.map(p => {
      const b = PZ_BLOCK_MAP[p.type];
      const innerTris = p.cells.length > 1
        ? p.cells.map(([r, c]) => `<polygon points="${pzPtsStr(pzTriVerts(r, c))}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1.1"/>`).join("")
        : "";
      const outer = p.loops.map(lp => `<polygon points="${pzPtsStr(lp)}" fill="${b.fill}" stroke="${b.stroke}" stroke-width="2.4" stroke-linejoin="round"/>`).join("");
      return `<g class="pz-placed" data-pid="${p.id}" role="button" aria-label="${b.name} 블록 빼기">${outer}${innerTris}</g>`;
    }).join("");

    svgEl.innerHTML = `${bgPolys}${gridCells}${ghost}${placedSvg}`;
  }

  /* ---------- 수 만들기 퍼즐 ---------- */
  const MAKE_PER = 5;
  const MAKE_LEVELS = [
    { id: "g12", name: "1·2학년", cards: 3, ops: ["+", "−"], desc: "수 카드 3장 · + −", hint: "더하기와 빼기로 목표 수를 만들어요" },
    { id: "g34", name: "3·4학년", cards: 3, ops: ["+", "−", "×"], desc: "수 카드 3장 · + − ×", hint: "곱셈을 먼저 계산해요" },
    { id: "g56", name: "5·6학년", cards: 4, ops: ["+", "−", "×", "÷"], desc: "수 카드 4장 · + − × ÷", hint: "곱셈과 나눗셈을 먼저 계산해요" }
  ];
  const MAKE_LEVEL_MAP = Object.fromEntries(MAKE_LEVELS.map(l => [l.id, l]));

  // eval 없이 교과서 연산 순서(×, ÷ 먼저 왼쪽→오른쪽, 다음 +, − 왼쪽→오른쪽)로 계산
  function evalMakeExpr(nums, ops) {
    if (!nums.length || ops.length !== nums.length - 1) return { ok: false, reason: "incomplete" };
    const remVals = [nums[0]];
    const remOps = [];
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const b = nums[i + 1];
      if (op === "×") {
        remVals[remVals.length - 1] = remVals[remVals.length - 1] * b;
      } else if (op === "÷") {
        const a = remVals[remVals.length - 1];
        if (b === 0 || a % b !== 0) return { ok: false, reason: "div" };
        remVals[remVals.length - 1] = a / b;
      } else {
        remOps.push(op);
        remVals.push(b);
      }
    }
    let acc = remVals[0];
    let hadNeg = acc < 0;
    for (let i = 0; i < remOps.length; i++) {
      acc = remOps[i] === "+" ? acc + remVals[i + 1] : acc - remVals[i + 1];
      if (acc < 0) hadNeg = true;
    }
    return { ok: true, value: acc, hadNeg };
  }

  function mkFormatExpr(nums, ops) {
    let s = String(nums[0]);
    for (let i = 0; i < ops.length; i++) s += ` ${ops[i]} ${nums[i + 1]}`;
    return s;
  }

  function mkWithParticle(n) {
    const d = Math.abs(n) % 10;
    const hasBatchim = n === 0 || (d !== 2 && d !== 4 && d !== 5 && d !== 9);
    const numStr = n < 0 ? `−${Math.abs(n)}` : String(n);
    return `${numStr}${hasBatchim ? "이" : "가"}`;
  }

  function genMakeOne(lv, prevTarget) {
    const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    for (let tries = 0; tries < 500; tries++) {
      const nums = [];
      for (let i = 0; i < lv.cards; i++) nums.push(ri(1, 9));
      const ops = [];
      for (let i = 0; i < lv.cards - 1; i++) ops.push(lv.ops[ri(0, lv.ops.length - 1)]);
      const res = evalMakeExpr(nums, ops);
      if (!res.ok || res.hadNeg || res.value < 1 || res.value > 100 || res.value === prevTarget) continue;
      const cards = nums.slice();
      for (let i = cards.length - 1; i > 0; i--) {
        const j = ri(0, i);
        const t = cards[i]; cards[i] = cards[j]; cards[j] = t;
      }
      return { cards, target: res.value, sample: mkFormatExpr(nums, ops) };
    }
    // 안전한 예비 문제
    const nums = lv.cards === 4 ? [2, 3, 4, 1] : [3, 4, 2];
    const ops = lv.cards === 4 ? ["+", "+", "+"] : ["+", "+"];
    const target = evalMakeExpr(nums, ops).value;
    return { cards: nums.slice().reverse(), target, sample: mkFormatExpr(nums, ops) };
  }

  function genMakeRound(lv) {
    const list = [];
    let prev = -1;
    for (let i = 0; i < MAKE_PER; i++) {
      const q = genMakeOne(lv, prev);
      prev = q.target;
      list.push(q);
    }
    return list;
  }

  function makePickerPage() {
    document.title = "수 만들기 퍼즐 · 1you 수학교실";
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>수 만들기 퍼즐</h1>
          <p>주어진 수 카드를 모두 한 번씩 써서 목표 수를 만들어 보세요. 한 판에 ${MAKE_PER}문제예요.</p>
        </div>
        ${ART.scene("make")}
      </section>
      <div class="mk-lvgrid">
        ${MAKE_LEVELS.map(lv => {
          const b = makeBest(lv.id);
          return `<a class="mk-lvcard" href="#/game/make/${lv.id}">
            <span class="mk-lvhead">
              <b>${lv.name}</b>
              <span class="mk-lvbest ${b > 0 ? "on" : ""}">${b > 0 ? `최고 ${b}/${MAKE_PER}문제` : "도전하기 →"}</span>
            </span>
            <span class="mk-lvdesc">${lv.desc}</span>
            <small class="mk-lvhint">${lv.hint}</small>
          </a>`;
        }).join("")}
      </div>`;
  }

  function startMake(lvId) {
    const lv = MAKE_LEVEL_MAP[lvId] || MAKE_LEVELS[0];
    stopTimers();
    MK = {
      lv,
      qs: genMakeRound(lv),
      i: 0,
      score: 0,
      tokens: [], // { type: "num", idx, val } | { type: "op", val }
      locked: false,
      skipped: false,
      msg: "",
      msgKind: "",
      log: []
    };
    document.title = `수 만들기 퍼즐 · ${lv.name} · 1you 수학교실`;
    renderMake();
    window.scrollTo(0, 0);
  }

  function mkAdvance() {
    if (!MK) return;
    clearTimeout(mkTimer); mkTimer = null;
    MK.i++;
    if (MK.i >= MAKE_PER) { finishMake(); return; }
    MK.tokens = [];
    MK.locked = false;
    MK.skipped = false;
    MK.msg = "";
    MK.msgKind = "";
    renderMake();
  }

  function mkShakeStage() {
    const stage = app.querySelector("[data-mkstage]");
    if (!stage) return;
    stage.classList.remove("mk-shake");
    void stage.offsetWidth;
    stage.classList.add("mk-shake");
    stage.addEventListener("animationend", () => stage.classList.remove("mk-shake"), { once: true });
  }

  function mkClearFeedback() {
    if (!MK) return;
    MK.msg = "";
    MK.msgKind = "";
    const stage = app.querySelector("[data-mkstage]");
    if (stage) stage.classList.remove("mk-shake");
  }

  function renderMake() {
    if (!MK) return;
    const lv = MK.lv;
    const q = MK.qs[MK.i];
    const totalSlots = lv.cards * 2 - 1;
    const usedIdx = new Set(MK.tokens.filter(t => t.type === "num").map(t => t.idx));
    const complete = MK.tokens.length === totalSlots;
    const expectNum = MK.tokens.length % 2 === 0;
    const canReplaceOp = !MK.locked && !complete && MK.tokens.length > 0 && expectNum;

    const slotsHtml = Array.from({ length: totalSlots }, (_, idx) => {
      const isNum = idx % 2 === 0;
      const tok = MK.tokens[idx];
      const isCur = !MK.locked && !complete && idx === MK.tokens.length;
      if (tok) {
        return `<span class="mk-slot filled ${isNum ? "num" : "op"}">${tok.val}</span>`;
      }
      return `<span class="mk-slot empty ${isNum ? "num" : "op"}${isCur ? " cur" : ""}">${isNum ? "?" : "○"}</span>`;
    }).join("");

    const defaultMsg = MK.locked ? "" : (complete ? "식이 완성되었어요. 확인을 눌러 보세요!" : (expectNum ? "수 카드를 눌러 식에 넣어 보세요." : "연산 기호를 골라 주세요."));
    const msgText = MK.msg || defaultMsg;
    const msgCls = MK.msgKind ? ` ${MK.msgKind}` : "";
    const stageState = MK.msgKind === "ok" ? " ok" : "";

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/make">← 단계 고르기</a></nav>
      <div class="mk-wrap">
        <div class="mk-top">
          <span class="mk-lvtag">🔢 ${lv.name}</span>
          <div class="mk-chips">
            <span class="chip">${MK.i + 1} / ${MAKE_PER}</span>
            <span class="chip ok">맞힘 ${MK.score}</span>
          </div>
        </div>

        <section class="mk-stage${stageState}" data-mkstage>
          <div class="mk-target-row">
            <span class="mk-target-lbl">목표 수</span>
            <strong class="mk-target-num">${q.target}</strong>
          </div>
          <div class="mk-expr" aria-label="만든 식">${slotsHtml}</div>
          <p class="mk-msg${msgCls}" aria-live="polite">${msgText}</p>
        </section>

        <section class="mk-pad">
          <div class="mk-cards c${lv.cards}">
            ${q.cards.map((n, idx) => {
              const used = usedIdx.has(idx);
              const disabled = MK.locked || used || !expectNum || complete;
              return `<button type="button" class="mk-card${used ? " used" : ""}" data-mknum="${idx}"${disabled ? " disabled" : ""} aria-label="수 카드 ${n}">${n}</button>`;
            }).join("")}
          </div>

          <div class="mk-ops o${lv.ops.length}">
            ${lv.ops.map(op => {
              const active = canReplaceOp && MK.tokens[MK.tokens.length - 1].val === op;
              const disabled = MK.locked || complete || (expectNum && !canReplaceOp);
              return `<button type="button" class="mk-op${active ? " on" : ""}" data-mkop="${op}"${disabled ? " disabled" : ""} aria-label="${op === "+" ? "더하기" : op === "−" ? "빼기" : op === "×" ? "곱하기" : "나누기"}">${op}</button>`;
            }).join("")}
          </div>

          <div class="mk-acts">
            <button type="button" class="btn line mk-act" data-mkdel${MK.locked || !MK.tokens.length ? " disabled" : ""}>지우기</button>
            <button type="button" class="btn line mk-act" data-mkclr${MK.locked || !MK.tokens.length ? " disabled" : ""}>다시</button>
            ${MK.skipped
              ? `<button type="button" class="btn fill mk-act mk-go" data-mknext>${MK.i + 1 < MAKE_PER ? "다음 문제 →" : "결과 보기 →"}</button>`
              : `<button type="button" class="btn ${complete ? "fill" : "line"} mk-act mk-go" data-mkok${MK.locked ? " disabled" : ""}>확인</button>`
            }
            <button type="button" class="btn line mk-act mk-skip" data-mkskip${MK.locked ? " disabled" : ""}>건너뛰기</button>
          </div>
        </section>
      </div>`;

    app.querySelectorAll("[data-mknum]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!MK || MK.locked) return;
        const idx = +btn.dataset.mknum;
        if (MK.tokens.length % 2 !== 0 || MK.tokens.length >= totalSlots) return;
        if (MK.tokens.some(t => t.type === "num" && t.idx === idx)) return;
        mkClearFeedback();
        MK.tokens.push({ type: "num", idx, val: q.cards[idx] });
        renderMake();
      });
    });

    app.querySelectorAll("[data-mkop]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!MK || MK.locked) return;
        const op = btn.dataset.mkop;
        if (MK.tokens.length >= totalSlots) return;
        mkClearFeedback();
        if (MK.tokens.length % 2 === 1) {
          MK.tokens.push({ type: "op", val: op });
          renderMake();
        } else if (MK.tokens.length > 0) {
          MK.tokens[MK.tokens.length - 1] = { type: "op", val: op };
          renderMake();
        }
      });
    });

    const delBtn = app.querySelector("[data-mkdel]");
    if (delBtn) delBtn.addEventListener("click", () => {
      if (!MK || MK.locked || !MK.tokens.length) return;
      mkClearFeedback();
      MK.tokens.pop();
      renderMake();
    });

    const clrBtn = app.querySelector("[data-mkclr]");
    if (clrBtn) clrBtn.addEventListener("click", () => {
      if (!MK || MK.locked || !MK.tokens.length) return;
      mkClearFeedback();
      MK.tokens = [];
      renderMake();
    });

    const okBtn = app.querySelector("[data-mkok]");
    if (okBtn) okBtn.addEventListener("click", () => {
      if (!MK || MK.locked) return;
      if (MK.tokens.length < totalSlots) {
        beep(false);
        MK.msg = "수 카드를 모두 써서 식을 완성해 보세요.";
        MK.msgKind = "ng";
        renderMake();
        mkShakeStage();
        return;
      }
      const nums = MK.tokens.filter(t => t.type === "num").map(t => t.val);
      const ops = MK.tokens.filter(t => t.type === "op").map(t => t.val);
      const res = evalMakeExpr(nums, ops);
      if (!res.ok && res.reason === "div") {
        beep(false);
        MK.msg = "나누어떨어지지 않아요";
        MK.msgKind = "ng";
        renderMake();
        mkShakeStage();
        return;
      }
      if (res.ok && res.value === q.target) {
        MK.locked = true;
        MK.score++;
        const exprStr = mkFormatExpr(nums, ops);
        MK.log.push({ target: q.target, expr: exprStr, sample: q.sample, ok: true });
        MK.msg = `정답이에요! ${exprStr} = ${q.target}`;
        MK.msgKind = "ok";
        beep(true);
        renderMake();
        mkTimer = setTimeout(mkAdvance, 1050);
        return;
      }
      beep(false);
      MK.msg = `${mkWithParticle(res.value)} 나왔어요. 다시 해 봐요`;
      MK.msgKind = "ng";
      renderMake();
      mkShakeStage();
    });

    const skipBtn = app.querySelector("[data-mkskip]");
    if (skipBtn) skipBtn.addEventListener("click", () => {
      if (!MK || MK.locked) return;
      MK.locked = true;
      MK.skipped = true;
      MK.log.push({ target: q.target, expr: "", sample: q.sample, ok: false });
      MK.msg = `예시 식: ${q.sample} = ${q.target}`;
      MK.msgKind = "info";
      renderMake();
      mkTimer = setTimeout(mkAdvance, 2400);
    });

    const nextBtn = app.querySelector("[data-mknext]");
    if (nextBtn) nextBtn.addEventListener("click", () => mkAdvance());
  }

  function finishMake() {
    if (!MK) return;
    stopTimers();
    const lv = MK.lv;
    const score = MK.score;
    const log = MK.log;
    if (!S.games.make) S.games.make = {};
    const prev = makeBest(lv.id);
    const isNewBest = score > prev;
    if (isNewBest) S.games.make[lv.id] = score;
    save(true);
    MK = null;

    const cheer = score === MAKE_PER
      ? "모든 문제를 다 맞혔어요! 대단해요!"
      : score >= 3 ? "잘했어요! 식을 멋지게 만들어 냈어요."
      : "끝까지 도전해서 멋져요! 한 번 더 해 볼까요?";

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/make">← 수 만들기 퍼즐</a></nav>
      <section class="result mk-res">
        <p class="rname">🔢 수 만들기 퍼즐 · ${lv.name}</p>
        ${isNewBest ? `<p class="mk-newbest">🎉 새 최고 기록이에요!</p>` : ""}
        <h1>${MAKE_PER}문제 중 ${score}문제 맞혔어요</h1>
        <p>${cheer}</p>
        <ul class="mk-log">
          ${log.map((item, idx) => `
            <li class="${item.ok ? "ok" : "skip"}">
              <span class="mk-log-n">${idx + 1}</span>
              <span class="mk-log-eq">${item.ok ? `${item.expr} = <b>${item.target}</b>` : `<small>예시</small> ${item.sample} = <b>${item.target}</b>`}</span>
              <span class="mk-log-st">${item.ok ? "⭕" : "건너뜀"}</span>
            </li>`).join("")}
        </ul>
        <div class="row">
          <button type="button" class="btn fill" data-mkagain>다시 하기</button>
          <a class="btn line" href="#/game/make">다른 단계</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    app.querySelector("[data-mkagain]").addEventListener("click", () => startMake(lv.id));
    if (isNewBest || score === MAKE_PER) confetti();
  }

  /* ---------- 업다운 수 맞히기 ---------- */
  // 모든 값은 정수로 비교(g12: 1~100, g34: 소수×10 → 1~100, g56: 분자(분모 8) → 1~40)
  const UPDOWN_LEVELS = [
    { id: "g12", name: "1·2학년", min: 1, max: 100, axisMax: 100, range: "1 ~ 100 자연수", hint: "1부터 100 사이의 자연수를 맞혀요" },
    { id: "g34", name: "3·4학년", min: 1, max: 100, axisMax: 100, range: "0.1 ~ 10.0 소수 한 자리", hint: "0.1부터 10.0 사이의 소수를 맞혀요" },
    { id: "g56", name: "5·6학년", min: 1, max: 40, axisMax: 40, range: "분모가 8인 분수 (1/8 ~ 5)", hint: "자연수와 분자를 넣어 대분수로 맞혀요" }
  ];
  const UPDOWN_LEVEL_MAP = Object.fromEntries(UPDOWN_LEVELS.map(l => [l.id, l]));

  function udFmtText(lv, v) {
    if (lv.id === "g12") return String(v);
    if (lv.id === "g34") return `${Math.floor(v / 10)}.${v % 10}`;
    const w = Math.floor(v / 8), n = v % 8;
    if (n === 0) return String(w);
    return w > 0 ? `${w}과 ${n}/8` : `${n}/8`;
  }

  function udFmtHTML(lv, v) {
    if (lv.id !== "g56") return udFmtText(lv, v);
    const w = Math.floor(v / 8), n = v % 8;
    if (n === 0) return String(w);
    const frac = `<span class="ud-f"><b>${n}</b><i></i><span>8</span></span>`;
    return w > 0 ? `<span class="ud-mf"><strong>${w}</strong>${frac}</span>` : frac;
  }

  function udParseInput(lv, vals) {
    if (lv.id === "g12") {
      const raw = String(vals.main || "").trim();
      if (!raw) return { ok: false, msg: "수를 입력해 주세요." };
      if (!/^\d+$/.test(raw)) return { ok: false, msg: "1부터 100 사이의 자연수만 입력해 주세요." };
      const v = parseInt(raw, 10);
      if (v < 1 || v > 100) return { ok: false, msg: "1부터 100 사이의 자연수를 입력해 주세요." };
      return { ok: true, val: v };
    }
    if (lv.id === "g34") {
      const raw = String(vals.main || "").trim();
      if (!raw) return { ok: false, msg: "수를 입력해 주세요." };
      if (/^\d+\.\d{2,}$/.test(raw)) return { ok: false, msg: "소수 첫째 자리까지만 입력해 주세요. (예: 3.5)" };
      if (!/^\d+(\.\d)?$/.test(raw)) return { ok: false, msg: "0.1부터 10.0 사이의 소수 한 자리로 입력해 주세요." };
      const parts = raw.split(".");
      const v = parseInt(parts[0], 10) * 10 + (parts[1] ? parseInt(parts[1], 10) : 0);
      if (v < 1 || v > 100) return { ok: false, msg: "0.1부터 10.0 사이의 수를 입력해 주세요." };
      return { ok: true, val: v };
    }
    // g56: 대분수(자연수 0~5, 분자 0~7, 분모 8 고정, 1/8 ~ 5)
    const wRaw = String(vals.whole || "").trim();
    const nRaw = String(vals.num || "").trim();
    if (!wRaw && !nRaw) return { ok: false, msg: "자연수나 분자를 입력해 주세요." };
    if ((wRaw && !/^\d+$/.test(wRaw)) || (nRaw && !/^\d+$/.test(nRaw))) {
      return { ok: false, msg: "숫자만 입력해 주세요." };
    }
    const w = wRaw ? parseInt(wRaw, 10) : 0;
    const n = nRaw ? parseInt(nRaw, 10) : 0;
    if (w < 0 || w > 5) return { ok: false, msg: "자연수는 0부터 5까지만 넣을 수 있어요." };
    if (n < 0 || n > 7) return { ok: false, msg: "분자는 0부터 7까지만 넣을 수 있어요." };
    const v = w * 8 + n;
    if (v === 0) return { ok: false, msg: "0보다 큰 수를 입력해 주세요. (1/8부터 5까지)" };
    if (v > 40) return { ok: false, msg: "5 이하의 수만 입력할 수 있어요." };
    return { ok: true, val: v };
  }

  // 수직선 SVG — 숨은 수 자리는 절대 그리지 않음
  function udLineSVG(lv, lowBound, highBound, history) {
    const x0 = 20, x1 = 340, W = x1 - x0, y = 34;
    const xOf = v => x0 + (v / lv.axisMax) * W;

    const lo = lowBound !== null ? lowBound : lv.min;
    const hi = highBound !== null ? highBound : lv.max;
    const rx = xOf(lo);
    const rw = Math.max(3, xOf(hi) - rx);

    let ticks = "";
    if (lv.id === "g12" || lv.id === "g34") {
      for (let t = 0; t <= 100; t += 10) {
        const x = xOf(t);
        const major = t % 20 === 0;
        ticks += `<line x1="${x.toFixed(1)}" y1="${y - (major ? 7 : 4)}" x2="${x.toFixed(1)}" y2="${y + (major ? 7 : 4)}" stroke="${major ? "#7a869a" : "#cbd5e1"}" stroke-width="${major ? 1.8 : 1.2}"/>`;
        if (major) {
          const lbl = lv.id === "g12" ? String(t) : String(t / 10);
          ticks += `<text x="${x.toFixed(1)}" y="${y + 22}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">${lbl}</text>`;
        }
      }
    } else {
      for (let t = 0; t <= 40; t++) {
        const x = xOf(t);
        const major = t % 8 === 0;
        const half = t % 4 === 0 && !major;
        ticks += `<line x1="${x.toFixed(1)}" y1="${y - (major ? 7 : half ? 5 : 3)}" x2="${x.toFixed(1)}" y2="${y + (major ? 7 : half ? 5 : 3)}" stroke="${major ? "#7a869a" : "#cbd5e1"}" stroke-width="${major ? 1.8 : 1}"/>`;
        if (major) {
          ticks += `<text x="${x.toFixed(1)}" y="${y + 22}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">${t / 8}</text>`;
        }
      }
    }

    const dots = history.map((h, idx) => {
      const cx = xOf(h.val).toFixed(1);
      const isLast = idx === history.length - 1;
      const fill = h.dir === "up" ? "#4285F4" : "#9333EA";
      const r = isLast ? 5.2 : 3.4;
      const arrow = isLast ? `<text x="${cx}" y="${y - 12}" text-anchor="middle" font-size="12" font-weight="900" fill="${fill}">${h.dir === "up" ? "▶" : "◀"}</text>` : "";
      return `${arrow}<circle cx="${cx}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="1.5"/>`;
    }).join("");

    const loMark = lowBound !== null ? `<circle cx="${xOf(lowBound).toFixed(1)}" cy="${y}" r="4.8" fill="#fff" stroke="#4285F4" stroke-width="2.2"/>` : "";
    const hiMark = highBound !== null ? `<circle cx="${xOf(highBound).toFixed(1)}" cy="${y}" r="4.8" fill="#fff" stroke="#9333EA" stroke-width="2.2"/>` : "";

    return `<svg class="ud-svg" viewBox="0 0 360 66" role="img" aria-label="숨은 수가 있을 수 있는 범위를 나타낸 수직선">
      <line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#d5dde8" stroke-width="4" stroke-linecap="round"/>
      <rect x="${rx.toFixed(1)}" y="${y - 6}" width="${rw.toFixed(1)}" height="12" rx="6" fill="#4285F4" fill-opacity="0.24" stroke="#4285F4" stroke-width="1.6"/>
      ${ticks}
      ${dots}
      ${loMark}
      ${hiMark}
    </svg>`;
  }

  function udRangeHTML(lv, lowBound, highBound) {
    if (lowBound !== null && highBound !== null) {
      return `숨은 수는 <b class="ud-lo">${udFmtHTML(lv, lowBound)}</b>보다 크고 <b class="ud-hi">${udFmtHTML(lv, highBound)}</b>보다 작아요.`;
    }
    if (lowBound !== null) {
      return `숨은 수는 <b class="ud-lo">${udFmtHTML(lv, lowBound)}</b>보다 크고 <b>${udFmtHTML(lv, lv.max)}</b> 이하예요.`;
    }
    if (highBound !== null) {
      return `숨은 수는 <b>${udFmtHTML(lv, lv.min)}</b> 이상이고 <b class="ud-hi">${udFmtHTML(lv, highBound)}</b>보다 작아요.`;
    }
    return `범위: <b>${udFmtHTML(lv, lv.min)}</b>부터 <b>${udFmtHTML(lv, lv.max)}</b> 사이예요.`;
  }

  function updownPickerPage() {
    document.title = "업다운 수 맞히기 · 1you 수학교실";
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>업다운 수 맞히기</h1>
          <p>힌트를 보고 숨은 수를 최대한 적은 횟수로 맞혀 보세요.</p>
        </div>
        ${ART.scene("updown")}
      </section>
      <div class="ud-lvgrid">
        ${UPDOWN_LEVELS.map(lv => {
          const b = updownBest(lv.id);
          return `<a class="ud-lvcard" href="#/game/updown/${lv.id}">
            <span class="ud-lvhead">
              <b>${lv.name}</b>
              <span class="ud-lvbest ${b > 0 ? "on" : ""}">${b > 0 ? `최소 ${b}번` : "도전하기 →"}</span>
            </span>
            <span class="ud-lvrange">${lv.range}</span>
            <small class="ud-lvhint">${lv.hint}</small>
          </a>`;
        }).join("")}
      </div>`;
  }

  function startUpdown(lvId) {
    const lv = UPDOWN_LEVEL_MAP[lvId] || UPDOWN_LEVELS[0];
    stopTimers();
    const secret = lv.min + Math.floor(Math.random() * (lv.max - lv.min + 1));
    UD = {
      lv,
      secret,
      low: null,
      high: null,
      history: [], // { val, dir: "up" | "down" }
      msg: "숨은 수를 맞혀 보세요! 가운데 수부터 넣으면 빨라요.",
      msgKind: "",
      draft: { main: "", whole: "", num: "" }
    };
    document.title = `업다운 수 맞히기 · ${lv.name} · 1you 수학교실`;
    renderUpdown(true);
    window.scrollTo(0, 0);
  }

  function udShakeBox() {
    const box = app.querySelector("[data-udbox]");
    if (!box) return;
    box.classList.remove("ud-shake");
    void box.offsetWidth;
    box.classList.add("ud-shake");
    box.addEventListener("animationend", () => box.classList.remove("ud-shake"), { once: true });
  }

  function renderUpdown(focusInput) {
    if (!UD) return;
    const lv = UD.lv;
    const best = updownBest(lv.id);
    const tries = UD.history.length;

    const inputHtml = lv.id === "g56"
      ? `<div class="ud-mix-wrap">
          <label class="ud-mix-field">
            <span>자연수</span>
            <input type="text" inputmode="numeric" maxlength="2" autocomplete="off" class="ud-inp ud-inp-sm" data-udwhole value="${escHTML(UD.draft.whole)}" placeholder="0~5" aria-label="자연수 (0부터 5)">
          </label>
          <div class="ud-frac-inp">
            <label class="ud-mix-field">
              <span>분자</span>
              <input type="text" inputmode="numeric" maxlength="2" autocomplete="off" class="ud-inp ud-inp-sm" data-udnum value="${escHTML(UD.draft.num)}" placeholder="0~7" aria-label="분자 (0부터 7)">
            </label>
            <span class="ud-fbar" aria-hidden="true"></span>
            <span class="ud-fden" aria-label="분모 8">8</span>
          </div>
        </div>`
      : `<input type="text" inputmode="${lv.id === "g34" ? "decimal" : "numeric"}" maxlength="6" autocomplete="off" class="ud-inp" data-udmain value="${escHTML(UD.draft.main)}" placeholder="${lv.id === "g34" ? "0.1 ~ 10.0" : "1 ~ 100"}" aria-label="숨은 수 입력">`;

    const histHtml = tries
      ? `<section class="ud-hist">
          <h2 class="ud-hist-title">지금까지 도전한 수 (${tries}번)</h2>
          <ul class="ud-hist-list">
            ${UD.history.slice().reverse().map((h, revIdx) => {
              const idx = tries - revIdx;
              const isUp = h.dir === "up";
              return `<li class="${h.dir}">
                <span class="ud-hnum">${idx}</span>
                <span class="ud-hval">${udFmtHTML(lv, h.val)}</span>
                <span class="ud-hdir">${isUp ? "더 커요 ⬆" : "더 작아요 ⬇"}</span>
              </li>`;
            }).join("")}
          </ul>
        </section>`
      : "";

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/updown">← 단계 고르기</a></nav>
      <div class="ud-wrap">
        <div class="ud-top">
          <span class="ud-lvtag">🔍 ${lv.name}</span>
          <div class="ud-chips">
            <span class="chip">도전 ${tries}번</span>
            ${best > 0 ? `<span class="chip ok">최소 ${best}번</span>` : ""}
          </div>
        </div>

        <section class="ud-stage">
          <p class="ud-range">${udRangeHTML(lv, UD.low, UD.high)}</p>
          ${udLineSVG(lv, UD.low, UD.high, UD.history)}
          <p class="ud-msg${UD.msgKind ? ` ${UD.msgKind}` : ""}" aria-live="polite">${UD.msg}</p>
        </section>

        <form class="ud-form" data-udform data-udbox novalidate>
          ${inputHtml}
          <div class="ud-btns">
            <button type="submit" class="btn fill ud-btn">확인</button>
            <button type="button" class="btn line ud-btn ud-giveup" data-udgiveup>포기하기</button>
          </div>
        </form>

        ${histHtml}
      </div>`;

    const form = app.querySelector("[data-udform]");
    const mainEl = app.querySelector("[data-udmain]");
    const wholeEl = app.querySelector("[data-udwhole]");
    const numEl = app.querySelector("[data-udnum]");

    if (mainEl) mainEl.addEventListener("input", () => { if (UD) UD.draft.main = mainEl.value; });
    if (wholeEl) wholeEl.addEventListener("input", () => { if (UD) UD.draft.whole = wholeEl.value; });
    if (numEl) numEl.addEventListener("input", () => { if (UD) UD.draft.num = numEl.value; });

    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!UD) return;
      const parsed = udParseInput(lv, {
        main: mainEl ? mainEl.value : "",
        whole: wholeEl ? wholeEl.value : "",
        num: numEl ? numEl.value : ""
      });
      if (!parsed.ok) {
        beep(false);
        UD.msg = parsed.msg;
        UD.msgKind = "ng";
        renderUpdown(true);
        udShakeBox();
        return;
      }
      const v = parsed.val;
      if (UD.history.some(h => h.val === v)) {
        beep(false);
        UD.msg = "이미 해 본 수예요";
        UD.msgKind = "ng";
        UD.draft = { main: "", whole: "", num: "" };
        renderUpdown(true);
        udShakeBox();
        return;
      }
      if (v === UD.secret) {
        UD.history.push({ val: v, dir: "ok" });
        beep(true);
        finishUpdown(false);
        return;
      }
      const dir = v < UD.secret ? "up" : "down";
      if (dir === "up") {
        UD.low = UD.low === null ? v : Math.max(UD.low, v);
        UD.msg = "숨은 수는 이보다 더 커요 ⬆";
      } else {
        UD.high = UD.high === null ? v : Math.min(UD.high, v);
        UD.msg = "숨은 수는 이보다 더 작아요 ⬇";
      }
      UD.msgKind = dir;
      UD.history.push({ val: v, dir });
      UD.draft = { main: "", whole: "", num: "" };
      renderUpdown(true);
    });

    app.querySelector("[data-udgiveup]").addEventListener("click", () => {
      if (!UD) return;
      finishUpdown(true);
    });

    if (focusInput) {
      const targetEl = mainEl || wholeEl;
      if (targetEl) targetEl.focus();
    }
  }

  function finishUpdown(gaveUp) {
    if (!UD) return;
    const lv = UD.lv;
    const secret = UD.secret;
    const tries = UD.history.length;
    const history = UD.history.slice();
    let isNewBest = false;

    if (!gaveUp) {
      if (!S.games.updown) S.games.updown = {};
      const prev = updownBest(lv.id);
      isNewBest = prev === 0 || tries < prev;
      if (isNewBest) {
        S.games.updown[lv.id] = tries;
        save(true);
      }
    }
    UD = null;

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/updown">← 업다운 수 맞히기</a></nav>
      <section class="result ud-res">
        <p class="rname">🔍 업다운 수 맞히기 · ${lv.name}</p>
        ${!gaveUp && isNewBest ? `<p class="ud-newbest">🎉 새 최소 기록이에요!</p>` : ""}
        ${gaveUp
          ? `<h1>아쉽지만 다음에는 맞힐 수 있어요!</h1>
             <div class="ud-reveal"><span>숨은 수</span><strong>${udFmtHTML(lv, secret)}</strong></div>
             <p class="ud-subnote">포기한 판은 기록에 남지 않아요.</p>`
          : `<p class="ud-okbadge">맞았어요!</p>
             <h1>${tries}번 만에 맞혔어요</h1>
             <div class="ud-reveal ok"><span>숨은 수</span><strong>${udFmtHTML(lv, secret)}</strong></div>`
        }
        <p class="ud-tip">💡 팁: 가운데 수를 고르면 범위를 반씩 줄여서 빨리 찾을 수 있어요.</p>
        ${history.length
          ? `<div class="ud-path">
              ${history.map(h => `<span class="ud-pill ${h.dir}">${udFmtHTML(lv, h.val)}${h.dir === "up" ? " ⬆" : h.dir === "down" ? " ⬇" : " ⭕"}</span>`).join("")}
            </div>`
          : ""
        }
        <div class="row">
          <button type="button" class="btn fill" data-udagain>다시 하기</button>
          <a class="btn line" href="#/game/updown">다른 단계</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    app.querySelector("[data-udagain]").addEventListener("click", () => startUpdown(lv.id));
    if (!gaveUp && isNewBest) confetti();
  }

  /* ---------- 문구점 거스름돈 ---------- */
  const SHOP_PER = 10;
  const SHOP_LEVELS = [
    {
      id: "easy", name: "쉬움",
      minPrice: 100, maxPrice: 1000,
      coins: [10, 50, 100, 500], bills: [1000],
      range: "물건값 100 ~ 1,000원 (10원 단위)",
      hint: "10·50·100·500원 동전과 1,000원 지폐"
    },
    {
      id: "hard", name: "어려움",
      minPrice: 1000, maxPrice: 10000,
      coins: [10, 50, 100, 500], bills: [1000, 5000, 10000],
      range: "물건값 1,000 ~ 10,000원 (10원 단위)",
      hint: "동전 4종과 1,000·5,000·10,000원 지폐"
    }
  ];
  const SHOP_LEVEL_MAP = Object.fromEntries(SHOP_LEVELS.map(l => [l.id, l]));

  const SHOP_ITEMS_EASY = [
    { ico: "✏️", name: "연필", obj: "을" },
    { ico: "🧽", name: "지우개", obj: "를" },
    { ico: "📏", name: "자", obj: "를" },
    { ico: "🧴", name: "풀", obj: "을" },
    { ico: "📎", name: "클립", obj: "을" },
    { ico: "🖊️", name: "볼펜", obj: "을" },
    { ico: "⭐", name: "스티커", obj: "를" },
    { ico: "📓", name: "미니 공책", obj: "을" },
    { ico: "🖍️", name: "색연필", obj: "을" },
    { ico: "🔖", name: "책갈피", obj: "를" }
  ];
  const SHOP_ITEMS_HARD = [
    { ico: "📓", name: "공책", obj: "을" },
    { ico: "✂️", name: "가위", obj: "를" },
    { ico: "🖍️", name: "크레파스", obj: "를" },
    { ico: "🎨", name: "스케치북", obj: "을" },
    { ico: "🖌️", name: "물감", obj: "을" },
    { ico: "📐", name: "삼각자 세트", obj: "를" },
    { ico: "✏️", name: "필통", obj: "을" },
    { ico: "🗂️", name: "파일철", obj: "을" },
    { ico: "🖊️", name: "형광펜 세트", obj: "를" },
    { ico: "📝", name: "메모지 세트", obj: "를" }
  ];

  const shFmt = n => Math.trunc(n).toLocaleString("ko-KR");

  function shPickPaid(lv, price) {
    const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    if (lv.id === "easy") {
      if (price < 500) {
        return Math.random() < 0.55
          ? { paid: 500, pieces: [500] }
          : { paid: 1000, pieces: [1000] };
      }
      return { paid: 1000, pieces: [1000] };
    }
    // hard: 1,000 ~ 9,990원 → 자연스러운 지폐 조합 (5000, 10000 또는 1000원 지폐 여러 장)
    const nextK = (Math.floor(price / 1000) + 1) * 1000;
    const opts = [];
    if (price < 4000) {
      opts.push({ paid: nextK, pieces: Array(nextK / 1000).fill(1000) });
      opts.push({ paid: 5000, pieces: [5000] });
      opts.push({ paid: 10000, pieces: [10000] });
    } else if (price < 5000) {
      opts.push({ paid: 5000, pieces: [5000] });
      opts.push({ paid: 10000, pieces: [10000] });
    } else if (price < 9000) {
      const extra = (nextK - 5000) / 1000;
      opts.push({ paid: nextK, pieces: [5000, ...Array(extra).fill(1000)] });
      opts.push({ paid: 10000, pieces: [10000] });
    } else {
      opts.push({ paid: 10000, pieces: [10000] });
    }
    return opts[ri(0, opts.length - 1)];
  }

  function genShopRound(lv) {
    const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pool = (lv.id === "easy" ? SHOP_ITEMS_EASY : SHOP_ITEMS_HARD).slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = ri(0, i);
      const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    const qs = [];
    for (let i = 0; i < SHOP_PER; i++) {
      const mode = i % 2 === 0 ? "pay" : "change";
      const item = pool[i % pool.length];
      if (mode === "pay") {
        const price = ri(lv.minPrice / 10, lv.maxPrice / 10) * 10;
        qs.push({ mode, item, price });
      } else {
        const maxC = lv.maxPrice - 10; // 거스름돈이 최소 10원 이상 되도록
        const price = ri(lv.minPrice / 10, maxC / 10) * 10;
        const { paid, pieces } = shPickPaid(lv, price);
        qs.push({ mode, item, price, paid, pieces, change: paid - price });
      }
    }
    return qs;
  }

  function shMoneyUnitHTML(d, extraCls) {
    const isBill = d >= 1000;
    return `<span class="sh-money ${isBill ? "bill" : "coin"} d${d}${extraCls ? ` ${extraCls}` : ""}"><b>${shFmt(d)}</b><small>원</small></span>`;
  }

  function shopPickerPage() {
    document.title = "문구점 거스름돈 · 1you 수학교실";
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>문구점 거스름돈</h1>
          <p>물건값을 동전과 지폐로 내고, 거스름돈을 계산해 보세요. 한 판에 ${SHOP_PER}문제예요.</p>
        </div>
        ${ART.scene("shop")}
      </section>
      <div class="sh-lvgrid">
        ${SHOP_LEVELS.map(lv => {
          const b = shopBest(lv.id);
          return `<a class="sh-lvcard" href="#/game/shop/${lv.id}">
            <span class="sh-lvhead">
              <b>${lv.name}</b>
              <span class="sh-lvbest ${b > 0 ? "on" : ""}">${b > 0 ? `최고 ${b}/${SHOP_PER}문제` : "도전하기 →"}</span>
            </span>
            <span class="sh-lvrange">${lv.range}</span>
            <small class="sh-lvhint">${lv.hint}</small>
          </a>`;
        }).join("")}
      </div>`;
  }

  function startShop(lvId) {
    const lv = SHOP_LEVEL_MAP[lvId] || SHOP_LEVELS[0];
    stopTimers();
    SH = {
      lv,
      qs: genShopRound(lv),
      i: 0,
      score: 0,
      paidStack: [],
      triedWrong: false,
      locked: false,
      showNext: false,
      msg: "",
      msgKind: "",
      draft: "",
      log: []
    };
    document.title = `문구점 거스름돈 · ${lv.name} · 1you 수학교실`;
    renderShop(true);
    window.scrollTo(0, 0);
  }

  function shAdvance() {
    if (!SH) return;
    clearTimeout(shTimer); shTimer = null;
    SH.i++;
    if (SH.i >= SHOP_PER) { finishShop(); return; }
    SH.paidStack = [];
    SH.triedWrong = false;
    SH.locked = false;
    SH.showNext = false;
    SH.msg = "";
    SH.msgKind = "";
    SH.draft = "";
    renderShop(true);
  }

  function shShakeStage() {
    const el = app.querySelector("[data-shstage]");
    if (!el) return;
    el.classList.remove("sh-shake");
    void el.offsetWidth;
    el.classList.add("sh-shake");
    el.addEventListener("animationend", () => el.classList.remove("sh-shake"), { once: true });
  }

  function renderShop(focusInput) {
    if (!SH) return;
    const lv = SH.lv;
    const q = SH.qs[SH.i];
    const isPay = q.mode === "pay";
    const stageCls = SH.msgKind === "ok" ? " ok" : "";

    let bodyHtml = "";
    if (isPay) {
      const total = SH.paidStack.reduce((a, b) => a + b, 0);
      const counts = new Map();
      for (const d of SH.paidStack) counts.set(d, (counts.get(d) || 0) + 1);
      const allDenoms = [...lv.bills.slice().reverse(), ...lv.coins.slice().reverse()];
      const summaryItems = allDenoms.filter(d => counts.has(d)).map(d =>
        `<span class="sh-tray-chip">${shMoneyUnitHTML(d, "mini")}<b>× ${counts.get(d)}</b></span>`
      ).join("");
      const defaultMsg = "동전과 지폐를 눌러 물건값만큼 내 보세요.";
      bodyHtml = `
        <section class="sh-stage${stageCls}" data-shstage>
          <span class="sh-mode-badge pay">값 내기</span>
          <div class="sh-item-row">
            <span class="sh-item-ico" aria-hidden="true">${q.item.ico}</span>
            <div class="sh-item-info">
              <strong class="sh-item-name">${q.item.name}</strong>
              <span class="sh-item-price">${shFmt(q.price)}원</span>
            </div>
          </div>
          <div class="sh-tray">
            <div class="sh-tray-head">
              <span>내가 낸 돈</span>
              <strong class="sh-tray-sum">${shFmt(total)}원</strong>
            </div>
            <div class="sh-tray-list">${summaryItems || `<span class="sh-tray-empty">아직 낸 돈이 없어요</span>`}</div>
          </div>
          <p class="sh-msg${SH.msgKind ? ` ${SH.msgKind}` : ""}" aria-live="polite">${SH.msg || defaultMsg}</p>
        </section>

        <section class="sh-pad">
          <div class="sh-coins">
            ${lv.coins.map(d => `<button type="button" class="sh-mbtn coin d${d}" data-shadd="${d}"${SH.locked ? " disabled" : ""} aria-label="${shFmt(d)}원 동전 추가"><b>${shFmt(d)}</b><small>원</small></button>`).join("")}
          </div>
          <div class="sh-bills b${lv.bills.length}">
            ${lv.bills.map(d => `<button type="button" class="sh-mbtn bill d${d}" data-shadd="${d}"${SH.locked ? " disabled" : ""} aria-label="${shFmt(d)}원 지폐 추가"><b>${shFmt(d)}</b><small>원</small></button>`).join("")}
          </div>
          <div class="sh-acts">
            <button type="button" class="btn line sh-act" data-shpop${SH.locked || !SH.paidStack.length ? " disabled" : ""}>하나 빼기</button>
            <button type="button" class="btn line sh-act" data-shclr${SH.locked || !SH.paidStack.length ? " disabled" : ""}>다시</button>
            <button type="button" class="btn fill sh-act sh-paybtn" data-shpay${SH.locked ? " disabled" : ""}>내기</button>
          </div>
        </section>`;
    } else {
      const defaultMsg = "거스름돈을 계산해서 숫자로 입력해 주세요.";
      bodyHtml = `
        <section class="sh-stage${stageCls}" data-shstage>
          <span class="sh-mode-badge change">거스름돈</span>
          <div class="sh-item-row">
            <span class="sh-item-ico" aria-hidden="true">${q.item.ico}</span>
            <div class="sh-item-info">
              <strong class="sh-item-name">${q.item.name}</strong>
              <span class="sh-item-price">${shFmt(q.price)}원</span>
            </div>
          </div>
          <p class="sh-qtext"><b>${shFmt(q.price)}원</b>짜리 ${q.item.name}${q.item.obj} 사고 <b>${shFmt(q.paid)}원</b>을 냈어요.<br>거스름돈은 얼마일까요?</p>
          <div class="sh-paid-vis" aria-label="낸 돈 ${shFmt(q.paid)}원">
            <span class="sh-paid-lbl">낸 돈</span>
            <div class="sh-paid-pcs">${q.pieces.map(d => shMoneyUnitHTML(d, "")).join("")}</div>
          </div>
          <p class="sh-msg${SH.msgKind ? ` ${SH.msgKind}` : ""}" aria-live="polite">${SH.msg || defaultMsg}</p>
        </section>

        <form class="sh-form" data-shform novalidate>
          <div class="sh-inp-row">
            <input type="text" inputmode="numeric" maxlength="7" autocomplete="off" class="sh-inp" data-shinp value="${escHTML(SH.draft)}" placeholder="거스름돈" aria-label="거스름돈 입력"${SH.locked ? " disabled" : ""}>
            <span class="sh-won">원</span>
          </div>
          ${SH.showNext
            ? `<button type="button" class="btn fill sh-submit" data-shnext>${SH.i + 1 < SHOP_PER ? "다음 문제 →" : "결과 보기 →"}</button>`
            : `<button type="submit" class="btn fill sh-submit"${SH.locked ? " disabled" : ""}>확인</button>`
          }
        </form>`;
    }

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/shop">← 단계 고르기</a></nav>
      <div class="sh-wrap">
        <div class="sh-top">
          <span class="sh-lvtag">🏪 ${lv.name}</span>
          <div class="sh-chips">
            <span class="chip">${SH.i + 1} / ${SHOP_PER}</span>
            <span class="chip ok">맞힘 ${SH.score}</span>
          </div>
        </div>
        ${bodyHtml}
      </div>`;

    if (isPay) {
      app.querySelectorAll("[data-shadd]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (!SH || SH.locked) return;
          SH.paidStack.push(+btn.dataset.shadd);
          SH.msg = "";
          SH.msgKind = "";
          renderShop(false);
        });
      });
      const popBtn = app.querySelector("[data-shpop]");
      if (popBtn) popBtn.addEventListener("click", () => {
        if (!SH || SH.locked || !SH.paidStack.length) return;
        SH.paidStack.pop();
        SH.msg = "";
        SH.msgKind = "";
        renderShop(false);
      });
      const clrBtn = app.querySelector("[data-shclr]");
      if (clrBtn) clrBtn.addEventListener("click", () => {
        if (!SH || SH.locked || !SH.paidStack.length) return;
        SH.paidStack = [];
        SH.msg = "";
        SH.msgKind = "";
        renderShop(false);
      });
      const payBtn = app.querySelector("[data-shpay]");
      if (payBtn) payBtn.addEventListener("click", () => {
        if (!SH || SH.locked) return;
        const total = SH.paidStack.reduce((a, b) => a + b, 0);
        if (total < q.price) {
          SH.triedWrong = true;
          beep(false);
          SH.msg = `${shFmt(q.price - total)}원이 모자라요`;
          SH.msgKind = "ng";
          renderShop(false);
          shShakeStage();
          return;
        }
        if (total > q.price) {
          SH.triedWrong = true;
          beep(false);
          SH.msg = `${shFmt(total - q.price)}원을 더 냈어요`;
          SH.msgKind = "ng";
          renderShop(false);
          shShakeStage();
          return;
        }
        SH.locked = true;
        const firstTry = !SH.triedWrong;
        if (firstTry) SH.score++;
        SH.log.push({ mode: "pay", item: q.item, price: q.price, ok: firstTry });
        SH.msg = firstTry ? `정답이에요! ${shFmt(q.price)}원을 딱 맞게 냈어요 👏` : `${shFmt(q.price)}원을 맞췄어요! 다음 문제로 갈게요.`;
        SH.msgKind = "ok";
        beep(true);
        renderShop(false);
        shTimer = setTimeout(shAdvance, 1150);
      });
    } else {
      const form = app.querySelector("[data-shform]");
      const inp = app.querySelector("[data-shinp]");
      if (inp) inp.addEventListener("input", () => { if (SH) SH.draft = inp.value; });
      if (form) form.addEventListener("submit", e => {
        e.preventDefault();
        if (!SH || SH.locked) return;
        const clean = String(inp ? inp.value : "").replace(/[,\s]/g, "");
        if (!clean || !/^\d+$/.test(clean)) {
          beep(false);
          SH.msg = "거스름돈을 숫자로 입력해 주세요.";
          SH.msgKind = "ng";
          renderShop(true);
          shShakeStage();
          return;
        }
        const ans = parseInt(clean, 10);
        SH.locked = true;
        if (ans === q.change) {
          SH.score++;
          SH.log.push({ mode: "change", item: q.item, price: q.price, paid: q.paid, change: q.change, ok: true });
          SH.msg = `정답이에요! ${shFmt(q.paid)}원 − ${shFmt(q.price)}원 = ${shFmt(q.change)}원`;
          SH.msgKind = "ok";
          beep(true);
          renderShop(false);
          shTimer = setTimeout(shAdvance, 1150);
        } else {
          SH.log.push({ mode: "change", item: q.item, price: q.price, paid: q.paid, change: q.change, ok: false });
          SH.msg = `아쉬워요. ${shFmt(q.paid)}원 − ${shFmt(q.price)}원 = ${shFmt(q.change)}원이에요.`;
          SH.msgKind = "ng";
          SH.showNext = true;
          beep(false);
          renderShop(false);
          shShakeStage();
          shTimer = setTimeout(shAdvance, 2600);
        }
      });
      const nextBtn = app.querySelector("[data-shnext]");
      if (nextBtn) nextBtn.addEventListener("click", () => shAdvance());
      if (focusInput && inp && !SH.locked) inp.focus();
    }
  }

  function finishShop() {
    if (!SH) return;
    stopTimers();
    const lv = SH.lv;
    const score = SH.score;
    const log = SH.log;
    if (!S.games.shop || typeof S.games.shop !== "object") S.games.shop = {};
    const prev = shopBest(lv.id);
    const isNewBest = score > prev;
    if (isNewBest) S.games.shop[lv.id] = score;
    save(true);
    SH = null;

    const cheer = score === SHOP_PER
      ? "문구점 계산 박사예요! 모든 문제를 다 맞혔어요!"
      : score >= 7 ? "잘했어요! 물건값과 거스름돈 계산을 척척 해냈어요."
      : "끝까지 계산해서 멋져요! 한 번 더 도전해 볼까요?";

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/shop">← 문구점 거스름돈</a></nav>
      <section class="result sh-res">
        <p class="rname">🏪 문구점 거스름돈 · ${lv.name}</p>
        ${isNewBest ? `<p class="sh-newbest">🎉 새 최고 기록이에요!</p>` : ""}
        <h1>${SHOP_PER}문제 중 ${score}문제 맞혔어요</h1>
        <p>${cheer}</p>
        <ul class="sh-log">
          ${log.map((it, idx) => `
            <li class="${it.ok ? "ok" : "ng"}">
              <span class="sh-log-n">${idx + 1}</span>
              <span class="sh-log-txt">${it.mode === "pay"
                ? `${it.item.ico} ${it.item.name} <b>${shFmt(it.price)}원</b> 내기`
                : `${it.item.ico} ${shFmt(it.paid)} − ${shFmt(it.price)} = <b>${shFmt(it.change)}원</b>`
              }</span>
              <span class="sh-log-st">${it.ok ? "⭕" : "다시"}</span>
            </li>`).join("")}
        </ul>
        <div class="row">
          <button type="button" class="btn fill" data-shagain>다시 하기</button>
          <a class="btn line" href="#/game/shop">다른 단계</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    app.querySelector("[data-shagain]").addEventListener("click", () => startShop(lv.id));
    if (isNewBest || score === SHOP_PER) confetti();
  }

  /* ---------- 계단 오르기 ---------- */
  const STAIRS_GOAL = 10;

  function stClimberPos(step) {
    if (step <= 0) return { x: 30, y: 111 };
    if (step >= STAIRS_GOAL) return { x: 48 + (STAIRS_GOAL - 1) * 29 + 11, y: 116 - STAIRS_GOAL * 8 - 5 };
    return { x: 48 + (step - 1) * 29 + 14.5, y: 116 - step * 8 - 5 };
  }

  function stairsSVG(step) {
    const sw = 29, base = 124;
    let steps = `<rect class="st-floor" x="12" y="116" width="36" height="8" rx="3"/>
      <text class="st-lbl" x="30" y="123" text-anchor="middle">0</text>`;
    for (let k = 1; k <= STAIRS_GOAL; k++) {
      const x = 48 + (k - 1) * sw;
      const topY = 116 - k * 8;
      const h = base - topY;
      const cls = k < step ? "st-step done" : k === step ? "st-step done cur" : "st-step";
      steps += `<rect class="${cls}" data-ststep="${k}" x="${x}" y="${topY}" width="${sw - 1.5}" height="${h}" rx="2.5"/>`;
      steps += `<text class="st-lbl${k <= step ? " on" : ""}" data-stlbl="${k}" x="${x + (sw - 1.5) / 2}" y="${base - 3}" text-anchor="middle">${k}</text>`;
    }
    const topX = 48 + (STAIRS_GOAL - 1) * sw + 22;
    const topY = 116 - STAIRS_GOAL * 8 - 4;
    const pos = stClimberPos(step);
    return `<svg class="st-svg" viewBox="0 0 360 130" role="img" aria-label="10칸 계단 중 지금 ${step}칸">
      ${steps}
      <text class="st-flag" x="${topX}" y="${topY}" text-anchor="middle" font-size="18">🚩</text>
      <g class="st-climber" id="st-climber" style="transform:translate(${pos.x}px,${pos.y}px)">
        <text x="0" y="0" text-anchor="middle" font-size="22">🧗</text>
      </g>
    </svg>`;
  }

  function stairsPickerPage(g) {
    document.title = "계단 오르기 · 1you 수학교실";
    stGrade = g || stGrade || S.grade || 1;
    const on = gradeSkills(stGrade).filter(s => s.on);
    app.innerHTML = `
      <nav class="crumb"><a href="#/games">← 수학 게임</a></nav>
      <section class="hero pick">
        <div>
          <h1>계단 오르기</h1>
          <p>학년과 배울 내용을 골라 10칸 꼭대기까지 올라가 보세요. 적은 문제로 도착할수록 좋아요.</p>
        </div>
        ${ART.scene("stairs")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick st-gpick${n === stGrade ? " on" : ""}" data-stgrade="${n}" role="tab" aria-selected="${n === stGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = on.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => {
              const best = stairsBest(s.id);
              return `<a class="skill tskill st-skill" href="#/game/stairs/${s.id}">
                <span class="sname">${s.name}</span>
                ${best > 0 ? `<span class="tbest">🏆 최소 ${best}문제</span>` : ""}
                <span class="smeta">${best > 0 ? "더 적은 문제로 도전해요" : "처음 도전해요"}</span>
              </a>`;
            }).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-stgrade]").forEach(b => b.addEventListener("click", () => stairsPickerPage(+b.dataset.stgrade)));
  }

  function startStairs(id) {
    stopTimers();
    const sk = SKILLS[id];
    stGrade = sk.grade;
    document.title = `계단 오르기 · ${sk.name} · 1you 수학교실`;
    ST = {
      sk, step: 0, solved: 0, right: 0, wrong: 0,
      p: null, v: {}, f: "a", state: "ask", lastQ: "",
      onSubmit: submitStairs, onAdvance: nextStairsProblem
    };
    drawStairsShell();
    nextStairsProblem();
    window.scrollTo(0, 0);
  }

  function drawStairsShell() {
    const sk = ST.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/game/stairs" data-stback>← 배울 내용 고르기</a></nav>
      <div class="st-wrap">
        <div class="st-hud">
          <div class="st-hud-top">
            <span class="st-title">🪜 ${sk.grade}학년 · ${sk.name}</span>
            <div class="st-chips">
              <span class="tchip score" id="st-step">지금 0칸 / ${STAIRS_GOAL}칸</span>
              <span class="tchip" id="st-solved">푼 문제 0개</span>
            </div>
          </div>
          <div class="st-svg-wrap" id="st-svg-wrap">${stairsSVG(0)}</div>
        </div>
        <div id="st-stage"></div>
      </div>`;
    app.querySelector("[data-stback]").addEventListener("click", e => {
      e.preventDefault();
      stopTimers();
      ST = null;
      if (location.hash !== "#/game/stairs") location.hash = "#/game/stairs";
      else stairsPickerPage(sk.grade);
    });
  }

  function updateStairsHud() {
    if (!ST) return;
    const stepEl = $("#st-step"), solvedEl = $("#st-solved");
    if (stepEl) stepEl.textContent = `지금 ${ST.step}칸 / ${STAIRS_GOAL}칸`;
    if (solvedEl) solvedEl.textContent = `푼 문제 ${ST.solved}개`;
    const svg = app.querySelector(".st-svg");
    if (svg) svg.setAttribute("aria-label", `${STAIRS_GOAL}칸 계단 중 지금 ${ST.step}칸`);
    app.querySelectorAll("[data-ststep]").forEach(el => {
      const k = +el.dataset.ststep;
      el.classList.toggle("done", k <= ST.step);
      el.classList.toggle("cur", k === ST.step);
    });
    app.querySelectorAll("[data-stlbl]").forEach(el => {
      el.classList.toggle("on", +el.dataset.stlbl <= ST.step);
    });
    const climber = $("#st-climber");
    if (climber) {
      const pos = stClimberPos(ST.step);
      climber.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    }
  }

  function nextStairsProblem() {
    if (!ST || ST.state === "done") return;
    clearTimeout(stTimer); stTimer = null;
    let p, tries = 0;
    do { p = G[ST.sk.id](); tries++; } while (p.q === ST.lastQ && tries < 10);
    ST.lastQ = p.q;
    ST.p = p; ST.v = {}; ST.state = "ask";
    ST.f = defaultField(p);
    const stage = $("#st-stage");
    if (!stage) return;
    stage.innerHTML = `
      <section class="qcard st-qcard">
        <p class="qno">${ST.solved + 1}번 문제</p>
        <div class="q">${ST.p.q}</div>
        <div class="ans">${answerArea(ST.p, ST.v, ST.f)}</div>
        <div class="fb" role="status" aria-live="polite"></div>
      </section>
      ${keypad(ST.p)}`;
  }

  function submitStairs(choice) {
    if (!ST || ST.state !== "ask") return;
    const p = ST.p, v = ST.v;
    if (p.type === "choice") v.c = choice;
    else if (!checkReadyOrShake(ST)) return;
    const ok = check(p, v);
    ST.solved++;
    S.days[today()] = (S.days[today()] || 0) + 1;
    save(true);
    beep(ok);
    const fb = app.querySelector(".fb");
    markChoices(p, choice);
    if (ok) {
      ST.right++;
      ST.step = Math.min(STAIRS_GOAL, ST.step + 1);
      ST.state = "right";
      updateStairsHud();
      if (ST.step >= STAIRS_GOAL) {
        if (fb) {
          fb.className = "fb good";
          fb.innerHTML = `<b>꼭대기에 도착했어요! 🎉</b>`;
        }
        stTimer = setTimeout(finishStairs, 750);
      } else {
        if (fb) {
          fb.className = "fb good";
          fb.innerHTML = `<b>한 칸 올라가요!</b>`;
        }
        stTimer = setTimeout(nextStairsProblem, 700);
      }
    } else {
      ST.wrong++;
      const atFloor = ST.step === 0;
      if (!atFloor) ST.step--;
      ST.state = "wrong";
      updateStairsHud();
      if (fb) {
        fb.className = "fb bad";
        const moveMsg = atFloor ? "바닥이라 더 내려가지 않아요." : "한 칸 내려가요.";
        fb.innerHTML = `<b>${moveMsg}<br>정답은 ${answerHTML(p)}</b>${p.why ? `<p class="why">${p.why}</p>` : ""}<button type="button" class="btn fill st-nextbtn" data-key="enter">다음 문제 →</button>`;
        const btn = fb.querySelector("button");
        if (btn) btn.focus();
      }
      const pad = app.querySelector(".pad"); if (pad) pad.classList.add("off");
    }
  }

  function finishStairs() {
    if (!ST || ST.state === "done") return;
    stopTimers();
    ST.state = "done";
    const sk = ST.sk, solved = ST.solved, right = ST.right, wrong = ST.wrong;
    if (!S.games || typeof S.games !== "object") S.games = {};
    if (!S.games.stairs || typeof S.games.stairs !== "object") S.games.stairs = {};
    const prevBest = S.games.stairs[sk.id] || 0;
    const isNewBest = prevBest === 0 || solved < prevBest;
    if (isNewBest) {
      S.games.stairs[sk.id] = solved;
      save(true);
    }
    const best = S.games.stairs[sk.id] || solved;
    ST = null;

    const msg = solved === STAIRS_GOAL
      ? "한 번도 틀리지 않고 10문제 만에 꼭대기에 올랐어요! 최고예요!"
      : isNewBest
        ? "가장 적은 문제 수로 새 기록을 세웠어요! 멋져요!"
        : "끝까지 포기하지 않고 꼭대기에 올랐어요! 다시 도전해 볼까요?";

    app.innerHTML = `
      <nav class="crumb"><a href="#/game/stairs">← 배울 내용 고르기</a></nav>
      <section class="result st-result">
        <p class="rname">🪜 계단 오르기 · ${sk.grade}학년 ${sk.name}</p>
        <div class="bigscore">${solved}문제</div>
        ${isNewBest ? `<div class="newbest">🎉 새 최소 기록!</div>` : ""}
        <h1>최소 기록 ${best}문제</h1>
        <p>꼭대기까지 ${solved}문제를 풀었어요. (맞힘 ${right}개 · 틀림 ${wrong}개)</p>
        <p>${msg}</p>
        <div class="row">
          <button type="button" class="btn fill" data-stagain>다시 하기</button>
          <a class="btn line" href="#/game/stairs">다른 배울 내용</a>
          <a class="btn line" href="#/games">수학 게임 목록</a>
        </div>
      </section>`;
    window.scrollTo(0, 0);
    app.querySelector("[data-stagain]").addEventListener("click", () => startStairs(sk.id));
    if (isNewBest || solved === STAIRS_GOAL) confetti();
  }

  /* ---------- 학습지 만들기 ---------- */
  const CIRC = ["①", "②", "③", "④", "⑤"];
  const WS_COUNTS = { sheet: [10, 20, 30], exam: [10, 20, 25] };
  let wsMode = "sheet", wsGrade = 0, wsCount = 10, wsPicked = new Set(), wsItems = null, wsMeta = null;

  function wsAnswerArea(p) {
    if (p.type === "choice") {
      return `<div class="ws-choices">${p.choices.map((c, j) => `<span>${CIRC[j] || `(${j + 1})`} ${c}</span>`).join("")}</div>`;
    }
    if (p.type === "qr") {
      return `<div class="ws-blank">몫 (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;) &nbsp; 나머지 (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</div>`;
    }
    if (p.type === "frac") {
      return `<div class="ws-blank">답 <span class="ws-fblank"><span></span><i></i><span></span></span>${p.reduced ? "<small>(기약분수)</small>" : ""}</div>`;
    }
    if (p.q.includes("□")) return "";
    return `<div class="ws-blank">답 <span class="ws-line"></span></div>`;
  }

  function buildWorksheet(grade, ids, count, mode) {
    const m = mode === "exam" ? "exam" : "sheet";
    const plan = [];
    for (let i = 0; i < count; i++) plan.push(ids[i % ids.length]);
    if (ids.length > 1) shuffleArr(plan);
    const seen = new Set(), items = [];
    for (const id of plan) {
      let p, tries = 0;
      do { p = G[id](); tries++; } while (seen.has(p.q) && tries < 20);
      seen.add(p.q);
      items.push(p);
    }
    wsItems = items;
    wsMeta = {
      mode: m,
      grade,
      ids: [...ids],
      names: ids.map(id => SKILLS[id].name),
      count,
      pts: m === "exam" ? Math.round(100 / count) : 0
    };
  }

  function worksheetHTML() {
    if (!wsItems || !wsMeta) return "";
    const isExam = wsMeta.mode === "exam";
    const sub = `${wsMeta.grade}학년 · ${wsMeta.names.join(", ")}`;
    const headMeta = isExam
      ? `<div class="ws-meta ws-exam-meta">
           <div class="ws-meta-info">
             <span>날짜: 202___년 ___월 ___일</span>
             <span>이름: _______________</span>
           </div>
           <div class="ws-score-box">점수: <span class="ws-score-line"></span> / 100점</div>
         </div>`
      : `<div class="ws-meta">
           <span>날짜: 202___년 ___월 ___일</span>
           <span>이름: _______________</span>
         </div>`;
    return `
      <section class="ws-paper${isExam ? " ws-exam" : ""}">
        <header class="ws-head">
          <div>
            <h2>${isExam ? "1you 수학교실 단원 평가" : "1you 수학교실 학습지"}</h2>
            <p class="ws-sub">${isExam ? `${sub} · 총 ${wsMeta.count}문제 (100점 만점)` : sub}</p>
          </div>
          ${headMeta}
        </header>
        <div class="ws-grid">
          ${wsItems.map((p, i) => `
            <article class="ws-item">
              <div class="ws-top">
                ${isExam
                  ? `<span class="ws-num-wrap"><span class="ws-num">${i + 1}</span><span class="ws-pts">(${wsMeta.pts}점)</span></span>`
                  : `<span class="ws-num">${i + 1}</span>`}
                <div class="ws-q">${p.q}</div>
              </div>
              ${wsAnswerArea(p)}
            </article>`).join("")}
        </div>
      </section>
      <section class="ws-paper ws-answers${isExam ? " ws-exam" : ""}">
        <header class="ws-head">
          <div>
            <h2>${isExam ? "단원 평가 정답" : "정답"}</h2>
            <p class="ws-sub">${isExam ? `${sub} · 총 ${wsMeta.count}문제 (각 ${wsMeta.pts}점 · 100점 만점)` : sub}</p>
          </div>
        </header>
        <div class="ws-ans-grid">
          ${wsItems.map((p, i) => {
            const ci = p.type === "choice" ? p.choices.indexOf(p.ans) : -1;
            const ans = ci >= 0 ? `${CIRC[ci]} ${answerHTML(p)}` : answerHTML(p);
            return isExam
              ? `<div class="ws-ans-item"><b>${i + 1}.</b><small class="ws-ans-pts">(${wsMeta.pts}점)</small><span>${ans}</span></div>`
              : `<div class="ws-ans-item"><b>${i + 1}.</b><span>${ans}</span></div>`;
          }).join("")}
        </div>
      </section>`;
  }

  function sheetPage(g, keepEmpty) {
    document.title = "학습지 만들기 · 1you 수학교실";
    const nextGrade = g || wsGrade || S.grade || 1;
    const gradeChanged = nextGrade !== wsGrade;
    wsGrade = nextGrade;
    const isExam = wsMode === "exam";
    const cntList = WS_COUNTS[wsMode];
    if (!cntList.includes(wsCount)) wsCount = 20;
    const on = gradeSkills(wsGrade).filter(s => s.on);
    const valid = new Set(on.map(s => s.id));
    if (gradeChanged) {
      wsPicked = new Set(on.length ? [on[0].id] : []);
    } else {
      wsPicked = new Set([...wsPicked].filter(id => valid.has(id)));
      if (!keepEmpty && !wsPicked.size && on.length) wsPicked.add(on[0].id);
    }
    app.innerHTML = `
      <section class="ws-ctrl no-print">
        <h1>학습지 만들기</h1>
        <p class="ws-desc">학년과 배울 내용을 고르면 A4에 바로 인쇄할 수 있는 수학 학습지를 만들어 드려요.</p>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">0. 모양 고르기</p></div>
          <div class="gpicks" role="tablist" aria-label="모양 고르기">
            <button type="button" class="gpick${!isExam ? " on" : ""}" data-wmode="sheet" role="tab" aria-selected="${!isExam}">학습지</button>
            <button type="button" class="gpick${isExam ? " on" : ""}" data-wmode="exam" role="tab" aria-selected="${isExam}">단원 평가</button>
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">1. 학년 고르기</p></div>
          <div class="gpicks" role="tablist" aria-label="학년 고르기">
            ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === wsGrade ? " on" : ""}" data-wgrade="${n}" role="tab" aria-selected="${n === wsGrade}">${n}학년</button>`).join("")}
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head">
            <p class="ws-label">2. 배울 내용 고르기 (여러 개 고를 수 있어요)</p>
            <button type="button" class="ws-mini" id="ws-all">모두 선택</button>
            <button type="button" class="ws-mini" id="ws-none">선택 해제</button>
          </div>
          <div class="ws-checks">
            ${on.map(s => {
              const ck = wsPicked.has(s.id);
              return `<label class="ws-chk${ck ? " on" : ""}"><input type="checkbox" data-wskill="${s.id}"${ck ? " checked" : ""}><span>${s.name}</span></label>`;
            }).join("")}
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">${isExam ? "3. 문제 수 (총 100점)" : "3. 문제 수"}</p></div>
          <div class="gpicks">
            ${cntList.map(n => `<button type="button" class="gpick${n === wsCount ? " on" : ""}" data-wcnt="${n}">${isExam ? `${n}문제 (${100 / n}점)` : `${n}문제`}</button>`).join("")}
          </div>
        </div>
        <div class="ws-acts">
          <button type="button" class="btn fill" id="ws-make">${isExam ? "단원 평가 만들기" : "학습지 만들기"}</button>
          ${wsItems ? `<button type="button" class="btn line" id="ws-regen">다른 문제로 바꾸기</button><button type="button" class="btn fill" id="ws-print">인쇄하기</button>` : ""}
        </div>
        <p class="ws-msg" id="ws-msg" role="alert"></p>
      </section>
      <div id="ws-out">${worksheetHTML()}</div>`;

    app.querySelectorAll("[data-wmode]").forEach(b => b.addEventListener("click", () => {
      const next = b.dataset.wmode === "exam" ? "exam" : "sheet";
      if (next === wsMode) return;
      wsMode = next;
      if (!WS_COUNTS[wsMode].includes(wsCount)) wsCount = 20;
      sheetPage(wsGrade, true);
    }));
    app.querySelectorAll("[data-wgrade]").forEach(b => b.addEventListener("click", () => sheetPage(+b.dataset.wgrade)));
    app.querySelectorAll("[data-wcnt]").forEach(b => b.addEventListener("click", () => { wsCount = +b.dataset.wcnt; sheetPage(wsGrade, true); }));
    app.querySelectorAll("[data-wskill]").forEach(cb => cb.addEventListener("change", () => {
      if (cb.checked) wsPicked.add(cb.dataset.wskill);
      else wsPicked.delete(cb.dataset.wskill);
      cb.closest(".ws-chk").classList.toggle("on", cb.checked);
      const msg = $("#ws-msg"); if (msg) msg.textContent = "";
    }));
    $("#ws-all").addEventListener("click", () => { wsPicked = new Set(on.map(s => s.id)); sheetPage(wsGrade, true); });
    $("#ws-none").addEventListener("click", () => { wsPicked = new Set(); sheetPage(wsGrade, true); });
    $("#ws-make").addEventListener("click", () => {
      const ids = on.filter(s => wsPicked.has(s.id)).map(s => s.id);
      if (!ids.length) { $("#ws-msg").textContent = "배울 내용을 하나 이상 골라 주세요."; return; }
      buildWorksheet(wsGrade, ids, wsCount, wsMode);
      sheetPage(wsGrade, true);
    });
    const regen = $("#ws-regen");
    if (regen) regen.addEventListener("click", () => {
      const ids = on.filter(s => wsPicked.has(s.id)).map(s => s.id);
      const useIds = ids.length ? ids : (wsMeta ? wsMeta.ids : []);
      if (!useIds.length) { $("#ws-msg").textContent = "배울 내용을 하나 이상 골라 주세요."; return; }
      buildWorksheet(ids.length ? wsGrade : wsMeta.grade, useIds, wsCount, wsMode);
      $("#ws-out").innerHTML = worksheetHTML();
    });
    const prt = $("#ws-print");
    if (prt) prt.addEventListener("click", () => window.print());
  }

  /* ---------- 개념 노트 ---------- */
  let noteGrade = 0;

  function noteCardHTML(id, inDialog) {
    const sk = SKILLS[id], n = NOTES[id];
    const area = AREAS.find(a => a.id === sk.area);
    const titleTag = inDialog
      ? `<div class="note-dlg-top"><div class="note-head"><span class="note-grade">${sk.grade}학년 · ${area ? area.name : ""}</span><h2 id="noteDlgTitle">${sk.name}</h2></div><button type="button" class="btn line sm" data-nclose>닫기</button></div>`
      : `<div class="note-head"><span class="note-grade">${sk.grade}학년 · ${area ? area.name : ""}</span><h1>${sk.name}</h1></div>`;
    return `
      <article class="note-card">
        ${titleTag}
        <section class="note-sec">
          <h3>핵심 개념</h3>
          <ul class="note-pts">${n.points.map(pt => `<li>${pt}</li>`).join("")}</ul>
        </section>
        <section class="note-sec">
          <h3>예제와 풀이</h3>
          <div class="note-ex">
            <div class="note-eq">${n.example.q}</div>
            <div><button type="button" class="btn line sm" data-ntoggle aria-expanded="false">풀이 보기</button></div>
            <div class="note-steps" hidden>
              <ol>${n.example.steps.map(st => `<li>${st}</li>`).join("")}</ol>
              <p class="note-ans">정답: ${n.example.ans}</p>
            </div>
          </div>
        </section>
        <div class="note-tip"><b>틀리기 쉬운 점</b>${n.tip}</div>
        ${inDialog
          ? `<div class="note-acts"><button type="button" class="btn fill" data-nclose>닫고 이어서 풀기</button></div>`
          : `<div class="note-acts">
              ${sk.on ? `<a class="btn fill" href="#/p/${sk.id}">이 내용 연습하기</a>` : ""}
              <a class="btn line" href="#/notes">개념 노트 목록</a>
            </div>`}
      </article>`;
  }

  function bindNoteToggle(root) {
    const btn = root.querySelector("[data-ntoggle]");
    const box = root.querySelector(".note-steps");
    if (btn && box) {
      btn.addEventListener("click", () => {
        const show = box.hidden;
        box.hidden = !show;
        btn.setAttribute("aria-expanded", String(show));
        btn.textContent = show ? "풀이 숨기기" : "풀이 보기";
      });
    }
  }

  function notesPage(g) {
    document.title = "개념 노트 · 1you 수학교실";
    noteGrade = g || noteGrade || S.grade || 1;
    const listAll = gradeSkills(noteGrade).filter(s => !!NOTES[s.id]);
    app.innerHTML = `
      <section class="hero pick">
        <div>
          <h1>개념 노트</h1>
          <p>학년과 배울 내용을 고르면 핵심 개념과 예제를 한눈에 복습할 수 있어요.</p>
        </div>
        ${ART.scene("note")}
      </section>
      <div class="gpicks" role="tablist" aria-label="학년 고르기">
        ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === noteGrade ? " on" : ""}" data-ngrade="${n}" role="tab" aria-selected="${n === noteGrade}">${n}학년</button>`).join("")}
      </div>
      ${AREAS.map(a => {
        const list = listAll.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => `<a class="skill" href="#/note/${s.id}"><span class="sname">${s.name}</span><span class="smeta">핵심 개념 · 예제 보기</span></a>`).join("")}
          </div>
        </section>`;
      }).join("")}`;
    app.querySelectorAll("[data-ngrade]").forEach(b => b.addEventListener("click", () => notesPage(+b.dataset.ngrade)));
  }

  function noteDetailPage(id) {
    const sk = SKILLS[id];
    noteGrade = sk.grade;
    document.title = `${sk.name} 개념 노트 · 1you 수학교실`;
    app.innerHTML = `
      <nav class="crumb"><a href="#/notes">← 개념 노트</a></nav>
      ${noteCardHTML(id, false)}`;
    bindNoteToggle(app);
  }

  function openNoteDialog(id) {
    const dlg = $("#noteDlg");
    if (!dlg || !NOTES[id]) return;
    dlg.innerHTML = noteCardHTML(id, true);
    bindNoteToggle(dlg);
    dlg.querySelectorAll("[data-nclose]").forEach(b => b.addEventListener("click", () => dlg.close()));
    dlg.showModal();
  }
  const noteDlgEl = $("#noteDlg");
  if (noteDlgEl) {
    noteDlgEl.addEventListener("click", e => { if (e.target === noteDlgEl) noteDlgEl.close(); });
  }

  /* ---------- 매일 연산 ---------- */
  let dlGrade = 0, dlSem = 1, dlPicked = new Set(), dlMode = "h", dlCount = 20;
  const dailyScore = code => (S.games.daily && typeof S.games.daily[code] === "number" ? S.games.daily[code] : null);
  const escHTML = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  function todayKorean() {
    const d = new Date();
    const w = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${w})`;
  }
  function randomSeed(avoid) {
    let s;
    do { s = 1000 + Math.floor(Math.random() * 9000); } while (s === avoid);
    return s;
  }
  function drillMetaText(types) {
    const list = types.map(id => DRILL.TYPES[id]).filter(Boolean);
    const gs = [...new Set(list.map(t => `${t.grade}학년 ${t.sem}학기`))].join(" · ");
    const units = [...new Set(list.map(t => t.unit))].join(", ");
    const names = list.map(t => t.name).join(", ");
    return `${gs} · ${units} · ${names}`;
  }
  function dailyNotFound(code) {
    document.title = "문제지 번호 확인 · 매일 연산 · 1you 수학교실";
    app.innerHTML = `
      <nav class="crumb"><a href="#/daily">← 매일 연산</a></nav>
      <section class="result">
        <h1>문제지 번호를 찾을 수 없어요</h1>
        <p>입력하신 번호(<b>${escHTML(code)}</b>)가 올바르지 않아요.<br>문제지 위에 적힌 번호(예: d31a-20-4821)를 다시 확인해 주세요.</p>
        <div class="row">
          <a class="btn fill" href="#/daily">매일 연산으로 돌아가기</a>
        </div>
      </section>`;
  }

  function dailyPage(opts) {
    document.title = "매일 연산 · 1you 수학교실";
    const o = opts || {};
    const nextGrade = o.grade || dlGrade || S.grade || 1;
    const nextSem = o.sem || dlSem || 1;
    const changed = nextGrade !== dlGrade || nextSem !== dlSem;
    dlGrade = nextGrade;
    dlSem = nextSem;

    const semUnits = DRILL.UNITS.filter(u => u.grade === dlGrade && u.sem === dlSem);
    const semIds = semUnits.flatMap(u => u.ids);
    const valid = new Set(semIds);
    if (changed) {
      dlPicked = new Set(semIds.length ? [semIds[0]] : []);
    } else {
      dlPicked = new Set([...dlPicked].filter(id => valid.has(id)));
      if (!o.keepEmpty && !dlPicked.size && semIds.length) dlPicked.add(semIds[0]);
    }
    const pickedIds = semIds.filter(id => dlPicked.has(id));
    const canVert = pickedIds.length > 0 && pickedIds.every(id => DRILL.TYPES[id].vertical);
    if (!canVert && dlMode === "v") dlMode = "h";

    app.innerHTML = `
      <div class="dl-sec-head">
        <h1 class="sec">오늘의 연산</h1>
        <span class="dl-date">${todayKorean()}</span>
      </div>
      <div class="dl-today">
        ${[1, 2, 3, 4, 5, 6].map(g => {
          const code = DRILL.todayCode(g);
          const t = DRILL.TYPES[code.split("-")[0]];
          const sc = dailyScore(code);
          return `<a class="dl-tcard g${g}" href="#/daily/s/${code}">
            <div class="dl-tcard-top">
              <span class="dl-tgrade">${g}학년</span>
              ${sc !== null ? `<span class="dl-tdone">✔ ${sc}/20</span>` : ""}
            </div>
            <div class="dl-tname">${t.name}</div>
            <div class="dl-tmeta">${t.sem}학기 · ${t.unit} · 20문제</div>
          </a>`;
        }).join("")}
      </div>

      <section class="ws-ctrl">
        <h1>골라서 만들기</h1>
        <p class="ws-desc">학년과 학기, 연습할 연산 유형을 골라 나만의 연산 문제지를 만들 수 있어요.</p>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">1. 학년 고르기</p></div>
          <div class="gpicks" role="tablist" aria-label="학년 고르기">
            ${[1, 2, 3, 4, 5, 6].map(n => `<button type="button" class="gpick${n === dlGrade ? " on" : ""}" data-dlgrade="${n}" role="tab" aria-selected="${n === dlGrade}">${n}학년</button>`).join("")}
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">2. 학기 고르기</p></div>
          <div class="gpicks" role="tablist" aria-label="학기 고르기">
            ${[1, 2].map(s => `<button type="button" class="gpick${s === dlSem ? " on" : ""}" data-dlsem="${s}" role="tab" aria-selected="${s === dlSem}">${s}학기</button>`).join("")}
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head">
            <p class="ws-label">3. 유형 고르기 (여러 개 고르면 섞어서 나와요)</p>
            <button type="button" class="ws-mini" id="dl-all">모두 선택</button>
            <button type="button" class="ws-mini" id="dl-none">선택 해제</button>
          </div>
          <div class="dl-units">
            ${semUnits.map(u => `
              <div class="dl-unit-box">
                <p class="dl-unit-name">${u.unit}</p>
                <div class="ws-checks">
                  ${u.ids.map(id => {
                    const t = DRILL.TYPES[id], ck = dlPicked.has(id);
                    return `<label class="ws-chk${ck ? " on" : ""}"><input type="checkbox" data-dltype="${id}"${ck ? " checked" : ""}><span>${t.name}</span></label>`;
                  }).join("")}
                </div>
              </div>`).join("")}
          </div>
        </div>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">4. 문제 모양</p></div>
          <div class="gpicks">
            <button type="button" class="gpick${dlMode === "h" ? " on" : ""}" data-dlmode="h">가로형 (2단)</button>
            <button type="button" class="gpick${dlMode === "v" ? " on" : ""}" data-dlmode="v" id="dl-vbtn"${canVert ? "" : " disabled"}>세로형 (4단)</button>
          </div>
          <p class="dl-hint" id="dl-vhint">${canVert ? "가로형과 세로형 중 편한 모양을 골라 보세요." : "고른 유형이 모두 세로셈을 지원할 때만 세로형을 고를 수 있어요."}</p>
        </div>
        <div class="ws-step">
          <div class="ws-step-head"><p class="ws-label">5. 문제 수</p></div>
          <div class="gpicks">
            ${[10, 20, 30].map(n => `<button type="button" class="gpick${n === dlCount ? " on" : ""}" data-dlcnt="${n}">${n}문제</button>`).join("")}
          </div>
        </div>
        <div class="ws-acts">
          <button type="button" class="btn fill" id="dl-make">문제지 만들기</button>
        </div>
        <p class="ws-msg" id="dl-msg" role="alert"></p>
      </section>

      <section class="dl-lookup">
        <h2>문제지 번호로 정답 보기</h2>
        <p>인쇄한 문제지 위에 적힌 문제지 번호를 입력하면 정답만 바로 확인할 수 있어요.</p>
        <form class="dl-lookup-row" id="dl-lookup-form" novalidate>
          <input type="text" class="dl-code-in" id="dl-code-in" placeholder="예: d31a-20-4821" autocomplete="off" spellcheck="false" aria-label="문제지 번호">
          <button type="submit" class="btn fill">정답 보기</button>
        </form>
        <p class="ws-msg" id="dl-lookup-msg" role="alert"></p>
      </section>`;

    function syncVertUI() {
      const ids = semIds.filter(id => dlPicked.has(id));
      const okVert = ids.length > 0 && ids.every(id => DRILL.TYPES[id].vertical);
      const vb = $("#dl-vbtn"), hb = app.querySelector('[data-dlmode="h"]'), hint = $("#dl-vhint");
      if (!okVert && dlMode === "v") dlMode = "h";
      if (vb) { vb.disabled = !okVert; vb.classList.toggle("on", dlMode === "v"); }
      if (hb) hb.classList.toggle("on", dlMode === "h");
      if (hint) hint.textContent = okVert ? "가로형과 세로형 중 편한 모양을 골라 보세요." : "고른 유형이 모두 세로셈을 지원할 때만 세로형을 고를 수 있어요.";
    }

    app.querySelectorAll("[data-dlgrade]").forEach(b => b.addEventListener("click", () => dailyPage({ grade: +b.dataset.dlgrade })));
    app.querySelectorAll("[data-dlsem]").forEach(b => b.addEventListener("click", () => dailyPage({ sem: +b.dataset.dlsem })));
    app.querySelectorAll("[data-dltype]").forEach(cb => cb.addEventListener("change", () => {
      if (cb.checked) dlPicked.add(cb.dataset.dltype);
      else dlPicked.delete(cb.dataset.dltype);
      cb.closest(".ws-chk").classList.toggle("on", cb.checked);
      const msg = $("#dl-msg"); if (msg) msg.textContent = "";
      syncVertUI();
    }));
    $("#dl-all").addEventListener("click", () => { dlPicked = new Set(semIds); dailyPage({ keepEmpty: true }); });
    $("#dl-none").addEventListener("click", () => { dlPicked = new Set(); dailyPage({ keepEmpty: true }); });
    app.querySelectorAll("[data-dlmode]").forEach(b => b.addEventListener("click", () => {
      if (b.disabled) return;
      dlMode = b.dataset.dlmode;
      syncVertUI();
    }));
    app.querySelectorAll("[data-dlcnt]").forEach(b => b.addEventListener("click", () => {
      dlCount = +b.dataset.dlcnt;
      app.querySelectorAll("[data-dlcnt]").forEach(x => x.classList.toggle("on", +x.dataset.dlcnt === dlCount));
    }));
    $("#dl-make").addEventListener("click", () => {
      const ids = semIds.filter(id => dlPicked.has(id));
      if (!ids.length) { $("#dl-msg").textContent = "연산 유형을 하나 이상 골라 주세요."; return; }
      const okVert = ids.every(id => DRILL.TYPES[id].vertical);
      const code = `${ids.join(".")}-${dlCount}-${randomSeed()}`;
      location.hash = `#/daily/s/${code}${dlMode === "v" && okVert ? "/v" : ""}`;
    });
    $("#dl-lookup-form").addEventListener("submit", e => {
      e.preventDefault();
      const raw = ($("#dl-code-in").value || "").trim().replace(/\/v$/i, "");
      if (!raw || !DRILL.make(raw)) {
        $("#dl-lookup-msg").textContent = "올바른 문제지 번호가 아니에요. 문제지 위에 적힌 번호(예: d31a-20-4821)를 확인해 주세요.";
        return;
      }
      location.hash = `#/daily/a/${raw}`;
    });
  }

  function dlHorizHTML(p, i) {
    let inp;
    if (p.type === "dec") {
      inp = `<input type="text" inputmode="decimal" class="dl-in dl-dec" data-i="${i}" data-k="a" autocomplete="off" aria-label="${i + 1}번 답">`;
    } else if (p.type === "qr") {
      inp = `<span class="dl-qr">몫 <input type="text" inputmode="numeric" class="dl-in dl-sm" data-i="${i}" data-k="q" autocomplete="off" aria-label="${i + 1}번 몫"> 나머지 <input type="text" inputmode="numeric" class="dl-in dl-sm" data-i="${i}" data-k="r" autocomplete="off" aria-label="${i + 1}번 나머지"></span>`;
    } else if (p.type === "frac") {
      const wIn = p.reduced ? "" : `<input type="text" inputmode="numeric" class="dl-in dl-w" data-i="${i}" data-k="w" autocomplete="off" aria-label="${i + 1}번 자연수">`;
      inp = `<span class="dl-fracin">${wIn}<span class="dl-fstack"><input type="text" inputmode="numeric" class="dl-in" data-i="${i}" data-k="n" autocomplete="off" aria-label="${i + 1}번 분자"><hr><input type="text" inputmode="numeric" class="dl-in" data-i="${i}" data-k="d" autocomplete="off" aria-label="${i + 1}번 분모"></span>${p.reduced ? `<span class="dl-ftag">(기약분수)</span>` : ""}</span>`;
    } else {
      inp = `<input type="text" inputmode="numeric" class="dl-in dl-num" data-i="${i}" data-k="a" autocomplete="off" aria-label="${i + 1}번 답">`;
    }
    const boxRe = /<span class="box">□<\/span>/;
    let qHTML;
    if (p.type === "qr" && /=\s*<span class="box">□<\/span>/.test(p.q)) {
      qHTML = p.q.replace(/=\s*<span class="box">□<\/span>/, inp);
    } else if (boxRe.test(p.q)) {
      qHTML = p.q.replace(boxRe, inp);
    } else {
      qHTML = `${p.q} ${inp}`;
    }
    return `
      <article class="dl-item" data-item="${i}">
        <div class="dl-top">
          <span class="dl-num">${i + 1}</span>
          <div class="dl-q">${qHTML}</div>
          <span class="dl-mark" data-mark="${i}" aria-live="polite"></span>
        </div>
        <div class="dl-fix" data-fix="${i}" hidden></div>
      </article>`;
  }

  function dlVertHTML(p, i) {
    const { a, b, op } = p.v;
    const opSym = op === "-" ? "−" : op === "x" ? "×" : "+";
    const dg = s => String(s).split("").map(c => `<span class="dl-dg">${c}</span>`).join("");
    const len = String(p.ans).length;
    const cells = Array.from({ length: len }, (_, d) =>
      `<input type="text" inputmode="numeric" maxlength="1" class="dl-in dl-cell" data-i="${i}" data-d="${d}" autocomplete="off" aria-label="${i + 1}번 답 ${d + 1}번째 자리">`
    ).join("");
    return `
      <article class="dl-item" data-item="${i}">
        <div class="dl-vhead">
          <span class="dl-num">${i + 1}</span>
          <span class="dl-mark" data-mark="${i}" aria-live="polite"></span>
        </div>
        <div class="dl-vert">
          <div class="dl-vrow">${dg(a)}</div>
          <div class="dl-vrow"><span class="dl-vop">${opSym}</span>${dg(b)}</div>
          <hr class="dl-vline">
          <div class="dl-vcells">${cells}</div>
        </div>
        <div class="dl-fix" data-fix="${i}" hidden></div>
      </article>`;
  }

  function dailySheetPage(code, wantVert) {
    const sheet = DRILL.make(code);
    if (!sheet) return dailyNotFound(code);
    const allVert = sheet.items.every(p => !!p.v);
    const isVert = Boolean(wantVert && allVert);
    const sub = drillMetaText(sheet.types);
    const total = sheet.items.length;
    document.title = `매일 연산 · ${sub} · 1you 수학교실`;

    app.innerHTML = `
      <div class="dl-bar no-print">
        <nav class="crumb"><a href="#/daily">← 매일 연산</a></nav>
        <div class="dl-bar-acts">
          <button type="button" class="btn fill sm" id="dl-grade-top">정답 확인</button>
          <button type="button" class="btn line sm" id="dl-toggle-ans" aria-expanded="false">전체 답 보기</button>
          <button type="button" class="btn line sm" id="dl-regen">다른 문제로 바꾸기</button>
          <button type="button" class="btn line sm" id="dl-print">인쇄하기</button>
        </div>
      </div>

      <div id="dl-banner" class="dl-banner no-print" hidden role="status" aria-live="polite"></div>

      <section class="dl-paper">
        <header class="dl-head">
          <div>
            <h1>1you 수학교실 매일 연산</h1>
            <p class="dl-sub">${sub}</p>
            <div class="dl-code-tag"><span>문제지 번호</span><code>${escHTML(code)}</code></div>
          </div>
          <div class="dl-meta">
            <span>날짜: 202___년 ___월 ___일</span>
            <span>이름: _______________</span>
            <span>맞힌 개수: <span class="dl-score-val" id="dl-score-val">(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/ ${total})</span><span class="dl-score-blank">(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/ ${total})</span></span>
          </div>
        </header>

        <div class="dl-grid ${isVert ? "v" : "h"}">
          ${sheet.items.map((p, i) => (isVert ? dlVertHTML(p, i) : dlHorizHTML(p, i))).join("")}
        </div>

        <div class="dl-foot-acts no-print">
          <button type="button" class="btn fill" id="dl-grade-bot">정답 확인</button>
        </div>
        <p class="dl-print-foot">정답 확인: s.1you.kr/수학 → 매일 연산 → 문제지 번호 입력</p>
      </section>

      <section class="dl-paper dl-answers" id="dl-answers" hidden>
        <header class="dl-head">
          <div>
            <h2>정답</h2>
            <p class="dl-sub">${sub}</p>
            <div class="dl-code-tag"><span>문제지 번호</span><code>${escHTML(code)}</code></div>
          </div>
        </header>
        <div class="ws-ans-grid">
          ${sheet.items.map((p, i) => `<div class="ws-ans-item"><b>${i + 1}.</b><span>${answerHTML(p)}</span></div>`).join("")}
        </div>
      </section>`;

    const allInputs = [...app.querySelectorAll(".dl-in")];
    allInputs.forEach((el, idx) => {
      const isCell = el.classList.contains("dl-cell");
      const isDec = el.classList.contains("dl-dec");
      el.addEventListener("input", () => {
        if (isCell) {
          const d = el.value.replace(/\D/g, "");
          el.value = d.slice(-1);
          if (el.value && allInputs[idx + 1]) allInputs[idx + 1].focus();
        } else if (isDec) {
          let v = el.value.replace(/[^\d.]/g, "");
          const parts = v.split(".");
          if (parts.length > 2) v = parts[0] + "." + parts.slice(1).join("");
          el.value = v;
        } else {
          el.value = el.value.replace(/\D/g, "");
        }
      });
      el.addEventListener("keydown", e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (isCell) {
          if (/^\d$/.test(e.key)) {
            e.preventDefault();
            el.value = e.key;
            if (allInputs[idx + 1]) allInputs[idx + 1].focus();
          } else if (e.key === "Backspace") {
            if (!el.value && idx > 0) {
              e.preventDefault();
              allInputs[idx - 1].focus();
              allInputs[idx - 1].value = "";
            }
          } else if (e.key === "ArrowRight" && idx + 1 < allInputs.length) {
            e.preventDefault(); allInputs[idx + 1].focus();
          } else if (e.key === "ArrowLeft" && idx > 0) {
            e.preventDefault(); allInputs[idx - 1].focus();
          } else if (e.key === "Enter") {
            e.preventDefault();
            const curItem = +el.dataset.i;
            const next = allInputs.find(x => +x.dataset.i > curItem);
            if (next) next.focus(); else gradeAll();
          }
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (allInputs[idx + 1]) allInputs[idx + 1].focus();
          else gradeAll();
        }
      });
    });

    function gradeAll() {
      let score = 0;
      sheet.items.forEach((p, i) => {
        const card = app.querySelector(`.dl-item[data-item="${i}"]`);
        const mark = app.querySelector(`[data-mark="${i}"]`);
        const fix = app.querySelector(`[data-fix="${i}"]`);
        let filled = false, v = {};
        if (isVert) {
          const cells = [...card.querySelectorAll(".dl-cell")];
          filled = cells.length > 0 && cells.every(c => c.value !== "");
          v = { a: cells.map(c => c.value).join("") };
        } else {
          const val = k => { const inp = card.querySelector(`[data-k="${k}"]`); return inp ? inp.value.trim() : ""; };
          if (p.type === "num") {
            const a = val("a"); filled = a !== ""; v = { a };
          } else if (p.type === "dec") {
            const a = val("a"); filled = a !== "" && a !== "." && !a.endsWith(".") && Number.isFinite(parseFloat(a)); v = { a };
          } else if (p.type === "qr") {
            const q = val("q"), r = val("r"); filled = q !== "" && r !== ""; v = { q, r };
          } else if (p.type === "frac") {
            const w = val("w"), n = val("n"), d = val("d");
            filled = p.reduced ? (n !== "" && d !== "") : ((n !== "" && d !== "") || (w !== "" && n === "" && d === ""));
            v = { w, n, d };
          }
        }
        const ok = filled && check(p, v);
        if (ok) score++;
        card.classList.toggle("ok", ok);
        card.classList.toggle("ng", !ok);
        mark.textContent = ok ? "○" : "✕";
        mark.className = `dl-mark ${ok ? "ok" : "ng"}`;
        if (ok) {
          fix.hidden = true;
          fix.innerHTML = "";
        } else {
          fix.hidden = false;
          fix.innerHTML = `<span>정답:</span><span>${answerHTML(p)}</span>`;
        }
      });

      const sv = $("#dl-score-val");
      if (sv) sv.textContent = `${score} / ${total}`;
      const ban = $("#dl-banner");
      if (ban) {
        ban.hidden = false;
        ban.classList.toggle("perfect", score === total);
        ban.innerHTML = score === total
          ? `<b>🎉 ${total}문제 모두 맞혔어요! 완벽해요!</b><span>오늘도 실력이 쑥쑥 자랐어요.</span>`
          : `<b>${total}문제 중 ${score}문제를 맞혔어요!</b><span>틀린 문제의 정답을 확인하고 다시 도전해 보세요.</span>`;
      }

      if (!S.games.daily || typeof S.games.daily !== "object") S.games.daily = {};
      const first = !(code in S.games.daily);
      S.games.daily[code] = Math.max(S.games.daily[code] || 0, score);
      if (first && score > 0) S.days[today()] = (S.days[today()] || 0) + score;
      save(true);

      beep(score === total || score > 0);
      if (score === total) confetti();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    $("#dl-grade-top").addEventListener("click", gradeAll);
    $("#dl-grade-bot").addEventListener("click", gradeAll);
    $("#dl-toggle-ans").addEventListener("click", () => {
      const box = $("#dl-answers"), btn = $("#dl-toggle-ans");
      const show = box.hidden;
      box.hidden = !show;
      btn.setAttribute("aria-expanded", String(show));
      btn.textContent = show ? "전체 답 숨기기" : "전체 답 보기";
      if (show) box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#dl-regen").addEventListener("click", () => {
      const nextCode = `${sheet.types.join(".")}-${sheet.count}-${randomSeed(sheet.seed)}`;
      location.hash = `#/daily/s/${nextCode}${isVert ? "/v" : ""}`;
    });
    $("#dl-print").addEventListener("click", () => window.print());
  }

  function dailyAnswerPage(code) {
    const sheet = DRILL.make(code);
    if (!sheet) return dailyNotFound(code);
    const sub = drillMetaText(sheet.types);
    document.title = `정답 · ${code} · 매일 연산 · 1you 수학교실`;
    app.innerHTML = `
      <div class="dl-bar no-print">
        <nav class="crumb"><a href="#/daily">← 매일 연산</a></nav>
        <div class="dl-bar-acts">
          <a class="btn line sm" href="#/daily/s/${escHTML(code)}">이 문제지 풀기</a>
          <button type="button" class="btn fill sm" id="dl-ans-print">인쇄하기</button>
        </div>
      </div>
      <section class="dl-paper">
        <header class="dl-head">
          <div>
            <h1>1you 수학교실 매일 연산 · 정답</h1>
            <p class="dl-sub">${sub}</p>
            <div class="dl-code-tag"><span>문제지 번호</span><code>${escHTML(code)}</code></div>
          </div>
        </header>
        <div class="ws-ans-grid">
          ${sheet.items.map((p, i) => `<div class="ws-ans-item"><b>${i + 1}.</b><span>${answerHTML(p)}</span></div>`).join("")}
        </div>
      </section>`;
    $("#dl-ans-print").addEventListener("click", () => window.print());
  }

  function confetti() {
    const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    const colors = ["#4285F4", "#34A853", "#EA4335", "#FBBC04"];
    for (let i = 0; i < 60; i++) {
      const s = document.createElement("i");
      s.style.left = Math.random() * 100 + "vw"; s.style.background = colors[i % 4];
      s.style.animationDelay = Math.random() * 0.6 + "s"; s.style.animationDuration = 1.6 + Math.random() * 1.2 + "s";
      box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
  }

  /* ---------- 누르기·키보드 ---------- */
  app.addEventListener("click", e => {
    const sess = activeInput();
    if (!sess) return;
    const f = e.target.closest(".field"); if (f && sess.state === "ask") { sess.f = f.dataset.k; return refreshFields(sess); }
    const k = e.target.closest("[data-key]"); if (k) return pressKey(sess, k.dataset.key);
    const c = e.target.closest(".choice"); if (c && sess.state === "ask") return sess.onSubmit(c.dataset.c);
  });
  document.addEventListener("keydown", e => {
    const sess = activeInput();
    if (!sess || !sess.p || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector("dialog[open]") || (e.target.closest && e.target.closest("dialog"))) return;
    let k = e.key;
    if (sess.p.type === "choice") {
      if (sess.state === "ask" && /^[1-4]$/.test(k)) { const c = sess.p.choices[+k - 1]; if (c) sess.onSubmit(c); }
      else if (k === "Enter") { e.preventDefault(); pressKey(sess, "enter"); }
      return;
    }
    if (/^\d$/.test(k) || k === ".") pressKey(sess, k);
    else if (k === "Backspace") pressKey(sess, "⌫");
    else if (k === "Enter") { e.preventDefault(); pressKey(sess, "enter"); }
    else if (k === "Tab" || k === "ArrowRight" || k === "ArrowDown" || k === "/") { if (sess.state === "ask") { e.preventDefault(); pressKey(sess, e.shiftKey && k === "Tab" ? "back" : "tab"); } }
    else if (k === "ArrowLeft" || k === "ArrowUp") { if (sess.state === "ask") { e.preventDefault(); pressKey(sess, "back"); } }
  });

  // 식이 문제 칸보다 길면 한 줄에 들어가게 글자를 줄여요
  function fitEq() {
    app.querySelectorAll(".qcard .eq").forEach(el => {
      el.style.fontSize = "";
      const w = el.clientWidth, need = el.scrollWidth;
      if (w > 0 && need > w + 1) el.style.fontSize = `${Math.max(17, Math.floor(parseFloat(getComputedStyle(el).fontSize) * (w / need) * 0.98))}px`;
    });
  }
  new MutationObserver(fitEq).observe(app, { childList: true, subtree: true });
  window.addEventListener("resize", fitEq);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitEq);

  window.addEventListener("suhak-auth", redrawUserPages);

  renderStats();
  route();
})();
