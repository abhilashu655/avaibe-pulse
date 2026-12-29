/* Avaibe Pulse: shared top bar + role-based menu. Loaded by every module. */
(function () {
  const FULL = ["abhilash@avaibe.com", "director@avaibe.com"], HR = ["sujit@avaibe.com"];
  const ITEMS = [
    { k: "home", t: "Home", href: "/", roles: ["full", "hr"] },
    { k: "team", t: "Team", href: "/team/#overview", roles: ["full", "hr"] },
    { k: "improve", t: "Improve", href: "/team/#improve", roles: ["full", "hr"] },
    { k: "attendance", t: "Attendance", href: "/attendance/#live", roles: ["full", "hr"] },
    { k: "leave", t: "Leave", href: "/attendance/#leave", roles: ["full", "hr"] },
    { k: "security", t: "Security", href: "/security/", roles: ["full"] },
    { k: "academy", t: "Academy", href: "/academy/", roles: ["full", "hr", "staff"] }
  ];
  const path = location.pathname, hash = location.hash;
  const cur = () => path === "/" || path === "/index.html" ? "home"
    : path.startsWith("/team") ? (location.hash === "#improve" ? "improve" : "team")
    : path.startsWith("/attendance") ? (location.hash === "#leave" ? "leave" : "attendance")
    : path.startsWith("/security") ? "security" : path.startsWith("/academy") ? "academy" : "";
  const css = document.createElement("style");
  css.textContent = `
    #pulsebar{position:sticky;top:0;z-index:1000;height:48px;display:flex;align-items:center;gap:18px;padding:0 24px;background:#07050b;color:#fff;font:600 13.5px Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;border-bottom:1px solid rgba(255,255,255,.08)}
    #pulsebar .pb{display:flex;align-items:center;gap:9px;font-weight:800;font-size:16px;letter-spacing:-.02em;color:#fff;text-decoration:none}
    #pulsebar .pb i{width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#8000ff,#c06bff);display:grid;place-items:center;font-style:normal;font-size:12px;box-shadow:0 0 0 0 rgba(160,64,255,.6);animation:pbp 2.4s infinite}
    #pulsebar .pb small{color:#cdb6ff;font-weight:650;font-size:12.5px}
    #pulsebar nav{display:flex;gap:2px;overflow-x:auto}
    #pulsebar nav a{color:#bdb5cc;text-decoration:none;padding:6px 11px;border-radius:8px;white-space:nowrap;transition:background .15s,color .15s}
    #pulsebar nav a:hover{color:#fff;background:rgba(255,255,255,.06)} #pulsebar nav a.on{color:#fff;background:rgba(160,64,255,.28)}
    #pulsebar .pu{margin-left:auto;font-size:12px;color:#9e96ae;white-space:nowrap}
    @keyframes pbp{0%{box-shadow:0 0 0 0 rgba(160,64,255,.55)}70%{box-shadow:0 0 0 8px rgba(160,64,255,0)}100%{box-shadow:0 0 0 0 rgba(160,64,255,0)}}
    body > header, body > header.top, body > .top{top:48px !important}
    body > header .brand small, body > header .brand h1 + small{opacity:.85}
    body.pulse-home > header{display:none !important}
    @media (max-width:760px){#pulsebar{padding:0 12px;gap:10px}#pulsebar .pb small,#pulsebar .pu{display:none}}`;
  document.head.appendChild(css);
  const bar = document.createElement("div");
  bar.id = "pulsebar";
  bar.innerHTML = `<a class="pb" href="/"><i>◉</i>avaibe<small>Pulse</small></a><nav id="pulsenav"></nav><span class="pu" id="pulseuser"></span>`;
  document.body.prepend(bar);
  if (cur() === "home") document.body.classList.add("pulse-home");
  function draw(user) {
    const u = (user || "").toLowerCase();
    const role = FULL.includes(u) ? "full" : HR.includes(u) ? "hr" : u ? "staff" : null;
    const vis = role ? ITEMS.filter((i) => i.roles.includes(role)) : ITEMS.filter((i) => i.k === "academy" || i.k === "home");
    document.getElementById("pulsenav").innerHTML = vis.map((i) => `<a href="${i.href}" class="${i.k === cur() ? "on" : ""}">${i.t}</a>`).join("");
    document.getElementById("pulseuser").textContent = u;
    if (role === "staff" && cur() !== "academy") location.replace("/academy/");
  }
  function who() { try { return (typeof pca !== "undefined" && pca.getActiveAccount && pca.getActiveAccount()?.username) || ""; } catch { return ""; } }
  draw(who());
  let n = 0; const t = setInterval(() => { const u = who(); if (u || ++n > 120) { clearInterval(t); draw(u); } }, 500);
  window.addEventListener("hashchange", () => draw(who()));
})();
