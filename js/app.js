/* 1you 수학교실 — 화면과 진도 */
(() => {
  const { G, check, answerHTML } = window.SUHAK_GEN;
  const AREAS = window.SUHAK_AREAS, CUR = window.SUHAK_CURRICULUM, GAMES = window.SUHAK_GAMES;
  const $ = s => document.querySelector(s);
  const app = $("#app");
  const PER = 10; // 한 번에 푸는 문제 수

  /* ---------- 배울 내용 찾기 ---------- */
  const SKILLS = {};
  for (const g in CUR) for (const a of AREAS) (CUR[g][a.id] || []).forEach(([id, name], i) => { SKILLS[id] = { id, name, grade: +g, area: a.id, order: i, on: !!G[id] }; });
  const gradeSkills = g => AREAS.flatMap(a => (CUR[g][a.id] || []).map(([id]) => SKILLS[id]));

  /* ---------- 진도 저장 ---------- */
  const KEY = "suhak_v1";
  const today = () => new Date().toLocaleDateString("sv-SE");
  const blank = () => ({ v: 1, grade: 0, last: "", skills: {}, days: {}, sound: true });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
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

  /* ---------- 화면 고르기 ---------- */
  let P = null; // 지금 풀고 있는 연습
  function route() {
    const h = location.hash;
    let m;
    P = null;
    if ((m = h.match(/^#\/g\/([1-6])$/))) return gradePage(+m[1]);
    if ((m = h.match(/^#\/p\/([\w-]+)$/)) && SKILLS[m[1]] && SKILLS[m[1]].on) return startPractice(m[1]);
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
    P = { sk, i: 0, ok: 0, marks: [], p: null, v: {}, f: "a", state: "ask", seen: new Set() };
    nextProblem();
  }
  function nextProblem() {
    let p, tries = 0;
    do { p = G[P.sk.id](); tries++; } while (P.seen.has(p.q) && tries < 20);
    P.seen.add(p.q);
    P.p = p; P.v = {}; P.state = "ask";
    P.f = p.type === "frac" ? "n" : p.type === "qr" ? "q" : "a";
    drawPractice();
  }
  const fields = () => (P.p.type === "frac" ? ["w", "n", "d"] : P.p.type === "qr" ? ["q", "r"] : ["a"]);
  const fld = k => `<button type="button" class="field${P.f === k ? " on" : ""}" data-k="${k}" aria-label="${{ a: "답", w: "자연수", n: "분자", d: "분모", q: "몫", r: "나머지" }[k]}">${P.v[k] || ""}</button>`;
  function answerArea() {
    const t = P.p.type;
    if (t === "choice") return `<div class="choices">${P.p.choices.map(c => `<button type="button" class="choice" data-c="${c}">${c}</button>`).join("")}</div>`;
    if (t === "frac") return `<div class="fracin"><label>${fld("w")}<small>자연수</small></label><div class="stack">${fld("n")}<hr>${fld("d")}</div></div>
      <p class="tip">${P.p.reduced ? "기약분수로 써요." : "1보다 크면 왼쪽 칸에 자연수를 써도 돼요. 자연수 칸은 비워도 돼요."}</p>`;
    if (t === "qr") return `<div class="qrin"><label>몫 ${fld("q")}</label><label>나머지 ${fld("r")}</label></div>`;
    return `<div class="single">${fld("a")}</div>`;
  }
  function keypad() {
    if (P.p.type === "choice") return "";
    const multi = fields().length > 1;
    const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", P.p.type === "dec" ? "." : "", "0", "⌫"];
    return `<div class="pad">${keys.map(k => (k ? `<button type="button" data-key="${k}" aria-label="${k === "⌫" ? "지우기" : k}">${k}</button>` : "<span></span>")).join("")}
      ${multi ? `<button type="button" class="wide2" data-key="tab">다음 칸 →</button>` : ""}
      <button type="button" class="ok ${multi ? "wide1" : "wide3"}" data-key="enter">확인</button></div>`;
  }
  function drawPractice() {
    const sk = P.sk;
    app.innerHTML = `
      <nav class="crumb"><a href="#/g/${sk.grade}">← ${sk.grade}학년</a></nav>
      <div class="phead"><h1>${sk.name}</h1>
        <ol class="dots" aria-label="${PER}문제 중 ${P.i + 1}번째">${Array.from({ length: PER }, (_, i) => `<li class="${P.marks[i] === true ? "o" : P.marks[i] === false ? "x" : i === P.i ? "now" : ""}"></li>`).join("")}</ol>
      </div>
      <section class="qcard">
        <p class="qno">${P.i + 1}번</p>
        <div class="q">${P.p.q}</div>
        <div class="ans">${answerArea()}</div>
        <div class="fb" role="status" aria-live="polite"></div>
      </section>
      ${keypad()}`;
  }
  function refreshFields() {
    app.querySelectorAll(".field").forEach(b => { b.textContent = P.v[b.dataset.k] || ""; b.classList.toggle("on", b.dataset.k === P.f); });
  }
  function press(k) {
    if (!P) return;
    if (P.state === "wrong") { if (k === "enter") advance(); return; }
    if (P.state !== "ask") return;
    const fs = fields();
    if (k === "enter") return submit();
    if (k === "tab") { P.f = fs[(fs.indexOf(P.f) + 1) % fs.length]; return refreshFields(); }
    if (k === "back") { P.f = fs[(fs.indexOf(P.f) - 1 + fs.length) % fs.length]; return refreshFields(); }
    const cur = P.v[P.f] || "";
    if (k === "⌫") P.v[P.f] = cur.slice(0, -1);
    else if (k === ".") { if (P.p.type === "dec" && !cur.includes(".")) P.v[P.f] = (cur || "0") + "."; }
    else if (/^\d$/.test(k) && cur.replace(".", "").length < 12) P.v[P.f] = cur === "0" ? k : cur + k;
    refreshFields();
  }
  function submit(choice) {
    const p = P.p, v = P.v;
    if (p.type === "choice") v.c = choice;
    else {
      const filled = k => v[k] && v[k] !== "." && !v[k].endsWith(".");
      const ready = p.type === "frac" ? (filled("n") && filled("d")) || (filled("w") && !v.n && !v.d)
                  : p.type === "qr" ? filled("q") && filled("r") : filled("a");
      if (!ready) {
        const empty = fields().find(k => !filled(k) && !(k === "w"));
        if (empty) { P.f = empty; refreshFields(); }
        const a = app.querySelector(".ans"); a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake");
        return;
      }
    }
    const ok = check(p, v);
    P.marks[P.i] = ok; if (ok) P.ok++;
    const rec = S.skills[P.sk.id] || (S.skills[P.sk.id] = { best: 0, solved: 0, correct: 0 });
    rec.solved++; if (ok) rec.correct++;
    S.days[today()] = (S.days[today()] || 0) + 1;
    save(true); // 로그인했으면 문제마다 올려요 (auth.js가 0.8초 모아서 보내요)
    beep(ok);
    const fb = app.querySelector(".fb");
    const dot = app.querySelectorAll(".dots li")[P.i]; if (dot) dot.className = ok ? "o" : "x";
    if (p.type === "choice") app.querySelectorAll(".choice").forEach(b => { b.disabled = true; if (b.dataset.c === p.ans) b.classList.add("right"); else if (b.dataset.c === choice) b.classList.add("wrong"); });
    if (ok) {
      P.state = "right";
      fb.className = "fb good"; fb.innerHTML = `<b>정답이에요! 🎉</b>`;
      setTimeout(advance, 900);
    } else {
      P.state = "wrong";
      fb.className = "fb bad";
      fb.innerHTML = `<b>아쉬워요. 정답은 ${answerHTML(p)}</b><p class="why">${p.why}</p><button type="button" class="btn fill" data-key="enter">다음 문제 →</button>`;
      const pad = app.querySelector(".pad"); if (pad) pad.classList.add("off");
      fb.querySelector("button").focus();
    }
  }
  function advance() {
    if (!P || P.state === "ask") return;
    P.i++;
    if (P.i >= PER) return finish();
    nextProblem();
  }
  function finish() {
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
    if (!P) return;
    const f = e.target.closest(".field"); if (f && P.state === "ask") { P.f = f.dataset.k; return refreshFields(); }
    const k = e.target.closest("[data-key]"); if (k) return press(k.dataset.key);
    const c = e.target.closest(".choice"); if (c && P.state === "ask") return submit(c.dataset.c);
  });
  document.addEventListener("keydown", e => {
    if (!P || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest("dialog")) return;
    let k = e.key;
    if (P.p.type === "choice") { if (P.state === "ask" && /^[1-4]$/.test(k)) { const c = P.p.choices[+k - 1]; if (c) submit(c); } else if (k === "Enter") { e.preventDefault(); press("enter"); } return; }
    if (/^\d$/.test(k) || k === ".") press(k);
    else if (k === "Backspace") press("⌫");
    else if (k === "Enter") { e.preventDefault(); press("enter"); }
    else if (k === "Tab" || k === "ArrowRight" || k === "ArrowDown" || k === "/") { if (P.p.type !== "choice" && P.state === "ask") { e.preventDefault(); press(e.shiftKey && k === "Tab" ? "back" : "tab"); } }
    else if (k === "ArrowLeft" || k === "ArrowUp") { if (P.state === "ask" && P.p.type !== "choice") { e.preventDefault(); press("back"); } }
  });

  renderStats();
  route();
})();
