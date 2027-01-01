/* 1you 수학교실 — 구글 로그인 + 진도 올리기 (Supabase)
   로그인하지 않아도 공부할 수 있어요. 로그인하면 진도를 서버에 올려 다른 기기에서도 이어서 해요. */
(() => {
  const SB_URL = "https://hnhbaagqvzgjndaxskua.supabase.co";
  const SB_KEY = "sb_publishable_IrqcaCntBiv-XGecc3NqYw_f0rvHfdL"; // 공개용 키 (RLS로 본인 데이터만 접근)
  const SKEY = "suhak_session";
  const store = window.SUHAK_STORE;
  const $ = s => document.querySelector(s);
  const acct = $("#acct"), dlg = $("#loginDlg");

  const sessGet = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch { return null; } };
  const sessSet = s => { try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch {} };
  function jwt(t) {
    try {
      const b = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4)))));
    } catch { return {}; }
  }

  // 로그인하고 돌아왔을 때 주소 뒤 #access_token=… 읽기
  let loginError = "";
  if (location.hash.includes("access_token=") || location.hash.includes("error_description=")) {
    const h = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
    if (h.access_token) sessSet({ access_token: h.access_token, refresh_token: h.refresh_token || "", expires_at: Math.floor(Date.now() / 1000) + (+h.expires_in || 3600) });
    else if (h.error_description) loginError = h.error_description.replace(/\+/g, " ");
    const back = sessionStorage.getItem("suhak_back") || "";
    sessionStorage.removeItem("suhak_back");
    history.replaceState(null, "", location.pathname + location.search + back);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  let state = "", timer = null, synced = false, pulling = false, saveSeq = 0, pushedSeq = 0, loggingOut = false;

  async function token() {
    const s = sessGet();
    if (!s || !s.access_token) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    if (!s.refresh_token) {
      clearTimeout(timer); timer = null; synced = false; saveSeq = 0; pushedSeq = 0;
      sessSet(null); render(); notifyAuth(); return null;
    }
    try {
      const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST", headers: { apikey: SB_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      if (!r.ok) throw 0;
      const d = await r.json();
      sessSet({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600) });
      return d.access_token;
    } catch {
      clearTimeout(timer); timer = null; synced = false; saveSeq = 0; pushedSeq = 0;
      sessSet(null); render(); notifyAuth(); return null;
    }
  }
  async function api(path, opt = {}, tok) {
    const t = tok || await token();
    if (!t) throw new Error("login");
    const r = await fetch(`${SB_URL}/rest/v1/${path}`, { ...opt, headers: { apikey: SB_KEY, Authorization: "Bearer " + t, "Content-Type": "application/json", ...(opt.headers || {}) } });
    if (!r.ok) throw new Error("fail " + r.status);
    const text = await r.text(); // 덮어쓰기(200)나 새로 만들기(201)는 빈 응답이에요
    return text ? JSON.parse(text) : null;
  }

  /* ---------- 올리기·받기 ---------- */
  async function push() {
    clearTimeout(timer); timer = null;
    if (!synced) return false;
    const t = await token();
    if (!t) return false;
    const uid = jwt(t).sub;
    const cur = currentUser();
    const data = store.get();
    if (!uid || !cur || cur.id !== uid || !data || data.owner !== uid) return false;
    const seq = saveSeq;
    try {
      state = "saving"; render();
      await api("suhak_progress?on_conflict=user_id", {
        method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ user_id: uid, data })
      }, t);
      pushedSeq = Math.max(pushedSeq, seq);
      if (currentUser()) { state = "saved"; render(); }
      return true;
    } catch {
      if (currentUser()) { state = "error"; render(); }
      return false;
    }
  }
  const pushSoon = () => { clearTimeout(timer); timer = setTimeout(push, 800); };
  async function pull() {
    if (pulling) return;
    const startUser = currentUser();
    if (!startUser || !startUser.id) return;
    const reqUid = startUser.id;
    const curData = store.get();
    if (!curData || curData.owner !== reqUid) return;
    pulling = true;
    try {
      state = "saving"; render();
      const t = await token();
      if (!t) { state = ""; render(); return; }
      if (jwt(t).sub !== reqUid) return;
      const rows = await api("suhak_progress?select=data", {}, t);
      const nowUser = currentUser();
      const nowData = store.get();
      if (!nowUser || nowUser.id !== reqUid || !nowData || nowData.owner !== reqUid) return;
      if (rows && rows[0]) store.merge(rows[0].data);
      synced = true;
      pulling = false;
      await push();
    } catch {
      synced = false;
      if (currentUser()) { state = "error"; render(); }
    } finally {
      pulling = false;
    }
  }
  store.onSave(() => {
    if (!currentUser() || loggingOut) return;
    saveSeq++;
    if (!synced) {
      if (!pulling) pull();
    } else {
      pushSoon();
    }
  });

  /* ---------- 화면 ---------- */
  function render() {
    const s = sessGet();
    if (!s) { acct.innerHTML = `<button type="button" class="btn line sm" id="loginOpen">구글 로그인</button>`; return; }
    const u = jwt(s.access_token), meta = u.user_metadata || {};
    const name = meta.full_name || meta.name || (u.email || "").split("@")[0] || "나";
    const tip = { saving: "올리는 중…", saved: "진도를 저장했어요", error: "저장하지 못했어요. 잠시 뒤 다시 해 볼게요." }[state] || "로그인했어요";
    acct.innerHTML = `<span class="who" title="${tip}">${state === "error" ? "⚠️" : state === "saving" ? "⏳" : "☁️"} ${name.replace(/[<>&"]/g, "")}님</span><button type="button" class="btn line sm" id="logoutBtn">로그아웃</button>`;
  }
  function currentUser() {
    const s = sessGet();
    if (!s || !s.access_token) return null;
    const u = jwt(s.access_token);
    if (!u || !u.sub) return null;
    const meta = u.user_metadata || {};
    const name = meta.full_name || meta.name || (u.email || "").split("@")[0] || "나";
    return { id: u.sub, name };
  }
  // 나이 확인: 만 14세 미만은 로그인하지 않고 공부해요. 고른 것은 저장하지 않고, 창을 열 때마다 새로 물어요.
  function checkAge() {
    const age = dlg.querySelector("[name=age]:checked")?.value;
    $("#loginGo").disabled = age !== "over";
    $("#ageUnder").hidden = age !== "under";
    $("#loginClose").textContent = age === "under" ? "공부하러 가기" : "닫기";
  }
  dlg.addEventListener("change", checkAge);
  function openLogin() {
    if (!dlg || dlg.open) return;
    dlg.querySelectorAll("[name=age]").forEach(r => { r.checked = false; });
    checkAge();
    dlg.showModal();
  }
  function notifyAuth() {
    window.dispatchEvent(new Event("suhak-auth"));
  }
  window.SUHAK_AUTH = { user: currentUser, openLogin };

  acct.addEventListener("click", async e => {
    if (e.target.id === "loginOpen") openLogin();
    if (e.target.id === "logoutBtn") {
      if (loggingOut) return;
      loggingOut = true;
      e.target.disabled = true;
      try {
        const pending = !!timer || saveSeq > pushedSeq;
        clearTimeout(timer); timer = null;
        if (pending && synced) {
          await Promise.race([push(), new Promise(r => setTimeout(r, 3000))]);
        }
        const s = sessGet();
        const t = s && s.access_token;
        synced = false;
        saveSeq = 0;
        pushedSeq = 0;
        sessSet(null);
        state = "";
        if (store && typeof store.logout === "function") store.logout();
        render();
        notifyAuth();
        if (t) fetch(`${SB_URL}/auth/v1/logout`, { method: "POST", headers: { apikey: SB_KEY, Authorization: "Bearer " + t } }).catch(() => {});
      } finally {
        loggingOut = false;
      }
    }
  });
  $("#loginGo").addEventListener("click", () => {
    sessionStorage.setItem("suhak_back", location.hash.startsWith("#/") ? location.hash : "");
    const back = location.origin + location.pathname;
    location.href = `${SB_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(back)}`;
  });
  $("#loginClose").addEventListener("click", () => dlg.close());

  const initUser = currentUser();
  if (initUser && store && typeof store.setUser === "function") store.setUser(initUser.id);
  render();
  notifyAuth();
  if (loginError) { openLogin(); $("#loginMsg").textContent = "로그인하지 못했어요: " + loginError; }
  if (initUser) pull();
})();
