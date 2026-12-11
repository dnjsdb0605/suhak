/* 1you 수학교실 — 수학 도구 (전자칠판용 교구: 수 모형 · 분수 막대)
   아무것도 저장하지 않아요. window.SUHAK_TOOLS = { list, blocks, frac } */
(() => {
  const MAX_H = 9, MAX_T = 19, MAX_O = 19;
  const MAX_ROWS = 4, MIN_DEN = 1, MAX_DEN = 12;
  const ROW_COLORS = ["blue", "green", "yellow", "red"];

  function syncToolStage(st) {
    if (!st) return;
    const topEl = document.querySelector(".top");
    const h = topEl ? Math.ceil(topEl.getBoundingClientRect().height) : 60;
    st.style.setProperty("--tl-top-h", `${h}px`);
  }

  function bindToolStageScroll(id) {
    const st = document.getElementById(id);
    syncToolStage(st);
    if (!window._tlResizeBound) {
      window._tlResizeBound = true;
      window.addEventListener("resize", () => {
        const cur = document.querySelector(".tl-stage");
        if (cur) syncToolStage(cur);
      });
    }
    setTimeout(() => {
      const cur = document.getElementById(id);
      if (!cur) return;
      syncToolStage(cur);
      cur.scrollIntoView({ behavior: "auto", block: "start" });
    }, 80);
  }

  /* ---------- 도구 목록 (#/tools) ---------- */
  function list(app) {
    document.title = "수학 도구 · 1you 수학교실";
    app.innerHTML = `
      <section class="hero">
        <h1>수학 도구</h1>
        <p>전자칠판에서 손가락으로 직접 움직이며 수학 개념을 보여 줄 수 있는 교구예요.</p>
      </section>
      <div class="glist">
        <a class="gcard" href="#/tools/blocks">
          <span class="gcard-ico" aria-hidden="true">🧱</span>
          <span class="gcard-body">
            <b>수 모형</b>
            <small>백·십·일 모형을 자리값 판에 놓아 보고, 10개를 모으거나 풀며 받아올림·받아내림을 설명해요.</small>
            <span class="gcard-tag">수 모형 열기 →</span>
          </span>
        </a>
        <a class="gcard green" href="#/tools/frac">
          <span class="gcard-ico" aria-hidden="true">📊</span>
          <span class="gcard-body">
            <b>분수 막대</b>
            <small>같은 길이의 막대를 최대 4줄까지 나란히 놓고 분모와 색칠 칸을 바꾸어 분수의 크기를 비교해요.</small>
            <span class="gcard-tag">분수 막대 열기 →</span>
          </span>
        </a>
      </div>`;
  }

  /* ---------- 1) 수 모형 (#/tools/blocks) ---------- */
  const FLAT_SVG = (() => {
    let lines = "";
    for (let i = 1; i < 10; i++) {
      const p = i * 10;
      lines += `<line x1="${p}" y1="0" x2="${p}" y2="100"/><line x1="0" y1="${p}" x2="100" y2="${p}"/>`;
    }
    return `<svg class="tb-flat" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" rx="4" fill="#6AA5F8" stroke="#1F5CC4" stroke-width="2.4"/><g stroke="rgba(255,255,255,.78)" stroke-width="1.3">${lines}</g><rect x="1" y="1" width="98" height="98" rx="4" fill="none" stroke="#1F5CC4" stroke-width="2.4"/></svg>`;
  })();

  const ROD_SVG = (() => {
    let lines = "";
    for (let i = 1; i < 10; i++) lines += `<line x1="0" y1="${i * 10}" x2="20" y2="${i * 10}"/>`;
    return `<svg class="tb-rod" viewBox="0 0 20 100" aria-hidden="true"><rect x="1" y="1" width="18" height="98" rx="3" fill="#52BC6E" stroke="#1E7B3A" stroke-width="1.8"/><g stroke="rgba(255,255,255,.82)" stroke-width="1.2">${lines}</g><rect x="1" y="1" width="18" height="98" rx="3" fill="none" stroke="#1E7B3A" stroke-width="1.8"/></svg>`;
  })();

  function blocks(app) {
    document.title = "수 모형 · 수학 도구 · 1you 수학교실";
    const st = { h: 0, t: 0, o: 0, hideNum: false };

    app.innerHTML = `
      <div class="tl-stage" id="tl-blocks-stage">
        <div class="tl-head">
          <div class="tl-head-left">
            <nav class="crumb"><a href="#/tools">← 수학 도구</a></nav>
            <h1 class="tl-title">🧱 수 모형</h1>
          </div>
          <div class="tl-head-acts">
            <button type="button" class="tl-btn" id="tb-hide" aria-pressed="false">🙈 수 숨기기</button>
            <button type="button" class="tl-btn danger" id="tb-clear">🗑️ 모두 지우기</button>
          </div>
        </div>

        <div class="tb-board" role="region" aria-label="백·십·일 자리값 판">
          <section class="tb-col h" aria-label="백의 자리">
            <div class="tb-col-head">
              <span class="tb-col-name">백의 자리 <small>(100)</small></span>
              <span class="tb-cnt" id="tb-cnt-h">0개</span>
            </div>
            <div class="tb-tray tb-tray-h" id="tb-tray-h"></div>
            <div class="tb-ctrl">
              <button type="button" class="tl-btn tb-add h" data-tb="add-h">+ 백 모형</button>
              <button type="button" class="tl-btn tb-sub" data-tb="sub-h" aria-label="백 모형 하나 빼기">−</button>
            </div>
            <div class="tb-regroup">
              <button type="button" class="tl-btn tb-act" data-tb="h-to-t" aria-label="백 모형 1개를 십 모형 10개로 풀기">십 모형 10개로 풀기 →</button>
            </div>
          </section>

          <section class="tb-col t" aria-label="십의 자리">
            <div class="tb-col-head">
              <span class="tb-col-name">십의 자리 <small>(10)</small></span>
              <span class="tb-cnt" id="tb-cnt-t">0개</span>
            </div>
            <div class="tb-tray tb-tray-t" id="tb-tray-t"></div>
            <div class="tb-ctrl">
              <button type="button" class="tl-btn tb-add t" data-tb="add-t">+ 십 모형</button>
              <button type="button" class="tl-btn tb-sub" data-tb="sub-t" aria-label="십 모형 하나 빼기">−</button>
            </div>
            <div class="tb-regroup two">
              <button type="button" class="tl-btn tb-act" data-tb="t-to-h" aria-label="십 모형 10개를 백 모형 1개로 바꾸기">← 백 1개로 바꾸기</button>
              <button type="button" class="tl-btn tb-act" data-tb="t-to-o" aria-label="십 모형 1개를 일 모형 10개로 풀기">일 10개로 풀기 →</button>
            </div>
          </section>

          <section class="tb-col o" aria-label="일의 자리">
            <div class="tb-col-head">
              <span class="tb-col-name">일의 자리 <small>(1)</small></span>
              <span class="tb-cnt" id="tb-cnt-o">0개</span>
            </div>
            <div class="tb-tray tb-tray-o" id="tb-tray-o"></div>
            <div class="tb-ctrl">
              <button type="button" class="tl-btn tb-add o" data-tb="add-o">+ 일 모형</button>
              <button type="button" class="tl-btn tb-sub" data-tb="sub-o" aria-label="일 모형 하나 빼기">−</button>
            </div>
            <div class="tb-regroup">
              <button type="button" class="tl-btn tb-act" data-tb="o-to-t" aria-label="일 모형 10개를 십 모형 1개로 바꾸기">← 십 모형 1개로 바꾸기</button>
            </div>
          </section>
        </div>

        <div class="tb-readout" id="tb-readout" aria-live="polite"></div>
      </div>`;

    const q = s => app.querySelector(s);

    function render() {
      const total = st.h * 100 + st.t * 10 + st.o;

      const cntH = q("#tb-cnt-h"), cntT = q("#tb-cnt-t"), cntO = q("#tb-cnt-o");
      cntH.textContent = st.hideNum ? "?개" : `${st.h}개`;
      cntT.textContent = st.hideNum ? "?개" : `${st.t}개`;
      cntO.textContent = st.hideNum ? "?개" : `${st.o}개`;
      cntT.classList.toggle("over", !st.hideNum && st.t >= 10);
      cntO.classList.toggle("over", !st.hideNum && st.o >= 10);

      // 백 모형 (10x10 판)
      const trayH = q("#tb-tray-h");
      trayH.innerHTML = st.h
        ? Array.from({ length: st.h }, () => `<span class="tb-piece">${FLAT_SVG}</span>`).join("")
        : `<span class="tb-empty">백 모형을 놓아 보세요</span>`;

      // 십 모형 (1x10 막대, 10개 넘으면 10개 + 나머지 묶음으로 보기 좋게)
      const trayT = q("#tb-tray-t");
      if (!st.t) {
        trayT.innerHTML = `<span class="tb-empty">십 모형을 놓아 보세요</span>`;
      } else {
        const g1 = Math.min(10, st.t), g2 = Math.max(0, st.t - 10);
        trayT.innerHTML =
          `<div class="tb-rod-row${st.t >= 10 ? " full10" : ""}">${Array.from({ length: g1 }, () => `<span class="tb-piece">${ROD_SVG}</span>`).join("")}</div>` +
          (g2 ? `<div class="tb-rod-row">${Array.from({ length: g2 }, () => `<span class="tb-piece">${ROD_SVG}</span>`).join("")}</div>` : "");
      }

      // 일 모형 (작은 정사각형, 5개씩 2줄 = 10개 묶음 + 나머지)
      const trayO = q("#tb-tray-o");
      if (!st.o) {
        trayO.innerHTML = `<span class="tb-empty">일 모형을 놓아 보세요</span>`;
      } else {
        const g1 = Math.min(10, st.o), g2 = Math.max(0, st.o - 10);
        trayO.innerHTML =
          `<div class="tb-cube-grid${st.o >= 10 ? " full10" : ""}">${Array.from({ length: g1 }, () => `<span class="tb-cube" aria-hidden="true"></span>`).join("")}</div>` +
          (g2 ? `<div class="tb-cube-grid">${Array.from({ length: g2 }, () => `<span class="tb-cube" aria-hidden="true"></span>`).join("")}</div>` : "");
      }

      // 버튼 활성/비활성
      q('[data-tb="add-h"]').disabled = st.h >= MAX_H;
      q('[data-tb="sub-h"]').disabled = st.h <= 0;
      q('[data-tb="add-t"]').disabled = st.t >= MAX_T;
      q('[data-tb="sub-t"]').disabled = st.t <= 0;
      q('[data-tb="add-o"]').disabled = st.o >= MAX_O;
      q('[data-tb="sub-o"]').disabled = st.o <= 0;

      const btnH2T = q('[data-tb="h-to-t"]');
      const btnT2H = q('[data-tb="t-to-h"]');
      const btnT2O = q('[data-tb="t-to-o"]');
      const btnO2T = q('[data-tb="o-to-t"]');

      btnH2T.disabled = !(st.h >= 1 && st.t + 10 <= MAX_T);
      btnT2H.disabled = !(st.t >= 10 && st.h < MAX_H);
      btnT2O.disabled = !(st.t >= 1 && st.o + 10 <= MAX_O);
      btnO2T.disabled = !(st.o >= 10 && st.t < MAX_T);

      btnT2H.classList.toggle("ready", !btnT2H.disabled);
      btnO2T.classList.toggle("ready", !btnO2T.disabled);

      const hideBtn = q("#tb-hide");
      hideBtn.setAttribute("aria-pressed", String(st.hideNum));
      hideBtn.classList.toggle("on", st.hideNum);
      hideBtn.textContent = st.hideNum ? "👁️ 수 보이기" : "🙈 수 숨기기";

      const ro = q("#tb-readout");
      if (st.hideNum) {
        ro.innerHTML = `<span class="tb-ro-parts">모형을 보고 어떤 수인지 맞혀 보세요!</span><span class="tb-ro-arrow">→</span><span class="tb-ro-num hidden">?</span>`;
      } else {
        ro.innerHTML =
          `<span class="tb-ro-parts"><b class="c-h">백 ${st.h}개</b>, <b class="c-t">십 ${st.t}개</b>, <b class="c-o">일 ${st.o}개</b></span>` +
          `<span class="tb-ro-arrow">→</span>` +
          `<span class="tb-ro-num">${total}</span>`;
      }
    }

    app.querySelector("#tl-blocks-stage").addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn || btn.disabled) return;
      if (btn.id === "tb-hide") { st.hideNum = !st.hideNum; return render(); }
      if (btn.id === "tb-clear") { st.h = 0; st.t = 0; st.o = 0; return render(); }
      switch (btn.dataset.tb) {
        case "add-h": if (st.h < MAX_H) st.h++; break;
        case "sub-h": if (st.h > 0) st.h--; break;
        case "add-t": if (st.t < MAX_T) st.t++; break;
        case "sub-t": if (st.t > 0) st.t--; break;
        case "add-o": if (st.o < MAX_O) st.o++; break;
        case "sub-o": if (st.o > 0) st.o--; break;
        case "o-to-t": if (st.o >= 10 && st.t < MAX_T) { st.o -= 10; st.t += 1; } break;
        case "t-to-o": if (st.t >= 1 && st.o + 10 <= MAX_O) { st.t -= 1; st.o += 10; } break;
        case "t-to-h": if (st.t >= 10 && st.h < MAX_H) { st.t -= 10; st.h += 1; } break;
        case "h-to-t": if (st.h >= 1 && st.t + 10 <= MAX_T) { st.h -= 1; st.t += 10; } break;
        default: return;
      }
      render();
    });

    render();
    bindToolStageScroll("tl-blocks-stage");
  }

  /* ---------- 2) 분수 막대 (#/tools/frac) ---------- */
  function frac(app) {
    document.title = "분수 막대 · 수학 도구 · 1you 수학교실";
    let nextId = 1;
    const makeRow = (den, colorIdx) => ({
      id: nextId++,
      den,
      color: ROW_COLORS[colorIdx % ROW_COLORS.length],
      filled: Array(den).fill(false)
    });
    const st = {
      rows: [makeRow(2, 0), makeRow(4, 1)],
      hideFrac: false
    };

    app.innerHTML = `
      <div class="tl-stage" id="tl-frac-stage">
        <div class="tl-head">
          <div class="tl-head-left">
            <nav class="crumb"><a href="#/tools">← 수학 도구</a></nav>
            <h1 class="tl-title">📊 분수 막대</h1>
          </div>
          <div class="tl-head-acts">
            <button type="button" class="tl-btn primary" id="tf-add">+ 줄 더하기</button>
            <button type="button" class="tl-btn" id="tf-hide" aria-pressed="false">🙈 분수 숨기기</button>
            <button type="button" class="tl-btn danger" id="tf-clear">🗑️ 모두 지우기</button>
          </div>
        </div>

        <div class="tf-board" id="tf-board" role="region" aria-label="분수 막대 비교 판"></div>

        <p class="tf-guide">칸을 눌러 색칠하거나 지우고, + · − 버튼으로 나누는 칸 수(분모 1~12)를 바꿔 보세요. (최대 4줄)</p>
      </div>`;

    const q = s => app.querySelector(s);

    function render() {
      const addBtn = q("#tf-add");
      addBtn.disabled = st.rows.length >= MAX_ROWS;

      const hideBtn = q("#tf-hide");
      hideBtn.setAttribute("aria-pressed", String(st.hideFrac));
      hideBtn.classList.toggle("on", st.hideFrac);
      hideBtn.textContent = st.hideFrac ? "👁️ 분수 보이기" : "🙈 분수 숨기기";

      const board = q("#tf-board");
      board.dataset.rows = String(st.rows.length);
      board.innerHTML = st.rows.map((r, rIdx) => {
        const num = r.filled.filter(Boolean).length;
        const fracHTML = st.hideFrac
          ? `<span class="tf-fhid">?</span>`
          : num === 0
            ? `<span class="tf-fzero">0</span>`
            : `<span class="fr"><span>${num}</span><span>${r.den}</span></span>`;
        const cells = r.filled.map((on, cIdx) =>
          `<button type="button" class="tf-cell${on ? " on" : ""}" data-tf="cell" data-r="${rIdx}" data-c="${cIdx}" aria-pressed="${on}" aria-label="${rIdx + 1}번째 막대 ${cIdx + 1}번째 칸 ${on ? "색칠됨" : "비어 있음"}"></button>`
        ).join("");
        return `
          <div class="tf-row c-${r.color}">
            <div class="tf-den-ctrl">
              <button type="button" class="tl-btn tf-step" data-tf="dec" data-r="${rIdx}" ${r.den <= MIN_DEN ? "disabled" : ""} aria-label="${rIdx + 1}번째 줄 분모 줄이기">−</button>
              <span class="tf-den-val" aria-label="분모 ${r.den}"><small>분모</small><b>${r.den}</b></span>
              <button type="button" class="tl-btn tf-step" data-tf="inc" data-r="${rIdx}" ${r.den >= MAX_DEN ? "disabled" : ""} aria-label="${rIdx + 1}번째 줄 분모 늘리기">+</button>
            </div>
            <div class="tf-bar" style="--den:${r.den}" role="group" aria-label="${rIdx + 1}번째 분수 막대 (${r.den}등분)">
              ${cells}
            </div>
            <div class="tf-val-wrap">
              <div class="tf-val" aria-live="polite">${fracHTML}</div>
              <button type="button" class="tl-btn tf-del" data-tf="del" data-r="${rIdx}" ${st.rows.length <= 1 ? "disabled" : ""} aria-label="${rIdx + 1}번째 줄 지우기">✕</button>
            </div>
          </div>`;
      }).join("");
    }

    app.querySelector("#tl-frac-stage").addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn || btn.disabled) return;
      if (btn.id === "tf-add") {
        if (st.rows.length < MAX_ROWS) {
          const used = new Set(st.rows.map(r => r.color));
          const color = ROW_COLORS.find(c => !used.has(c)) || ROW_COLORS[st.rows.length % ROW_COLORS.length];
          const defaults = [2, 4, 3, 6];
          const den = defaults[st.rows.length] || 4;
          st.rows.push({ id: nextId++, den, color, filled: Array(den).fill(false) });
          render();
        }
        return;
      }
      if (btn.id === "tf-hide") {
        st.hideFrac = !st.hideFrac;
        return render();
      }
      if (btn.id === "tf-clear") {
        const anyFilled = st.rows.some(r => r.filled.some(Boolean));
        if (anyFilled) {
          st.rows.forEach(r => { r.filled = Array(r.den).fill(false); });
        } else {
          st.rows = [makeRow(2, 0), makeRow(4, 1)];
        }
        return render();
      }
      const act = btn.dataset.tf;
      const rIdx = +btn.dataset.r;
      const row = st.rows[rIdx];
      if (!row) return;
      if (act === "cell") {
        const cIdx = +btn.dataset.c;
        row.filled[cIdx] = !row.filled[cIdx];
        render();
      } else if (act === "inc" && row.den < MAX_DEN) {
        row.den++;
        row.filled.push(false);
        render();
      } else if (act === "dec" && row.den > MIN_DEN) {
        row.den--;
        row.filled = row.filled.slice(0, row.den);
        render();
      } else if (act === "del" && st.rows.length > 1) {
        st.rows.splice(rIdx, 1);
        render();
      }
    });

    render();
    bindToolStageScroll("tl-frac-stage");
  }

  window.SUHAK_TOOLS = { list, blocks, frac };
})();
