/* Avaibe Pulse: shared sidebar, theme and role-based menu. Loaded by every module. */
(function () {
  const FULL = ["abhilash@avaibe.com", "director@avaibe.com"], HR = ["sujit@avaibe.com"];
  const ITEMS = [
    { k: "home", t: "Today", href: "/", roles: ["full", "hr"], ic: "M4 12h4l3-8 4 16 3-8h2" },
    { g: "Work" },
    { k: "team", t: "Team", href: "/team/#overview", roles: ["full", "hr"], ic: "M4 19V9m6 10V5m6 14v-7m4 7H2" },
    { k: "improve", t: "Improve", href: "/team/#improve", roles: ["full", "hr"], ic: "M4 17l6-6 4 4 6-8M14 7h6v6" },
    { g: "People" },
    { k: "attendance", t: "Attendance", href: "/attendance/#live", roles: ["full", "hr"], ic: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" },
    { k: "leave", t: "Leave", href: "/attendance/#leave", roles: ["full", "hr"], ic: "M7 3v3m10-3v3M4 9h16M5 6h14v14H5z" },
    { k: "academy", t: "Academy", href: "/academy/", roles: ["full", "hr", "staff"], ic: "M3 9l9-5 9 5-9 5-9-5zm4 2.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5" },
    { g: "Protection" },
    { k: "security", t: "Security", href: "/security/", roles: ["full"], ic: "M12 3l8 3v6c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V6l8-3z" }
  ];
  const path = location.pathname;
  const mod = path === "/" || path === "/index.html" ? "home" : path.startsWith("/team") ? "team" : path.startsWith("/attendance") ? "attendance" : path.startsWith("/security") ? "security" : path.startsWith("/academy") ? "academy" : "";
  const cur = () => mod === "team" ? (location.hash === "#improve" ? "improve" : "team") : mod === "attendance" ? (location.hash === "#leave" ? "leave" : "attendance") : mod;
  document.documentElement.classList.add("pulse", "pm-" + mod);
  // font
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap";
  document.head.appendChild(f);
  const t = document.createElement("link"); t.rel = "stylesheet"; t.href = "/pulse-theme.css?v=2"; document.head.appendChild(t);
  const bar = document.createElement("aside");
  bar.id = "pulseside";
  bar.innerHTML = `<a class="ps-brand" href="/"><i></i>avaibe <span>Pulse</span></a><nav id="pulsenav" aria-label="Pulse"></nav>
    <div class="ps-me"><span class="ps-av" id="pulseav">·</span><span id="pulseuser"></span><button type="button" class="ps-mail" data-newmail title="Write an email" hidden>✉</button></div>`;
  document.body.prepend(bar);
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function draw(user) {
    const u = (user || "").toLowerCase();
    const role = FULL.includes(u) ? "full" : HR.includes(u) ? "hr" : u ? "staff" : null;
    const vis = ITEMS.filter((i) => i.g || (role ? i.roles.includes(role) : i.k === "academy" || i.k === "home"));
    const out = vis.filter((i, n) => !i.g || (vis[n + 1] && !vis[n + 1].g)); // drop empty groups
    const badges = window.PULSE_BADGES || {};
    document.getElementById("pulsenav").innerHTML = out.map((i) => i.g ? `<div class="ps-grp">${i.g}</div>`
      : `<a href="${i.href}" class="${i.k === cur() ? "on" : ""}" ${i.k === cur() ? 'aria-current="page"' : ""}>${svg(i.ic)}<span>${i.t}</span>${badges[i.k] ? `<b>${badges[i.k]}</b>` : ""}</a>`).join("");
    const wsl = document.querySelector('#pulsenav a[href="/"] span'); if (wsl && role === "full") wsl.textContent = "Workspace";
    const name = (typeof pca !== "undefined" && pca.getActiveAccount?.()?.name) || u.split("@")[0] || "";
    document.getElementById("pulseuser").textContent = name;
    document.getElementById("pulseav").textContent = (name || "·").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase() || "·";
    const m = bar.querySelector(".ps-mail"); if (m) m.hidden = !(role === "full" || role === "hr") || typeof openCompose !== "function";
    if (role === "staff" && mod !== "academy") location.replace("/academy/");
  }
  window.pulseRedraw = () => draw(who());
  function who() { try { return (typeof pca !== "undefined" && pca.getActiveAccount && pca.getActiveAccount()?.username) || ""; } catch { return ""; } }
  draw(who());
  let n = 0; const iv = setInterval(() => { const u = who(); if (u || ++n > 120) { clearInterval(iv); draw(u); } }, 500);
  window.addEventListener("hashchange", () => draw(who()));
})();
