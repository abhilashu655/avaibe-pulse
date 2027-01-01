/* Avaibe Pulse: shared sidebar, theme and role-based menu. Loaded by every module. */
(function () {
  /* ---- access: who may open which section (edited in Team → Settings → Access) ---- */
  const ROLES = {
    admin: ["home", "team", "followups", "improve", "attendance", "leave", "academy", "security", "settings"],
    manager: ["home", "team", "followups", "improve", "attendance", "leave", "academy"],
    hr: ["home", "attendance", "leave", "academy"],
    staff: ["academy"],
    none: [],
  };
  const DEFAULT_ACCESS = { admins: ["abhilash@avaibe.com", "sujit@avaibe.com", "director@avaibe.com"], people: {}, defaultRole: "staff" };
  const SITE = { host: "avaibe1.sharepoint.com", path: "/sites/AvaibeInsights", library: "Insights", file: "pulse-access.json" };
  let ACCESS = null; try { ACCESS = JSON.parse(localStorage.getItem("pulse.access") || "null"); } catch {}
  function permsFor(email) {
    const a = ACCESS || DEFAULT_ACCESS, e = (email || "").toLowerCase(), p = a.people?.[e];
    if (p) return { role: p.role, sections: p.sections || ROLES[p.role] || [] };
    if ((a.admins || DEFAULT_ACCESS.admins).includes(e)) return { role: "admin", sections: ROLES.admin };
    const d = a.defaultRole || "staff"; return { role: d, sections: ROLES[d] || [] };
  }
  window.PULSE_ROLES = ROLES;
  window.pulseAccess = () => { const u = who(); return { email: u.toLowerCase(), ...permsFor(u), can(k) { return this.sections.includes(k); }, data: ACCESS || DEFAULT_ACCESS }; };
  async function loadAccess() {
    try {
      if (typeof pca === "undefined" || !pca.getActiveAccount?.()) return;
      const tk = (await pca.acquireTokenSilent({ scopes: ["Sites.ReadWrite.All"], account: pca.getActiveAccount() })).accessToken, H = { Authorization: "Bearer " + tk };
      const site = await fetch(`https://graph.microsoft.com/v1.0/sites/${SITE.host}:${SITE.path}`, { headers: H }); if (!site.ok) throw site.status;
      const sid = (await site.json()).id, drives = await (await fetch(`https://graph.microsoft.com/v1.0/sites/${sid}/drives`, { headers: H })).json();
      const drv = (drives.value || []).find((d) => d.name === SITE.library) || (drives.value || [])[0];
      const r = await fetch(`https://graph.microsoft.com/v1.0/drives/${drv.id}/root:/${SITE.file}:/content`, { headers: H });
      ACCESS = r.ok ? await r.json() : r.status === 404 ? DEFAULT_ACCESS : null;
      window.PULSE_ACCESS_DRIVE = drv.id;
    } catch (e) { ACCESS = null; } // no access to the site: built-in defaults apply (everyone not listed = Academy only)
    try { if (ACCESS) localStorage.setItem("pulse.access", JSON.stringify(ACCESS)); else localStorage.removeItem("pulse.access"); } catch {}
    draw(who()); document.dispatchEvent(new Event("pulse-access"));
  }
  window.pulseAccessReload = (data) => { if (data) { ACCESS = data; try { localStorage.setItem("pulse.access", JSON.stringify(data)); } catch {} draw(who()); document.dispatchEvent(new Event("pulse-access")); } else loadAccess(); };
  const ITEMS = [
    { k: "home", t: "Today", href: "/", roles: ["home"], ic: "M4 12h4l3-8 4 16 3-8h2" },
    { g: "Work" },
    { k: "team", t: "Team", href: "/team/#overview", roles: ["team"], ic: "M4 19V9m6 10V5m6 14v-7m4 7H2" },
    { k: "improve", t: "Improve", href: "/team/#improve", roles: ["improve"], ic: "M4 17l6-6 4 4 6-8M14 7h6v6" },
    { g: "People" },
    { k: "attendance", t: "Attendance", href: "/attendance/#live", roles: ["attendance"], ic: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" },
    { k: "leave", t: "Leave", href: "/attendance/#leave", roles: ["leave"], ic: "M7 3v3m10-3v3M4 9h16M5 6h14v14H5z" },
    { k: "academy", t: "Academy", href: "/academy/", roles: ["academy"], ic: "M3 9l9-5 9 5-9 5-9-5zm4 2.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5" },
    { k: "performance", t: "Performance", href: "/team/#performance", roles: ["settings"], adminOnly: true, ic: "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6" },
    { g: "Protection" },
    { k: "security", t: "Security", href: "/security/", roles: ["security"], ic: "M12 3l8 3v6c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V6l8-3z" }
  ];
  const path = location.pathname;
  const mod = path === "/" || path === "/index.html" ? "home" : path.startsWith("/team") ? "team" : path.startsWith("/attendance") ? "attendance" : path.startsWith("/security") ? "security" : path.startsWith("/academy") ? "academy" : "";
  const cur = () => mod === "team" ? (location.hash === "#improve" ? "improve" : location.hash === "#performance" ? "performance" : "team") : mod === "attendance" ? (location.hash === "#leave" ? "leave" : "attendance") : mod;
  document.documentElement.classList.add("pulse", "pm-" + mod);
  // font
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap";
  document.head.appendChild(f);
  const t = document.createElement("link"); t.rel = "stylesheet"; t.href = "/pulse-theme.css?v=4"; document.head.appendChild(t);
  const bar = document.createElement("aside");
  bar.id = "pulseside";
  bar.innerHTML = `<a class="ps-brand" href="/"><i><em></em></i>avaibe <span>Pulse</span><svg class="ps-ecg" viewBox="0 0 40 14" aria-hidden="true"><path class="base" d="M0 8h11l2-3 2 3h2l2.5-7 3 12 2.5-8 2 3h12"/><path class="blip" d="M0 8h11l2-3 2 3h2l2.5-7 3 12 2.5-8 2 3h12"/></svg></a><nav id="pulsenav" aria-label="Pulse"></nav>
    <div class="ps-me"><span class="ps-av" id="pulseav">·</span><span id="pulseuser"></span><button type="button" class="ps-mail" data-newmail title="Write an email" hidden>✉</button></div>`;
  document.body.prepend(bar);
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function draw(user) {
    const u = (user || "").toLowerCase();
    const pm = u ? permsFor(u) : null, can = (k) => pm ? pm.sections.includes(k) : k === "academy";
    const vis = ITEMS.filter((i) => i.g || (i.adminOnly ? pm?.role === "admin" : i.roles.some(can)));
    const out = vis.filter((i, n) => !i.g || (vis[n + 1] && !vis[n + 1].g)); // drop empty groups
    const badges = window.PULSE_BADGES || {};
    document.getElementById("pulsenav").innerHTML = out.map((i) => i.g ? `<div class="ps-grp">${i.g}</div>`
      : `<a href="${i.href}" class="${i.k === cur() ? "on" : ""}" ${i.k === cur() ? 'aria-current="page"' : ""}>${svg(i.ic)}<span>${i.t}</span>${badges[i.k] ? `<b>${badges[i.k]}</b>` : ""}</a>`).join("");
    const wsl = document.querySelector('#pulsenav a[href="/"] span'); if (wsl && pm && ["admin", "manager", "custom"].includes(pm.role)) wsl.textContent = "Workspace";
    const name = (typeof pca !== "undefined" && pca.getActiveAccount?.()?.name) || u.split("@")[0] || "";
    document.getElementById("pulseuser").textContent = name;
    document.getElementById("pulseav").textContent = (name || "·").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase() || "·";
    const m = bar.querySelector(".ps-mail"); if (m) m.hidden = !(can("team") || can("followups")) || typeof openCompose !== "function";
    if (!pm) return;
    // keep people out of sections they aren't allowed into
    const need = mod === "home" ? "home" : mod === "team" ? null : mod; // the team app checks its own tabs
    if (need && !can(need)) {
      const first = ITEMS.find((i) => !i.g && i.roles.some(can));
      if (first) location.replace(first.href); else noAccess(name);
    }
    if (mod === "team" && !["team", "followups", "improve", "settings"].some(can)) { const first = ITEMS.find((i) => !i.g && i.roles.some(can)); if (first) location.replace(first.href); else noAccess(name); }
  }
  function noAccess(name) {
    if (document.getElementById("pulse-noaccess")) return;
    const d = document.createElement("div"); d.id = "pulse-noaccess";
    d.innerHTML = `<div><i></i><h1>You don't have access to Pulse</h1><p>${name ? name.split(" ")[0] + ", your" : "Your"} account isn't set up for Pulse. If you need it, ask Abhilash, Anoop or Sujit to add you.</p><button type="button" onclick="try{pca.logoutRedirect({postLogoutRedirectUri:location.origin+'/'})}catch(e){location.href='/'}">Sign out</button></div>`;
    document.body.appendChild(d);
  }
  window.pulseRedraw = () => draw(who());
  function who() { try { return (typeof pca !== "undefined" && pca.getActiveAccount && pca.getActiveAccount()?.username) || ""; } catch { return ""; } }
  draw(who());
  let n = 0; const iv = setInterval(() => { const u = who(); if (u || ++n > 120) { clearInterval(iv); draw(u); if (u) loadAccess(); } }, 500);
  window.addEventListener("hashchange", () => draw(who()));

  /* ---- motion: the pulse of the company ---- */
  const RM = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const EASE = "cubic-bezier(.2,.7,.2,1)";
  const canAnim = () => !RM.matches && typeof Element.prototype.animate === "function";
  function heartbeat() {
    if (!canAnim()) return;
    const i = bar.querySelector(".ps-brand i"), em = bar.querySelector(".ps-brand i em"), blip = bar.querySelector(".ps-ecg .blip");
    const T = { duration: 2400, iterations: Infinity };
    i && i.animate([{ transform: "scale(1)" }, { transform: "scale(1.16)", offset: .08 }, { transform: "scale(1)", offset: .16 }, { transform: "scale(1.08)", offset: .24 }, { transform: "scale(1)", offset: .34 }, { transform: "scale(1)" }], { ...T, easing: "ease-in-out" });
    em && em.animate([{ transform: "scale(1)", opacity: .5 }, { transform: "scale(2.3)", opacity: 0, offset: .55 }, { transform: "scale(2.3)", opacity: 0 }], { ...T, easing: "ease-out" });
    blip && blip.animate([{ strokeDashoffset: 56 }, { strokeDashoffset: -14, offset: .4 }, { strokeDashoffset: -14 }], { ...T, easing: "linear" });
  }
  function trace() {
    if (!canAnim()) return;
    let s = document.getElementById("pz-trace");
    if (!s) { s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.id = "pz-trace"; s.setAttribute("viewBox", "0 0 1000 22"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<path pathLength="1000" d="M0 14H420l10-6 10 6h14l12-13 14 20 12-15 10 8H1000"/>'; document.body.appendChild(s); }
    const w = bar.getBoundingClientRect(), left = w.width > 0 && w.height > 100 ? w.right : 0;
    const hd = [...document.querySelectorAll("body > header, body > .top")].find((x) => x.offsetParent !== null && getComputedStyle(x).display !== "none");
    const hb = hd ? hd.getBoundingClientRect().bottom : 0;
    s.style.left = left + "px"; s.style.width = Math.max(0, innerWidth - left) + "px"; s.style.top = (hb > 0 && hb < 160 ? hb - 11 : -4) + "px";
    const p = s.querySelector("path"); p.style.strokeDasharray = "1000"; 
    p.animate([{ strokeDashoffset: 1000 }, { strokeDashoffset: 0 }], { duration: 900, easing: "cubic-bezier(.45,0,.2,1)" });
    s.animate([{ opacity: 0 }, { opacity: .9, offset: .08 }, { opacity: .9, offset: .7 }, { opacity: 0 }], { duration: 1300, easing: "linear" });
  }
  function countUp(el) {
    const txt = el.textContent.trim(); if (!/^\d{1,5}$/.test(txt) || +txt < 2) return;
    const to = +txt, t0 = performance.now(), d = 700;
    const step = (t) => { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = String(Math.round(to * e)); if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  }
  function reveal(m) {
    if (!canAnim()) return;
    const h = [...m.querySelectorAll("h1")].find((x) => x.offsetParent !== null) || null;
    if (h && !h.querySelector("*") && h.textContent.trim() && h.textContent.trim().split(/\s+/).length <= 9) {
      h.innerHTML = h.textContent.trim().split(/(\s+)/).map((w) => /^\s+$/.test(w) ? " " : `<span class="pz-w">${w.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`).join("");
      h.querySelectorAll(".pz-w").forEach((w, n) => w.animate([{ opacity: 0, filter: "blur(10px)", transform: "translateY(.22em)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 720, delay: n * 70, easing: EASE, fill: "backwards" }));
    }
    let blocks = [];
    const add = (el) => { if (!el || el === h || el.nodeType !== 1 || el.hidden) return; const cs = getComputedStyle(el); if (cs.position === "fixed" || cs.display === "none") return; blocks.push(el); };
    const walk = (parent, depth) => { for (const c of parent.children) { if (c.classList.contains("ws-split")) { const col = c.querySelector(".ws-col > *"); if (col) walk(col, depth + 1); continue; } if (h && c.contains(h) && c !== h && depth < 3) { walk(c, depth + 1); continue; } add(c); } };
    walk(m, 0);
    blocks.slice(0, 10).forEach((b, n) => b.animate([{ opacity: 0, filter: "blur(6px)", transform: "translateY(10px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 560, delay: 120 + n * 50, easing: EASE, fill: "backwards" }));
    m.querySelectorAll(".pp-strip b, .wsp-facts b, .nt-strip b, .fu-strip b, .card .n, .kpi .n, .stat .n").forEach(countUp);
  }
  let lastRoute = null, queued = false;
  const route = () => location.pathname + location.hash;
  const mainEl = () => [...document.querySelectorAll("main")].find((m) => !m.hidden && m.offsetParent !== null) || null;
  function check() {
    queued = false;
    const r = route(); if (r === lastRoute) return;
    const m = mainEl(); if (!m || (m.innerText || "").trim().length < 120) return;
    lastRoute = r;
    reveal(m); trace();
  }
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(check); } }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", () => { if (!queued) { queued = true; requestAnimationFrame(check); } });
  heartbeat();
})();
