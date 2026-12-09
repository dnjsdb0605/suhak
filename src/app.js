/* 1you 수학교실 — 화면과 진도 */
(() => {
  const { G, check, answerHTML } = window.SUHAK_GEN;
  const AREAS = window.SUHAK_AREAS, CUR = window.SUHAK_CURRICULUM, GAMES = window.SUHAK_GAMES, NOTES = window.SUHAK_NOTES || {}, DRILL = window.SUHAK_DRILL;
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
  const blank = () => ({ v: 1, grade: 0, last: "", skills: {}, days: {}, sound: true, games: {} });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  if (!S.games || typeof S.games !== "object") S.games = {};
  const listeners = [];
  function save(sync) {
    const keys = Object.keys(S.days).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete S.days[k]);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
    if (sync) listeners.forEach(f => f(S));
    renderStats();
  }
  function merge(remote) {
    if (!remote || typeof remote !== "object") return;
    for (const [id, r] of Object.entries(remote.skills || {})) {
      const l = S.skills[id] || { best: 0, solved: 0, correct: 0 };
      S.skills[id] = { best: Math.max(l.best || 0, r.best || 0), solved: Math.max(l.solved || 0, r.solved || 0), correct: Math.max(l.correct || 0, r.correct || 0) };
    }
    for (const [d, n] of Object.entries(remote.days || {})) S.days[d] = Math.max(S.days[d] || 0, +n || 0);
    if (remote.games && typeof remote.games === "object") {
      if (!S.games || typeof S.games !== "object") S.games = {};
      for (const [gk, grem] of Object.entries(remote.games)) {
        if (!grem || typeof grem !== "object") continue;
        const gloc = S.games[gk] && typeof S.games[gk] === "object" ? S.games[gk] : (S.games[gk] = {});
        for (const [id, val] of Object.entries(grem)) {
          if (typeof val !== "number" || !Number.isFinite(val)) continue;
          if (gk === "match") {
            if (val > 0) gloc[id] = gloc[id] > 0 ? Math.min(gloc[id], val) : val;
          } else {
            gloc[id] = Math.max(gloc[id] || 0, val);
          }
        }
      }
    }
    if (!S.grade && remote.grade) S.grade = remote.grade;
    if (!S.last && remote.last) S.last = remote.last;
    save(false);
    route();
  }
  function streak() {
    const d = new Date();
    if (!S.days[today()]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (S.days[d.toLocaleDateString("sv-SE")] > 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const stars = id => (S.skills[id] && S.skills[id].best) || 0;
  const starHTML = n => `<span class="stars" aria-label="별 ${n}개">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
  const timeBest = id => (S.games.time && S.games.time[id]) || 0;
  const maxTimeBest = () => Math.max(0, ...Object.values((S.games && S.games.time) || {}).map(v => +v || 0));
  const matchBest = id => (S.games.match && S.games.match[id]) || 0;
  const minMatchBest = () => {
    const vals = Object.values((S.games && S.games.match) || {}).map(v => +v || 0).filter(v => v > 0);
    return vals.length ? Math.min(...vals) : 0;
  };
  window.SUHAK_STORE = { get: () => S, merge, onSave: f => listeners.push(f) };

  function renderStats() {
    $("#stats").innerHTML = `<span title="연속으로 공부한 날">🔥 연속 <b>${streak()}</b>일</span><span title="오늘 푼 문제">✏️ 오늘 <b>${S.days[today()] || 0}</b>문제</span>`;
    $("#soundBtn").textContent = S.sound ? "🔊" : "🔈";
    $("#soundBtn").setAttribute("aria-label", S.sound ? "소리 끄기" : "소리 켜기");
  }
  $("#soundBtn").addEventListener("click", () => { S.sound = !S.sound; save(false); });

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
    if (t === "choice") return `<div class="choices">${p.choices.map(c => `<button type="button" class="choice" data-c="${c}">${c}</button>`).join("")}</div>`;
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
  let pTimer = null, taTick = null, taNextTimer = null, mTick = null, mFlipTimer = null;
  let taGrade = 0, matchGrade = 0; // 게임에서 고른 학년

  function stopTimers() {
    clearTimeout(pTimer); pTimer = null;
    clearInterval(taTick); taTick = null;
    clearTimeout(taNextTimer); taNextTimer = null;
    clearInterval(mTick); mTick = null;
    clearTimeout(mFlipTimer); mFlipTimer = null;
  }
  const activeInput = () => (P && P.state !== "done" ? P : TA && TA.state !== "done" ? TA : null);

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
    if (h === "#/daily") { setTab("daily"); return dailyPage(); }
    if ((m = h.match(/^#\/daily\/s\/([^/]+?)(\/v)?$/))) { setTab("daily"); return dailySheetPage(decodeURIComponent(m[1]), !!m[2]); }
    if ((m = h.match(/^#\/daily\/a\/([^/]+)$/))) { setTab("daily"); return dailyAnswerPage(decodeURIComponent(m[1])); }
    if (h === "#/games") { setTab("games"); return gamesPage(); }
    if (h === "#/game/time") { setTab("games"); return timePickerPage(); }
    if ((m = h.match(/^#\/game\/time\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) { setTab("games"); return startTimeAttack(m[1]); }
    if (h === "#/game/match") { setTab("games"); return matchPickerPage(); }
    if ((m = h.match(/^#\/game\/match\/([\w-]+)$/)) && SKILLS[m[1]] && isMatchSkill(m[1])) { setTab("games"); return startMatch(m[1]); }
    if (h === "#/sheet") { setTab("sheet"); return sheetPage(); }
    if (h === "#/notes") { setTab("notes"); return notesPage(); }
    if ((m = h.match(/^#\/note\/([\w-]+)$/)) && SKILLS[m[1]] && NOTES[m[1]]) { setTab("notes"); return noteDetailPage(m[1]); }
    if ((m = h.match(/^#\/g\/([1-6])$/))) { setTab("practice"); return gradePage(+m[1]); }
    if ((m = h.match(/^#\/p\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) { setTab("practice"); return startPractice(m[1]); }
    setTab("practice");
    home();
  }
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

  /* ---------- 첫 화면 ---------- */
  function home() {
    document.title = "1you 수학교실";
    const last = SKILLS[S.last];
    app.innerHTML = `
      <section class="hero">
        <h1>오늘도 수학 한 걸음!</h1>
        <p>학년을 고르고 배울 내용을 하나씩 풀어 보세요. 10문제를 풀면 별을 받아요.</p>
        ${last && last.on ? `<a class="btn fill" href="#/p/${last.id}">이어서 하기 · ${last.grade}학년 ${last.name}</a>` : ""}
      </section>
      <h2 class="sec">학년 고르기</h2>
      <div class="grades">
        ${[1, 2, 3, 4, 5, 6].map(g => {
          const sk = gradeSkills(g).filter(s => s.on), got = sk.reduce((t, s) => t + stars(s.id), 0), max = sk.length * 3;
          return `<a class="grade g${g}${S.grade === g ? " mine" : ""}" href="#/g/${g}">
            <span class="gnum">${g}<small>학년</small></span>
            <span class="gmeta">배울 내용 ${sk.length}개 · ★ ${got}/${max}</span>
            <span class="bar"><i style="width:${max ? (got / max) * 100 : 0}%"></i></span>
          </a>`;
        }).join("")}
      </div>
      <p class="note">매일 조금씩 새 배울 내용이 늘어나요. 회색 카드는 곧 나와요.</p>`;
  }

  /* ---------- 학년 화면 ---------- */
  function gameCard(gm) {
    return `<a class="game" href="${gm.url}" target="_blank" rel="noopener"><span class="gi">${gm.icon}</span><span><b>게임으로 더 연습하기: ${gm.name}</b><small>${gm.desc}</small></span><span class="go">↗</span></a>`;
  }
  function gradePage(g) {
    document.title = `${g}학년 · 1you 수학교실`;
    if (S.grade !== g) { S.grade = g; save(true); }
    const all = gradeSkills(g), on = all.filter(s => s.on);
    const got = on.reduce((t, s) => t + stars(s.id), 0);
    const next = on.find(s => stars(s.id) < 3);
    const games = GAMES.filter(x => x.grades.includes(g));
    app.innerHTML = `
      <nav class="crumb"><a href="#/">← 학년 고르기</a></nav>
      <header class="ghead g${g}">
        <h1>${g}학년</h1>
        <p>★ ${got}/${on.length * 3} · 배울 내용 ${on.length}개${all.length > on.length ? ` (곧 나와요 ${all.length - on.length}개)` : ""}</p>
      </header>
      ${games.filter(x => x.area === "top").map(gameCard).join("")}
      ${next ? `<a class="next" href="#/p/${next.id}"><small>오늘의 추천</small><b>${next.name}</b><span class="btn fill">시작하기</span></a>`
             : on.length ? `<p class="next done">🎉 ${g}학년 배울 내용을 모두 별 3개로 마쳤어요!</p>` : ""}
      ${AREAS.map(a => {
        const list = all.filter(s => s.area === a.id);
        if (!list.length) return "";
        return `<section class="area c-${a.color}">
          <h2>${a.name}</h2>
          <div class="skills">
            ${list.map(s => s.on
              ? `<a class="skill" href="#/p/${s.id}"><span class="sname">${s.name}</span>${starHTML(stars(s.id))}<span class="smeta">${S.skills[s.id] ? `푼 문제 ${S.skills[s.id].solved}개` : "처음 해 봐요"}</span></a>`
              : `<div class="skill soon" aria-disabled="true"><span class="sname">${s.name}</span><span class="smeta">곧 나와요</span></div>`).join("")}
          </div>
          ${games.filter(x => x.area === a.id).map(gameCard).join("")}
        </section>`;
      }).join("")}`;
  }

  /* ---------- 연습 ---------- */
  function startPractice(id) {
    const sk = SKILLS[id];
    document.title = `${sk.name} · 1you 수학교실`;
    S.last = id; save(false);
    P = { sk, i: 0, ok: 0, marks: [], p: null, v: {}, f: "a", state: "ask", seen: new Set(), onSubmit: submitPractice, onAdvance: advancePractice };
    nextProblem();
  }
  function nextProblem() {
    let p, tries = 0;
    do { p = G[P.sk.id](); tries++; } while (P.seen.has(p.q) && tries < 20);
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
          ${NOTES[sk.id] ? `<button type="button" class="btn line sm" id="openNote">📖 개념 보기</button>` : ""}
        </div>
        <ol class="dots" aria-label="${PER}문제 중 ${P.i + 1}번째">${Array.from({ length: PER }, (_, i) => `<li class="${P.marks[i] === true ? "o" : P.marks[i] === false ? "x" : i === P.i ? "now" : ""}"></li>`).join("")}</ol>
      </div>
      <section class="qcard">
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
  }
  function finishPractice() {
    const sk = P.sk, n = P.ok;
    const st = n === PER ? 3 : n >= 8 ? 2 : n >= 6 ? 1 : 0;
    const rec = S.skills[sk.id];
    const before = rec.best || 0;
    rec.best = Math.max(before, st);
    save(true);
    const list = gradeSkills(sk.grade).filter(s => s.on), idx = list.findIndex(s => s.id === sk.id);
    const nx = list.slice(idx + 1).find(s => stars(s.id) < 3) || list.find(s => stars(s.id) < 3 && s.id !== sk.id);
    const msg = st === 3 ? "모두 맞혔어요! 정말 멋져요!" : st === 2 ? "아주 잘했어요! 한 번 더 하면 별 3개도 받을 수 있어요." : st === 1 ? "좋아요! 조금만 더 연습해 봐요." : "괜찮아요. 풀이를 보며 한 번 더 해 봐요.";
    P.state = "done";
    app.innerHTML = `
      <nav class="crumb"><a href="#/g/${sk.grade}">← ${sk.grade}학년</a></nav>
      <section class="result">
        <p class="rname">${sk.grade}학년 · ${sk.name}</p>
        <div class="bigstars">${starHTML(st)}</div>
        <h1>${PER}문제 중 ${n}문제 맞혔어요</h1>
        <p>${msg}${st > before ? " 새 별을 받았어요!" : ""}</p>
        <div class="row">
          <a class="btn fill" href="#/p/${sk.id}" data-again>다시 하기</a>
          ${nx ? `<a class="btn line" href="#/p/${nx.id}">다음: ${nx.name}</a>` : ""}
          <a class="btn line" href="#/g/${sk.grade}">${sk.grade}학년 목록</a>
        </div>
      </section>`;
    app.querySelector("[data-again]").addEventListener("click", e => { e.preventDefault(); startPractice(sk.id); });
    if (st === 3) confetti();
  }

  /* ---------- 수학 게임 목록 ---------- */
  function gamesPage() {
    document.title = "수학 게임 · 1you 수학교실";
    const best = maxTimeBest(), mBest = minMatchBest();
    app.innerHTML = `
      <section class="hero">
        <h1>수학 게임</h1>
        <p>재미있게 도전하면서 수학 실력을 키워 보세요.</p>
      </section>
      <div class="glist">
        <a class="gcard" href="#/game/time">
          <span class="gcard-ico" aria-hidden="true">⏱️</span>
          <span class="gcard-body">
            <b>60초 타임어택</b>
            <small>60초 동안 문제를 최대한 많이 맞혀 보세요. 연속으로 맞히면 콤보가 올라가요.</small>
            <span class="gcard-tag">${best > 0 ? `내 최고 기록 ${best}점` : "바로 도전하기 →"}</span>
          </span>
        </a>
        <a class="gcard green" href="#/game/match">
          <span class="gcard-ico" aria-hidden="true">🃏</span>
          <span class="gcard-body">
            <b>짝 맞추기</b>
            <small>카드 12장 속에서 문제와 답의 짝을 모두 찾아 보세요. 적게 누를수록 좋아요.</small>
            <span class="gcard-tag">${mBest > 0 ? `내 최소 기록 ${mBest}번` : "바로 도전하기 →"}</span>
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
      <section class="hero">
        <h1>⏱️ 60초 타임어택</h1>
        <p>학년과 배울 내용을 고르면 바로 60초 도전이 시작돼요.</p>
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
      <section class="hero">
        <h1>🃏 짝 맞추기</h1>
        <p>학년과 배울 내용을 고르면 문제 6개와 답 6개로 카드 게임이 시작돼요.</p>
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

  /* ---------- 학습지 만들기 ---------- */
  const CIRC = ["①", "②", "③", "④", "⑤"];
  let wsGrade = 0, wsCount = 10, wsPicked = new Set(), wsItems = null, wsMeta = null;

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

  function buildWorksheet(grade, ids, count) {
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
    wsMeta = { grade, ids: [...ids], names: ids.map(id => SKILLS[id].name), count };
  }

  function worksheetHTML() {
    if (!wsItems || !wsMeta) return "";
    const sub = `${wsMeta.grade}학년 · ${wsMeta.names.join(", ")}`;
    return `
      <section class="ws-paper">
        <header class="ws-head">
          <div>
            <h2>1you 수학교실 학습지</h2>
            <p class="ws-sub">${sub}</p>
          </div>
          <div class="ws-meta">
            <span>날짜: 202___년 ___월 ___일</span>
            <span>이름: _______________</span>
          </div>
        </header>
        <div class="ws-grid">
          ${wsItems.map((p, i) => `
            <article class="ws-item">
              <div class="ws-top">
                <span class="ws-num">${i + 1}</span>
                <div class="ws-q">${p.q}</div>
              </div>
              ${wsAnswerArea(p)}
            </article>`).join("")}
        </div>
      </section>
      <section class="ws-paper ws-answers">
        <header class="ws-head">
          <div>
            <h2>정답</h2>
            <p class="ws-sub">${sub}</p>
          </div>
        </header>
        <div class="ws-ans-grid">
          ${wsItems.map((p, i) => {
            const ci = p.type === "choice" ? p.choices.indexOf(p.ans) : -1;
            const ans = ci >= 0 ? `${CIRC[ci]} ${answerHTML(p)}` : answerHTML(p);
            return `<div class="ws-ans-item"><b>${i + 1}.</b><span>${ans}</span></div>`;
          }).join("")}
        </div>
      </section>`;
  }

  function sheetPage(g, keepEmpty) {
    document.title = "학습지 만들기 · 1you 수학교실";
    const nextGrade = g || wsGrade || S.grade || 1;
    const gradeChanged = nextGrade !== wsGrade;
    wsGrade = nextGrade;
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
        <h1>📄 학습지 만들기</h1>
        <p class="ws-desc">학년과 배울 내용을 고르면 A4에 바로 인쇄할 수 있는 수학 학습지를 만들어 드려요.</p>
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
          <div class="ws-step-head"><p class="ws-label">3. 문제 수</p></div>
          <div class="gpicks">
            ${[10, 20, 30].map(n => `<button type="button" class="gpick${n === wsCount ? " on" : ""}" data-wcnt="${n}">${n}문제</button>`).join("")}
          </div>
        </div>
        <div class="ws-acts">
          <button type="button" class="btn fill" id="ws-make">학습지 만들기</button>
          ${wsItems ? `<button type="button" class="btn line" id="ws-regen">다른 문제로 바꾸기</button><button type="button" class="btn fill" id="ws-print">🖨️ 인쇄하기</button>` : ""}
        </div>
        <p class="ws-msg" id="ws-msg" role="alert"></p>
      </section>
      <div id="ws-out">${worksheetHTML()}</div>`;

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
      buildWorksheet(wsGrade, ids, wsCount);
      sheetPage(wsGrade, true);
    });
    const regen = $("#ws-regen");
    if (regen) regen.addEventListener("click", () => {
      const ids = on.filter(s => wsPicked.has(s.id)).map(s => s.id);
      const useIds = ids.length ? ids : (wsMeta ? wsMeta.ids : []);
      if (!useIds.length) { $("#ws-msg").textContent = "배울 내용을 하나 이상 골라 주세요."; return; }
      buildWorksheet(ids.length ? wsGrade : wsMeta.grade, useIds, wsCount);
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
        <div class="note-tip"><b>💡 틀리기 쉬운 점</b>${n.tip}</div>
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
      <section class="hero">
        <h1>📖 개념 노트</h1>
        <p>학년과 배울 내용을 고르면 핵심 개념과 예제를 한눈에 복습할 수 있어요.</p>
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
        <h2 class="sec">✏️ 오늘의 연산</h2>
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
        <h1>🧮 골라서 만들기</h1>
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
        <h2>🔍 문제지 번호로 정답 보기</h2>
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
          <button type="button" class="btn line sm" id="dl-print">🖨️ 인쇄하기</button>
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
          <button type="button" class="btn fill sm" id="dl-ans-print">🖨️ 인쇄하기</button>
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

  renderStats();
  route();
})();
