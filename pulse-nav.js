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
  const t = document.createElement("link"); t.rel = "stylesheet"; t.href = "/pulse-theme.css?v=3"; document.head.appendChild(t);
  const bar = document.createElement("aside");
  bar.id = "pulseside";
  bar.innerHTML = `<a class="ps-brand" href="/"><i></i>avaibe <span>Pulse</span></a><nav id="pulsenav" aria-label="Pulse"></nav>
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
})();
