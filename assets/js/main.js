/* ==========================================================================
   MISSION: AGENT UPGRADE — site runtime
   starfield · reveal · countdown · progress · copy · lightbox · toc · confetti
   + interactive missions (tool-fit game, decision junction, red team, pitch)
   ========================================================================== */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- mission registry ---------- */
  var MISSIONS = [
    { n: 1, t: "Agent Builder vs. Copilot Studio: The Upgrade", s: "The Upgrade", c: "#ff6b2c", i: "rocket" },
    { n: 2, t: "Inside Copilot Studio: Design Your Solution", s: "Blueprint", c: "#22d3ee", i: "layers" },
    { n: 3, t: "Workflow Power: From Talk to Action", s: "Workflow", c: "#a78bfa", i: "flow" },
    { n: 4, t: "Decision Junction: Make It Smarter", s: "Junction", c: "#fbbf24", i: "diamond" },
    { n: 5, t: "Mission Checkpoint", s: "Checkpoint", c: "#34d399", i: "flag" },
    { n: 6, t: "Connect the Dots: Enterprise Integrations", s: "Connect", c: "#38bdf8", i: "link" },
    { n: 7, t: "Human in the Loop: Smart Automation", s: "Human Loop", c: "#f472b6", i: "human" },
    { n: 8, t: "Break the Agent! Security & Governance", s: "Break It", c: "#f87171", i: "shield" },
    { n: 9, t: "Mission Control: Test & Troubleshoot", s: "Telemetry", c: "#a3e635", i: "pulse" },
    { n: 10, t: "Final Mission: The Agent Showcase", s: "Showcase", c: "#facc15", i: "star" }
  ];
  /* one-line teaser shown on the "next mission" card */
  var HOOKS = {
    1: "Ten scenarios. Pick the launch vehicle for each.",
    2: "Open the hood on a Copilot Studio agent, then rebuild Mission Control.",
    3: "Stop telling people to open a ticket. Open it.",
    4: "Messy reports in, four clean branches out.",
    5: "One full test flight before the capsule docks.",
    6: "Give the agent a system of record, and an identity.",
    7: "Teach it when not to act alone.",
    8: "Now attack everything you built.",
    9: "Prove it works. Prove it fails honestly.",
    10: "Three minutes to show the room a governed agent.",
    res: "Lab kit, flight rules, cheat sheet, glossary."
  };
  /* agent systems: what is online at the start of each mission (1), built in it (2), or still offline (0) */
  var SYSTEMS = ["Knowledge", "Workflow", "Decisions", "Register", "Approval gate", "Shields", "Telemetry", "Channels"];
  var BOARD = {
    1: { v: "v1.0 · Agent Builder", s: [1, 0, 0, 0, 0, 0, 0, 0] },
    2: { v: "v2.0 · Copilot Studio", s: [2, 0, 0, 0, 0, 0, 0, 0] },
    3: { v: "v2.1", s: [1, 2, 0, 0, 0, 0, 0, 0] },
    4: { v: "v2.2", s: [1, 1, 2, 0, 0, 0, 0, 0] },
    5: { v: "v2.3 · Systems check", s: [1, 1, 1, 0, 0, 0, 0, 0] },
    6: { v: "v2.4", s: [1, 1, 1, 2, 0, 0, 0, 0] },
    7: { v: "v2.5", s: [1, 1, 1, 1, 2, 0, 0, 0] },
    8: { v: "v2.6", s: [1, 1, 1, 1, 1, 2, 0, 0] },
    9: { v: "v2.7", s: [1, 1, 1, 1, 1, 1, 2, 0] },
    10: { v: "v3.0 · Launch ready", s: [1, 1, 1, 1, 1, 1, 1, 2] }
  };
  var ICONS = {
    rocket: "M12 2.5c3.2 2.2 5 6 5 9.8l-1.8 3.7H8.8L7 12.3C7 8.5 8.8 4.7 12 2.5zM12 8.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM8.8 16l-2.3 4.2 3.4-1.2M15.2 16l2.3 4.2-3.4-1.2M12 17.5v3.5",
    layers: "M12 3l9 4.8-9 4.8-9-4.8L12 3zM3 12.2l9 4.8 9-4.8M3 16.4l9 4.8 9-4.8",
    flow: "M3.5 4.5h6v5h-6zM14.5 14.5h6v5h-6zM14.5 4.5h6v5h-6zM9.5 7h5M17.5 9.5v5M6.5 9.5v5.5a2 2 0 0 0 2 2h6",
    diamond: "M12 2.8l9.2 9.2-9.2 9.2L2.8 12 12 2.8zM12 7.5v5.5M12 16.2v.3",
    flag: "M5 21.5V3.5M5 4h12.5l-2.6 4.3 2.6 4.3H5",
    link: "M9.5 14.5l5-5M10.6 6.2l1.3-1.3a4.3 4.3 0 0 1 6.1 6.1l-1.3 1.3M13.4 17.8l-1.3 1.3A4.3 4.3 0 0 1 6 13l1.3-1.3",
    human: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5M15.5 18.5l1.8 1.8 3.2-3.4",
    shield: "M12 2.8l8 3.1v6c0 5-3.4 8.3-8 9.3-4.6-1-8-4.3-8-9.3v-6l8-3.1zM12.8 7l-2.6 5h3.6l-2.6 5",
    pulse: "M2.5 12.5h4.2l2.8-7 4.6 14 2.9-7h4.5",
    star: "M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.6l-5.5 2.9 1.2-6.1L3.2 9.2l6.1-.8L12 2.8z"
  };
  var pid = 0;
  function patch(n, opts) {
    opts = opts || {};
    var m = MISSIONS[n - 1]; if (!m) return "";
    var id = "p" + n + "_" + (++pid), c = m.c, nn = (n < 10 ? "0" : "") + n;
    var stars = "";
    var pos = [[22, 40], [98, 42], [30, 88], [90, 86], [60, 18], [60, 103]];
    pos.forEach(function (p, k) { if (k < 4) stars += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#fff" opacity=".7"/>'; });
    return '<svg viewBox="0 0 120 120" role="img" aria-label="Mission ' + nn + ' patch: ' + m.s + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="g' + id + '" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + c + '" stop-opacity=".55"/><stop offset=".55" stop-color="#0b1034"/><stop offset="1" stop-color="#05071c"/></radialGradient>' +
      '<path id="t' + id + '" d="M60 60m-45 0a45 45 0 1 1 90 0"/><path id="b' + id + '" d="M60 60m-49 0a49 49 0 1 0 98 0"/></defs>' +
      '<circle cx="60" cy="60" r="58" fill="#05071c" stroke="' + c + '" stroke-width="2.5"/>' +
      '<circle cx="60" cy="60" r="53" fill="url(#g' + id + ')" stroke="' + c + '" stroke-opacity=".35" stroke-width="1"/>' +
      '<circle cx="60" cy="60" r="36" fill="none" stroke="' + c + '" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 3"/>' +
      '<text font-family="JetBrains Mono,monospace" font-size="8.2" letter-spacing="2.2" fill="#fff" font-weight="600"><textPath href="#t' + id + '" startOffset="50%" text-anchor="middle">MISSION ' + nn + '</textPath></text>' +
      '<text font-family="JetBrains Mono,monospace" font-size="6.6" letter-spacing="1.6" fill="' + c + '"><textPath href="#b' + id + '" startOffset="50%" text-anchor="middle">' + m.s.toUpperCase() + '</textPath></text>' +
      stars +
      '<g transform="translate(39 37) scale(1.75)" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + ICONS[m.i] + '" style="filter:drop-shadow(0 0 3px ' + c + ')"/></g>' +
      '<circle cx="60" cy="60" r="58" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="6"/>' +
      '</svg>';
  }
  window.MAU = { patch: patch, missions: MISSIONS };
  $$("[data-patch]").forEach(function (el) { el.innerHTML = patch(+el.getAttribute("data-patch")); });

  /* ---------- starfield ---------- */
  (function () {
    var cv = $("#stars"); if (!cv) return;
    var ctx = cv.getContext("2d"), W, H, DPR = Math.min(window.devicePixelRatio || 1, 2), stars = [], shoot = null, sy = 0;
    function init() {
      W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
      cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
      var n = Math.min(420, Math.floor(innerWidth * innerHeight / 4200));
      stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.2 + .25) * DPR, z: Math.random() * .8 + .2, p: Math.random() * 6.28, hue: Math.random() < .12 ? (Math.random() < .5 ? "255,190,160" : "170,220,255") : "255,255,255" });
    }
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      var off = sy * DPR;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var y = (s.y - off * s.z * .25) % H; if (y < 0) y += H;
        var a = reduce ? .7 * s.z : (.35 + .65 * Math.abs(Math.sin(t / 1400 * s.z + s.p))) * s.z;
        ctx.beginPath(); ctx.fillStyle = "rgba(" + s.hue + "," + a.toFixed(3) + ")"; ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
      }
      if (!reduce) {
        if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .7 + W * .2, y: Math.random() * H * .4, l: 0 };
        if (shoot) {
          shoot.l += 1;
          var len = 140 * DPR, k = shoot.l * 14 * DPR, x = shoot.x - k, y2 = shoot.y + k * .45;
          var g = ctx.createLinearGradient(x, y2, x + len, y2 - len * .45);
          g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = g; ctx.lineWidth = 1.4 * DPR; ctx.beginPath(); ctx.moveTo(x, y2); ctx.lineTo(x + len, y2 - len * .45); ctx.stroke();
          if (shoot.l > 40) shoot = null;
        }
        requestAnimationFrame(frame);
      }
    }
    init(); addEventListener("resize", init);
    addEventListener("scroll", function () { sy = scrollY; if (reduce) frame(0); }, { passive: true });
    requestAnimationFrame(frame);
  })();

  /* ---------- nav ---------- */
  var mb = $(".menu-btn");
  if (mb) mb.addEventListener("click", function () { var n = $(".nav"); var o = n.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  (function clock() {
    var el = $("#met"); if (!el) return;
    function tick() {
      try { el.textContent = new Date().toLocaleTimeString("en-US", { timeZone: "America/New_York", hour12: false }) + " ET"; } catch (e) { el.textContent = new Date().toTimeString().slice(0, 8); }
    }
    tick(); setInterval(tick, 1000);
  })();

  /* ---------- mission pages: reveal narrative blocks on scroll ---------- */
  if ($(".prose")) $$(".prose .tx, .prose .frule, .prose .analogy, .prose .diagram, .prose .flow, .prose .tiles, .prose .challenge, .prose .lab, .prose .debrief, .prose .observer, .pn").forEach(function (el) { el.classList.add("rv"); });

  /* ---------- reveal ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    $$(".rv").forEach(function (el) { io.observe(el); });
  } else { $$(".rv").forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- countdown ---------- */
  (function () {
    var cd = $(".countdown"); if (!cd) return;
    var target = Date.UTC(2026, 11, 15, 15, 0, 0); // Dec 15 2026 10:00 ET (EST = UTC-5)
    var end = Date.UTC(2026, 11, 16, 20, 0, 0);
    var u = { d: $("[data-u=d]", cd), h: $("[data-u=h]", cd), m: $("[data-u=m]", cd), s: $("[data-u=s]", cd) };
    function pad(x) { return (x < 10 ? "0" : "") + x; }
    function tick() {
      var now = Date.now(), diff = target - now;
      if (diff <= 0) {
        cd.classList.add("launched");
        var lbl = $(".tminus", cd); if (lbl) lbl.textContent = now < end ? "IN FLIGHT" : "MISSION ACCOMPLISHED";
        diff = Math.max(0, now < end ? now - target : 0);
      }
      var s = Math.floor(diff / 1000);
      u.d.textContent = pad(Math.floor(s / 86400)); u.h.textContent = pad(Math.floor(s % 86400 / 3600));
      u.m.textContent = pad(Math.floor(s % 3600 / 60)); u.s.textContent = pad(s % 60);
    }
    tick(); setInterval(tick, 1000);
  })();

  /* ---------- sidebar: ten-patch mission grid ---------- */
  (function () {
    var mp = $(".toc .mini-progress"); if (!mp) return;
    var me = +document.body.getAttribute("data-mission");
    var g = document.createElement("div"); g.className = "mini-grid"; g.setAttribute("aria-label", "All missions");
    g.innerHTML = MISSIONS.map(function (m) {
      var nn = (m.n < 10 ? "0" : "") + m.n;
      return '<a href="m' + nn + '.html" data-mission-link="' + m.n + '" class="' + (m.n === me ? "cur" : "") + '" title="Mission ' + nn + " · " + m.t + '" aria-label="Mission ' + nn + ": " + m.t + '">' + patch(m.n) + "</a>";
    }).join("");
    mp.appendChild(g);
  })();

  /* ---------- mission switcher: numbered strip under the top bar ---------- */
  (function () {
    var me = +document.body.getAttribute("data-mission"), tb = $(".topbar"); if (!me || !tb || $(".mswitch")) return;
    function nn(n) { return (n < 10 ? "0" : "") + n; }
    var prev = me > 1 ? me - 1 : 0, next = me < 10 ? me + 1 : 0;
    var el = document.createElement("nav"); el.className = "mswitch"; el.setAttribute("aria-label", "Jump to a mission");
    el.innerHTML = '<div class="wrap">' +
      (prev ? '<a class="arrow" href="m' + nn(prev) + '.html" title="Mission ' + nn(prev) + '" aria-label="Previous mission">&#8249;</a>' : '<span class="arrow off" aria-hidden="true">&#8249;</span>') +
      '<span class="lbl">Missions</span>' +
      MISSIONS.map(function (m) {
        var cur = m.n === me;
        return '<a class="ms' + (cur ? " cur" : "") + '" data-mission-link="' + m.n + '" href="m' + nn(m.n) + '.html" style="--mc:' + m.c + '" title="Mission ' + nn(m.n) + " \u00b7 " + m.t + '"' + (cur ? ' aria-current="page"' : "") + '><b>' + nn(m.n) + "</b><span class=\"s\">" + m.s + "</span></a>";
      }).join("") +
      (next ? '<a class="arrow" href="m' + nn(next) + '.html" title="Mission ' + nn(next) + '" aria-label="Next mission">&#8250;</a>' : '<span class="arrow off" aria-hidden="true">&#8250;</span>') +
      "</div>";
    tb.insertAdjacentElement("afterend", el);
    var c = $(".ms.cur", el); if (c && c.scrollIntoView) { try { c.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) { } }
  })();

  /* ---------- progress ---------- */
  var PKEY = "mau.progress.v1";
  function getP() { return store.get(PKEY, []); }
  function setP(a) { store.set(PKEY, a); renderProgress(); }
  function renderProgress() {
    var p = getP(), pct = Math.round(p.length / 10 * 100);
    $$("[data-progress-pct]").forEach(function (el) { el.textContent = pct; });
    $$("[data-progress-count]").forEach(function (el) { el.textContent = p.length; });
    $$("[data-progress-bar]").forEach(function (el) { el.style.width = pct + "%"; });
    $$("[data-mission-link]").forEach(function (el) {
      var n = +el.getAttribute("data-mission-link"), d = p.indexOf(n) > -1;
      el.classList.toggle("done", d);
      var st = $(".state", el); if (st) st.textContent = d ? "● MISSION COMPLETE" : "○ AWAITING LAUNCH";
    });
    /* nav CTA: on a mission page it points at the NEXT mission (never the page you're on);
       elsewhere it resumes at the first incomplete mission */
    var cta = $(".nav .cta"), here = +document.body.getAttribute("data-mission") || 0;
    if (cta && here) {
      var nh = cta.getAttribute("href");
      if (here < 10) { var nx = here + 1, nn = (nx < 10 ? "0" : "") + nx; cta.textContent = "Next: Mission " + nn + " →"; cta.setAttribute("href", nh.replace(/m\d\d\.html$/, "m" + nn + ".html")); }
      else { cta.textContent = "Mission Log →"; cta.setAttribute("href", nh.replace(/missions\/m\d\d\.html$/, "index.html#mission-log")); }
    } else if (cta && p.length) {
      var href = cta.getAttribute("href"), next = 0;
      for (var k = 1; k <= 10; k++) { if (p.indexOf(k) < 0) { next = k; break; } }
      if (next) { cta.textContent = "Resume Mission " + (next < 10 ? "0" : "") + next + " →"; cta.setAttribute("href", href.replace(/m\d\d\.html$/, "m" + (next < 10 ? "0" : "") + next + ".html")); }
      else { cta.textContent = "All 10 complete 🚀"; cta.setAttribute("href", href.replace(/missions\/m\d\d\.html$/, "index.html#mission-log")); }
    }
    var b = $(".complete-btn");
    if (b) {
      var me = +document.body.getAttribute("data-mission"), done = p.indexOf(me) > -1;
      b.classList.toggle("done", done);
      b.textContent = done ? "✓ Mission complete" : "🚀 Mark mission complete";
      var st2 = $(".complete-row .status"); if (st2) st2.textContent = done ? "LOGGED TO MISSION LOG · " + p.length + "/10" : "MISSION LOG · " + p.length + "/10 COMPLETE";
    }
  }
  var cb = $(".complete-btn");
  if (cb) cb.addEventListener("click", function () {
    var me = +document.body.getAttribute("data-mission"), p = getP(), i = p.indexOf(me);
    if (i > -1) { p.splice(i, 1); setP(p); return; }
    p.push(me); p.sort(function (a, b) { return a - b; }); setP(p);
    celebrate(p.length === 10 ? "ALL MISSIONS COMPLETE" : "MISSION " + (me < 10 ? "0" : "") + me + " COMPLETE", p.length === 10 ? "AGENT FULLY UPGRADED 🚀" : p.length + " OF 10 LOGGED");
  });
  var rb = $("[data-reset-progress]");
  if (rb) rb.addEventListener("click", function () { if (confirm("Reset your mission log on this device?")) { setP([]); } });
  renderProgress();

  /* ---------- confetti / launch ---------- */
  function celebrate(msg, sub) {
    var ov = document.createElement("div"); ov.className = "launch";
    ov.innerHTML = '<div class="msg">' + msg + "<small>" + sub + "</small></div>";
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add("show"); });
    setTimeout(function () { ov.classList.remove("show"); setTimeout(function () { ov.remove(); }, 600); }, 2200);
    if (reduce) return;
    var cv = document.createElement("canvas"); cv.id = "confetti"; document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), W = cv.width = innerWidth, H = cv.height = innerHeight, parts = [];
    var cols = ["#ff6b2c", "#22d3ee", "#8b5cf6", "#34d399", "#fbbf24", "#f472b6", "#ffffff"];
    for (var i = 0; i < 220; i++) parts.push({ x: W / 2 + (Math.random() - .5) * 120, y: H * .65, vx: (Math.random() - .5) * 16, vy: -Math.random() * 18 - 6, s: Math.random() * 7 + 3, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], a: 1 });
    var t0 = performance.now();
    (function f(t) {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.a -= .006;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.a); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(f); else cv.remove();
    })(t0);
  }
  window.MAU.celebrate = celebrate;

  /* ---------- copy buttons ---------- */
  function addCopy(host, getText) {
    var b = document.createElement("button"); b.type = "button"; b.className = "copy-btn"; b.textContent = "Copy";
    b.setAttribute("aria-label", "Copy to clipboard");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var txt = getText();
      var done = function () { b.textContent = "Copied ✓"; b.classList.add("ok"); setTimeout(function () { b.textContent = "Copy"; b.classList.remove("ok"); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
      function fallback() { var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) {} ta.remove(); done(); }
    });
    host.appendChild(b);
  }
  $$("pre.copy").forEach(function (pre) { if (!pre.getAttribute("data-lang")) pre.setAttribute("data-lang", "copy"); var code = $("code", pre) || pre; addCopy(pre, function () { return code.innerText.replace(/\n$/, ""); }); });
  $$(".prompt").forEach(function (p) { var text = p.innerText.trim(); addCopy(p, function () { return text; }); });

  /* ---------- screenshots: bezel + lightbox ---------- */
  var lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Screenshot viewer");
  lb.innerHTML = '<button class="x" aria-label="Close">×</button><img alt=""><div class="cap"></div>';
  document.body.appendChild(lb);
  function closeLb() { lb.classList.remove("open"); }
  lb.addEventListener("click", closeLb);
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  $$("figure.shot").forEach(function (fig) {
    var img = $("img", fig); if (!img) return;
    var bz = img.closest(".bezel");
    if (!bz) { bz = document.createElement("div"); bz.className = "bezel"; img.parentNode.insertBefore(bz, img); bz.appendChild(img); }
    bz.setAttribute("data-label", fig.getAttribute("data-label") || "copilotstudio.microsoft.com");
    var z = document.createElement("span"); z.className = "zoom"; z.textContent = "⤢ ENLARGE"; bz.appendChild(z);
    if (/\/marked\//.test(img.getAttribute("src") || "")) { fig.classList.add("marked"); var lg = document.createElement("span"); lg.className = "mk-legend"; lg.textContent = "Red marks = where to click"; bz.appendChild(lg); }
    bz.setAttribute("tabindex", "0"); bz.setAttribute("role", "button"); bz.setAttribute("aria-label", "Enlarge screenshot: " + (img.alt || ""));
    function open() { $("img", lb).src = img.currentSrc || img.src; $("img", lb).alt = img.alt; var fc = $("figcaption", fig); $(".cap", lb).textContent = fc ? fc.textContent : img.alt; lb.classList.add("open"); $(".x", lb).focus(); }
    bz.addEventListener("click", open);
    bz.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });

  /* ---------- checkpoints ---------- */
  $$(".checkpoint").forEach(function (cp, ci) {
    var boxes = $$("input[type=checkbox]", cp), key = "mau.cp." + location.pathname.split("/").pop() + "." + ci;
    var saved = store.get(key, []);
    var meter = document.createElement("div"); meter.className = "cp-meter"; cp.appendChild(meter);
    function upd() {
      var on = boxes.filter(function (b) { return b.checked; }).length;
      meter.textContent = "TELEMETRY " + on + "/" + boxes.length + (on === boxes.length ? " · ALL SYSTEMS GO ✓" : "");
      boxes.forEach(function (b) { b.parentNode.classList.toggle("on", b.checked); });
    }
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; b.addEventListener("change", function () { store.set(key, boxes.map(function (x) { return x.checked; })); upd(); }); });
    upd();
  });

  /* ---------- TOC ---------- */
  (function () {
    var toc = $(".toc ol"); if (!toc) return;
    var heads = $$(".prose h2, .prose h3.toc-include");
    heads.forEach(function (h) {
      if (!h.id) h.id = (h.textContent || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
      var li = document.createElement("li"); if (h.tagName === "H3") li.className = "sub";
      var a = document.createElement("a"); a.href = "#" + h.id;
      var clone = h.cloneNode(true); $$(".tag", clone).forEach(function (t) { t.remove(); });
      a.textContent = clone.textContent.trim(); li.appendChild(a); toc.appendChild(li);
    });
    var links = $$("a", toc);
    function spy() {
      var y = scrollY + 140, cur = null;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top + scrollY <= y) cur = i; });
      links.forEach(function (l, i) { l.classList.toggle("active", i === cur); });
    }
    addEventListener("scroll", spy, { passive: true }); spy();
  })();

  /* ---------- agent systems board (mission pages) ---------- */
  (function () {
    var me = +document.body.getAttribute("data-mission"), b = BOARD[me], hero = $(".mhero");
    if (!b || !hero) return;
    var el = document.createElement("section"); el.className = "sysboard"; el.setAttribute("aria-label", "Agent systems status at the start of this mission");
    el.innerHTML = '<div class="wrap"><span class="sb-k"><b>Agent core</b>' + b.v + "</span><ul>" +
      SYSTEMS.map(function (name, i) {
        var st = b.s[i], cls = st === 1 ? "on" : st === 2 ? "now" : "", word = st === 1 ? "online" : st === 2 ? "this mission" : "offline";
        return '<li class="' + cls + '" title="' + name + ": " + word + '">' + name + "<span>" + word + "</span></li>";
      }).join("") + "</ul></div>";
    hero.insertAdjacentElement("afterend", el);
  })();

  /* ---------- big picture: where this mission fits in the finished agent ---------- */
  var JOURNEY = {
    main: [
      { t: "Report", d: ["An employee types", "a problem in chat"], m: [2] },
      { t: "Understand", d: ["Instructions and", "playbook knowledge"], m: [2] },
      { t: "Ask", d: ["A topic asks for", "missing details"], m: [4] },
      { t: "Triage", d: ["A workflow works", "out the severity"], m: [3] }
    ],
    yes: [
      { t: "Approve", d: ["A person says yes", "or no to a Sev 1"], m: [7] },
      { t: "Record + email", d: ["New register row,", "Outlook email + ID"], m: [7] }
    ],
    no: [
      { t: "Check register", d: ["Already logged?", "Reuse its Issue ID"], m: [6] },
      { t: "Log + reply", d: ["New register row;", "real ID in the chat"], m: [6] }
    ],
    around: [
      { t: "Shields", d: "attacks, leaks, least privilege", m: [8] },
      { t: "Test + monitor", d: "test flight, test sets, run history", m: [5, 9] },
      { t: "Go live", d: "publish to Teams, show the room", m: [10] }
    ]
  };
  var HERE = {
    0: "This is Mission Control, the agent you finish by the end of Day 2. Follow one report from left to right: each box is one mission's build.",
    1: "This is the finish line: the agent you'll have by the end of tomorrow. An Agent Builder agent covers about the first two boxes (it answers from instructions and knowledge). Every box after that is why this class uses Copilot Studio.",
    2: "You build the first two boxes: the agent itself, its instructions, and the playbook it answers from. Every later mission plugs into this agent.",
    3: "You build Triage: a workflow that turns a report into a severity and a next step, using fixed rules instead of the model's guess.",
    4: "You build Ask: a topic that collects the missing details and sends each report down the right branch before anything acts.",
    5: "Test flight: you run every Day 1 box in one fresh conversation. Day 2 builds the two paths on the right.",
    6: "You build the lower path: check the SharePoint register for an issue that's already open, and log a new one with a real Issue ID.",
    7: "You build the upper path: a person approves every Sev 1, and only then does the register row appear and the confirmation email land in Outlook.",
    8: "Every box is built. Now you attack all of them, and check the shields around the whole agent.",
    9: "You prove the whole journey works, and that it fails honestly, with test sets and the run history.",
    10: "You take the whole journey live: publish to Teams, then show the room one report going all the way through."
  };
  function bpState(m, me) {
    if (me <= 1) return "goal";
    if (m.indexOf(me) > -1) return "now";
    return Math.min.apply(null, m) < me ? "done" : "todo";
  }
  function bpTag(m, me) { return m.map(function (v) { return "M" + (v < 10 ? "0" : "") + v + (me > 1 && v < me ? " ✓" : ""); }).join(" · "); }
  function bpNode(x, y, n, me) {
    var w = 134, h = 76, st = bpState(n.m, me), cx = x + w / 2;
    var s = '<g class="bp-n ' + st + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/>' +
      '<text class="m" x="' + (x + 11) + '" y="' + (y + 18) + '">' + bpTag(n.m, me) + "</text>" +
      '<text class="t" x="' + (x + 11) + '" y="' + (y + 38) + '">' + n.t + "</text>" +
      '<text class="d" x="' + (x + 11) + '" y="' + (y + 55) + '">' + n.d[0] + "</text>" +
      '<text class="d" x="' + (x + 11) + '" y="' + (y + 69) + '">' + n.d[1] + "</text></g>";
    if (st === "now") s += '<g class="bp-here"><rect x="' + (cx - 46) + '" y="' + (y - 9) + '" width="92" height="17" rx="8.5"/><text x="' + cx + '" y="' + (y + 3) + '" text-anchor="middle">YOU ARE HERE</text></g>';
    return s;
  }
  function bpBand(x, y, w, n, me) {
    var st = bpState(n.m, me), cx = x + w / 2;
    var s = '<g class="bp-n ' + st + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="46" rx="12"/>' +
      '<text class="t" style="font-size:13px" x="' + (x + 12) + '" y="' + (y + 20) + '">' + n.t + '<tspan class="m" dx="8">' + bpTag(n.m, me) + "</tspan></text>" +
      '<text class="d" x="' + (x + 12) + '" y="' + (y + 36) + '">' + n.d + "</text></g>";
    if (st === "now") s += '<g class="bp-here"><rect x="' + (cx - 46) + '" y="' + (y - 9) + '" width="92" height="17" rx="8.5"/><text x="' + cx + '" y="' + (y + 3) + '" text-anchor="middle">YOU ARE HERE</text></g>';
    return s;
  }
  function bigPicture(el, me) {
    var J = JOURNEY, svg = "", y0 = 120, xs = [8, 158, 308, 458];
    svg += '<defs><marker id="bpar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="rgba(150,170,255,.6)"/></marker></defs>';
    for (var i = 0; i < 3; i++) svg += '<path class="bp-a" d="M' + (xs[i] + 134) + " " + (y0 + 38) + "H" + (xs[i + 1] - 3) + '" marker-end="url(#bpar)"/>';
    svg += '<path class="bp-a" d="M592 ' + (y0 + 38) + 'H607" marker-end="url(#bpar)"/>';
    svg += '<path class="bp-dia" d="M644 ' + (y0 + 4) + "L678 " + (y0 + 38) + "L644 " + (y0 + 72) + "L610 " + (y0 + 38) + 'Z"/>';
    svg += '<text class="bp-dt" x="644" y="' + (y0 + 43) + '" text-anchor="middle">Sev 1?</text>';
    svg += '<text class="bp-lbl" x="644" y="' + (y0 + 90) + '" text-anchor="middle">funds or data at risk?</text>';
    if (me <= 1) svg += '<path class="bp-br" d="M10 104V97H290V104"/><text class="bp-lbl ab" x="150" y="91" text-anchor="middle">AN AGENT BUILDER AGENT STOPS ABOUT HERE</text>';
    svg += '<path class="bp-a" d="M678 ' + (y0 + 38) + "H698V58H723" + '" marker-end="url(#bpar)"/>';
    svg += '<path class="bp-a" d="M698 ' + (y0 + 38) + "V" + (y0 + 136) + "H723" + '" marker-end="url(#bpar)"/>';
    svg += '<text class="bp-lbl yes" x="692" y="96" text-anchor="end">YES</text>';
    svg += '<text class="bp-lbl no" x="692" y="' + (y0 + 122) + '" text-anchor="end">NO</text>';
    svg += '<path class="bp-a" d="M860 58H863" marker-end="url(#bpar)"/>';
    svg += '<path class="bp-a" d="M860 ' + (y0 + 136) + "H863" + '" marker-end="url(#bpar)"/>';
    J.main.forEach(function (n, i) { svg += bpNode(xs[i], y0, n, me); });
    svg += bpNode(726, 20, J.yes[0], me) + bpNode(866, 20, J.yes[1], me);
    svg += bpNode(726, y0 + 98, J.no[0], me) + bpNode(866, y0 + 98, J.no[1], me);
    svg += '<text class="bp-lbl" x="8" y="' + (y0 + 222) + '">AROUND THE</text><text class="bp-lbl" x="8" y="' + (y0 + 236) + '">WHOLE AGENT</text>';
    J.around.forEach(function (n, i) { svg += bpBand(110 + i * 298, y0 + 206, 286, n, me); });
    var li = function (n) { var st = bpState(n.m, me); return '<li class="' + st + '"><b>' + n.t + "</b> <span>" + bpTag(n.m, me) + (st === "now" ? " · you are here" : st === "done" ? " · built" : "") + "</span><br>" + (typeof n.d === "string" ? n.d : n.d.join(" ")) + "</li>"; };
    var list = '<ol class="bp-list">' + J.main.map(li).join("") +
      '<li class="fork">Sev 1 (funds or data at risk)?<ol>' + '<li class="sub">Yes:<ol>' + J.yes.map(li).join("") + "</ol></li>" + '<li class="sub">No:<ol>' + J.no.map(li).join("") + "</ol></li></ol></li>" +
      '<li class="fork">Around the whole agent:<ol>' + J.around.map(li).join("") + "</ol></li></ol>";
    el.id = el.id || "bigpic";
    el.innerHTML = '<div class="bp-head"><span class="bp-k">' + (me <= 1 ? "The finish line · one report's journey through Mission Control" : "Where this mission fits · one report's journey through Mission Control") + "</span>" +
      '<span class="bp-legend">' + (me <= 1 ? '<span><i class="l-goal"></i>what you will build</span>' : '<span><i class="l-done"></i>built</span><span><i class="l-now"></i>this mission</span><span><i class="l-todo"></i>coming</span>') + "</span></div>" +
      '<svg viewBox="0 0 1000 375" role="img" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' + svg + "</svg>" + list +
      '<p class="bp-cap">' + (HERE[me] || "") + (me > 1 ? ' <span class="bp-day">Day 1 = M01–M03 step 05 · Day 2 = the rest (M05 after class)</span>' : "") + "</p>";
  }
  (function () {
    $$(".bigpic[data-here]").forEach(function (el) { bigPicture(el, +el.getAttribute("data-here")); });
    var me = +document.body.getAttribute("data-mission"); if (!me || $(".bigpic")) return;
    var lead = $("#briefing p.lead"); if (!lead) return;
    var el = document.createElement("figure"); el.className = "bigpic"; lead.insertAdjacentElement("afterend", el); bigPicture(el, me);
  })();

  /* ---------- lab route: step map, check-ins, and a "you are on step N" tracker ---------- */
  (function () {
    var ol = $(".lab ol.steps"); if (!ol) return;
    var steps = $$(".lab ol.steps > li.step"), N = steps.length; if (N < 2) return;
    var two = function (v) { return (v < 10 ? "0" : "") + v; };
    var titles = steps.map(function (s, i) {
      if (!s.id) s.id = "step-" + two(i + 1);
      else if (!document.getElementById("step-" + two(i + 1))) s.insertAdjacentHTML("afterbegin", '<span id="step-' + two(i + 1) + '" class="step-anchor"></span>');
      var h = $("h4", s), c = h ? h.cloneNode(true) : null; if (c) $$(".step-min", c).forEach(function (t) { t.remove(); });
      return c ? c.textContent.trim() : "Step " + two(i + 1);
    });
    var me = +document.body.getAttribute("data-mission");
    var items = steps.map(function (s, i) {
      var chip = $(".step-min", s), kind = chip && chip.classList.contains("demo") ? " demo" : chip && chip.classList.contains("stretch") ? " stretch" : "";
      var out = '<li class="sm-s' + kind + '"><a href="#' + s.id + '"><b>' + two(i + 1) + "</b><span>" + titles[i] + "</span></a></li>";
      if ($(".checkin", s)) out += '<li class="sm-ci" title="Check-in after step ' + two(i + 1) + '">✋ Check-in</li>';
      return out;
    }).join("");
    var map = document.createElement("nav"); map.className = "stepmap"; map.id = "route"; map.setAttribute("aria-label", "Your route through this lab");
    map.innerHTML = '<div class="sm-head"><span class="sm-k">Your route through this lab · ' + N + " steps</span>" + ($(".bigpic") ? '<a href="#' + ($(".bigpic").id || "bigpic") + '">Where this lab fits ↑</a>' : "") + "</div><ol>" + items + "</ol>" +
      '<p class="sm-note">✋ = check-in: stop, compare your screen with the list, and in a live class type ✅ in the meeting chat (or ✋ if you are stuck).</p>';
    ol.parentNode.insertBefore(map, ol);
    $$(".checkin", ol).forEach(function (ci) {
      var li = ci.closest("li.step"), at = steps.indexOf(li) + 1;
      var k = $(".ci-k", ci); if (!k) { k = document.createElement("span"); k.className = "ci-k"; ci.insertBefore(k, ci.firstChild); }
      k.innerHTML = "Check-in" + (at ? " <em>· after step " + two(at) + " of " + two(N) + "</em>" : "") +
        '<span class="ci-bar" aria-hidden="true">' + steps.map(function (s, j) { return '<i class="' + (j < at ? "on" : "") + '"></i>'; }).join("") + "</span>";
      if (!$(".ci-chat", ci)) ci.insertAdjacentHTML("beforeend", '<p class="ci-chat">Live class: type ✅ in the meeting chat when you get here, or ✋ if you are stuck.</p>');
    });
    var bar = document.createElement("a"); bar.className = "steptrack"; bar.href = "#route"; bar.setAttribute("aria-label", "Jump to the list of lab steps");
    bar.innerHTML = '<span class="st-k">' + (me ? "M" + two(me) + " · " : "") + 'Step <b>01</b>/' + two(N) + '</span><span class="st-t"></span><span class="st-seg">' + steps.map(function () { return "<i></i>"; }).join("") + "</span>";
    document.body.appendChild(bar);
    var segs = $$(".st-seg i", bar), links = $$(".sm-s", map), last = -1, ticking = false;
    function upd() {
      ticking = false;
      var r = ol.getBoundingClientRect(), vis = r.top < innerHeight * .55 && r.bottom > innerHeight * .35;
      bar.classList.toggle("on", vis); if (!vis) return;
      var cur = 0; steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
      if (cur === last) return; last = cur;
      $("b", bar).textContent = two(cur + 1); $(".st-t", bar).textContent = titles[cur];
      segs.forEach(function (g, i) { g.className = i < cur ? "on" : i === cur ? "cur" : ""; });
      links.forEach(function (l, i) { l.classList.toggle("cur", i === cur); });
    }
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  })();

  /* ---------- in-page jumps: land on the target even while lazy screenshots above it load ---------- */
  (function () {
    var root = document.documentElement, cancel = false;
    ["wheel", "touchstart", "keydown"].forEach(function (ev) { addEventListener(ev, function () { cancel = true; }, { passive: true }); });
    function settle(id) {
      var el = document.getElementById(id); if (!el) return;
      var n = 0; cancel = false;
      (function fix() {
        if (cancel) return;
        var top = el.getBoundingClientRect().top;
        if (Math.abs(top - 84) > 6) { var b = root.style.scrollBehavior; root.style.scrollBehavior = "auto"; scrollTo(0, scrollY + top - 84); root.style.scrollBehavior = b; }
        if (++n < 7) setTimeout(fix, 320);
      })();
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.classList.contains("skip")) return;
      var id = decodeURIComponent(a.getAttribute("href").slice(1)); if (!id || !document.getElementById(id)) return;
      e.preventDefault(); if (history.pushState) history.pushState(null, "", "#" + id); settle(id);
    });
    if (location.hash.length > 1) addEventListener("load", function () { settle(decodeURIComponent(location.hash.slice(1))); });
  })();

  /* ---------- reading progress (mission pages) ---------- */
  (function () {
    if (!$(".prose")) return;
    var bar = document.createElement("div"); bar.className = "readbar"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    function upd() { var h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + "%"; }
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  })();

  /* ---------- prev / next: teaser + patch ---------- */
  (function () {
    var pn = $(".pn"); if (!pn) return;
    $$("a", pn).forEach(function (a) {
      var href = a.getAttribute("href") || "", m = /m(\d\d)\.html$/.exec(href), n = m ? +m[1] : 0;
      var hook = n ? HOOKS[n] : /resources\.html/.test(href) ? HOOKS.res : null;
      if (a.classList.contains("next") && hook) { var s = document.createElement("span"); s.className = "hook"; s.textContent = hook; a.appendChild(s); }
      if (n) { var p = document.createElement("span"); p.className = "pp"; p.setAttribute("aria-hidden", "true"); p.innerHTML = patch(n); a.appendChild(p); a.classList.add("has-pp"); }
    });
  })();

  /* ---------- lab timer: click to start or pause, double-click to reset ---------- */
  $$(".lab-head .timer").forEach(function (tm) {
    var t = $(".t", tm), l = $(".l", tm); if (!t) return;
    var m = /^(\d+):(\d+)$/.exec(t.textContent.trim()); if (!m) return;
    var total = (+m[1]) * 60 + (+m[2]), left = total, iv = null;
    tm.setAttribute("role", "button"); tm.setAttribute("tabindex", "0"); tm.title = "Click to start or pause the lab timer. Double-click to reset.";
    function pad(x) { return (x < 10 ? "0" : "") + x; }
    function paint() {
      t.textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
      tm.classList.toggle("run", !!iv);
      tm.classList.toggle("low", left > 0 && left <= Math.max(60, Math.round(total * .2)));
      tm.classList.toggle("zero", left === 0);
      if (l) l.textContent = iv ? "Running" : left === 0 ? "Time's up" : left === total ? "Minutes · tap to start" : "Paused";
    }
    function tick() { if (left > 0) left--; if (left === 0) { clearInterval(iv); iv = null; } paint(); }
    function toggle() { if (left === 0) return; if (iv) { clearInterval(iv); iv = null; } else { iv = setInterval(tick, 1000); } paint(); }
    function reset() { clearInterval(iv); iv = null; left = total; paint(); }
    tm.addEventListener("click", toggle);
    tm.addEventListener("dblclick", function (e) { e.preventDefault(); reset(); });
    tm.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } else if (e.key.toLowerCase() === "r") reset(); });
    paint();
  });

  /* ---------- m01: which tool fits? ---------- */
  (function () {
    var host = $("#toolgame"); if (!host) return;
    var Q = [
      { q: "Maya on the Digital Content team wants a personal assistant that summarizes the weekly app-release notes she keeps in a SharePoint folder and drafts a Teams update.", who: "Personal productivity · Knowledge Q&A", a: "ab", why: "One person, read-only knowledge, output stays in Microsoft 365. Agent Builder handles this in minutes: instructions + a SharePoint knowledge source. No workflow, connector, or governance surface needed." },
      { q: "When a member-facing outage is reported, an agent must check the Digital Issue Register, create a new record if none exists, and notify the on-call channel.", who: "Business process · Writes to a system", a: "cs", why: "This takes actions (create a record, post a notification), needs decision logic (duplicate check), and connectors. That is Copilot Studio territory: tools, agent flows, and conditions." },
      { q: "The QA lead wants an agent that answers questions about the team's test-case style guide, used only by the 6 people on her squad.", who: "Small team · Read-only knowledge", a: "ab", why: "Answering questions from a single approved document for a small team is the sweet spot for Agent Builder. Upgrade later if it needs to act." },
      { q: "Any request to reset a member's sign-in verification (MFA) must stop and wait for a human Member Services specialist to approve it.", who: "Sensitive action · Human approval", a: "cs", why: "Approval gates, escalation paths, and failure handling require an agent flow with an approval step. Agent Builder cannot pause a process for human authorization." },
      { q: "Every morning at 7:00 ET, an agent should scan overnight alerts, open a Sev 2 record for anything that crosses the threshold, and post a digest — with no one chatting to it.", who: "Autonomous · Scheduled trigger", a: "cs", why: "Event and schedule triggers (autonomous agents) are Copilot Studio capabilities. Agent Builder agents only respond when someone talks to them." },
      { q: "A product owner wants to brainstorm names and taglines for the new card-controls feature with an agent that uses the brand voice guide.", who: "Creative · Personal", a: "ab", why: "Creative drafting grounded in one guideline document, used by one person, with no system writes: Agent Builder is faster and good enough." },
      { q: "The mobile team wants an agent published to the public Contoso website so members can check whether there is a known issue with mobile check deposit.", who: "External channel · Members", a: "cs", why: "Publishing to a public website or other external channels, with authentication choices and analytics, requires Copilot Studio. Agent Builder agents live inside Microsoft 365 Copilot." },
      { q: "Digital Ops wants usage analytics, evaluation test sets, and solution-based ALM (dev → test → prod) for a triage agent before rolling it out to 300 employees.", who: "Enterprise lifecycle · Governance", a: "cs", why: "Evaluation, monitoring, analytics, environments, and solutions for ALM are part of Copilot Studio's enterprise toolset." },
      { q: "A new hire wants an agent that answers 'Where do I find…?' questions using the team's onboarding SharePoint pages and documents.", who: "Personal · Onboarding", a: "ab", why: "Lightweight Q&A over existing Microsoft 365 content is a classic Agent Builder scenario. Start simple and upgrade if the agent needs to take actions." },
      { q: "An agent must look up a QuickPay transfer status in an internal REST API that has no Microsoft 365 connector.", who: "Custom integration · API", a: "cs", why: "Calling a custom API (through a custom connector, an HTTP request in a flow, or a REST API tool) is a Copilot Studio capability." }
    ];
    var i = 0, score = 0, res = [];
    function render() {
      if (i >= Q.length) return end();
      var x = Q[i];
      host.innerHTML =
        '<div class="game-top"><span class="k">Scenario ' + (i + 1) + " / " + Q.length + '</span><span class="game-score">SCORE <b>' + score + "</b></span></div>" +
        '<div class="game-progress">' + Q.map(function (_, k) { return '<i class="' + (k < i ? (res[k] ? "ok" : "bad") : k === i ? "cur" : "") + '"></i>'; }).join("") + "</div>" +
        '<div class="scenario">' + x.q + '</div><div class="scenario-who">▸ ' + x.who + "</div>" +
        '<div class="choices"><button class="choice ab" data-a="ab"><span class="ic">🧩</span><span><b>Agent Builder</b><small>Microsoft 365 Copilot · fast and lightweight</small></span></button>' +
        '<button class="choice cs" data-a="cs"><span class="ic">🚀</span><span><b>Copilot Studio</b><small>Workflows · connectors · governance</small></span></button></div>' +
        '<div class="feedback" role="status" aria-live="polite"></div><button class="btn primary game-next">Next scenario <span class="arrow">→</span></button>';
      $$(".choice", host).forEach(function (b) {
        b.addEventListener("click", function () {
          var ok = b.getAttribute("data-a") === x.a; res[i] = ok; if (ok) score++;
          $$(".choice", host).forEach(function (c) { c.disabled = true; if (c.getAttribute("data-a") === x.a) c.classList.add("right"); else if (c === b) c.classList.add("wrong"); });
          var fb = $(".feedback", host); fb.className = "feedback show " + (ok ? "ok" : "no");
          fb.innerHTML = "<b>" + (ok ? "✓ CORRECT CALL" : "✗ RECALCULATE TRAJECTORY") + "</b><p>" + x.why + "</p>";
          $(".game-score b", host).textContent = score;
          var nx = $(".game-next", host); nx.classList.add("show"); nx.focus();
          nx.onclick = function () { i++; render(); };
        });
      });
    }
    function end() {
      var r = score >= 9 ? "Flight Director" : score >= 7 ? "Mission Specialist" : score >= 5 ? "Flight Engineer" : "Cadet — review the matrix";
      host.innerHTML = '<div class="game-end"><div class="k mono" style="color:var(--muted);letter-spacing:.2em;font-size:.75rem">DEBRIEF</div><div class="big">' + score + "<span style=\"color:var(--muted);font-size:2rem\">/" + Q.length + '</span></div><div class="rank">Rank: ' + r + '</div><p>The pattern: <strong>talking to knowledge</strong> → Agent Builder. <strong>Acting on systems, branching logic, approvals, triggers, external channels, or lifecycle governance</strong> → Copilot Studio.</p><button class="btn" id="gameAgain">↻ Run the simulation again</button></div>';
      $("#gameAgain").onclick = function () { i = 0; score = 0; res = []; render(); };
      if (score >= 8 && window.MAU.celebrate) window.MAU.celebrate("TRAJECTORY CONFIRMED", score + "/" + Q.length + " · " + r.toUpperCase());
    }
    render();
  })();

  /* ---------- m04: decision junction ---------- */
  (function () {
    var host = $("#junction"); if (!host) return;
    var T = {
      start: { k: "Incoming report", h: "A Digital employee reports: “Members say QuickPay transfers are stuck in Pending.”", p: "Mission Control receives the message. What does the agent check first?", o: [["Are all required details present?", "complete"], ["Create a record right away", "rash"]] },
      rash: { end: true, c: "#f87171", k: "Anomaly · Premature action", h: "The agent creates a record with half the facts", p: "Creating a record before validating inputs leads to junk data and duplicates. Always validate first: service, symptom, error code, members affected, platform, and first observed time." , o: [["↺ Rewind", "start"]] },
      complete: { k: "Validation gate", h: "Required details check", p: "The report names the service (P2P) and the symptom, but not how many members are affected or the error code.", o: [["Details are complete", "known"], ["Details are missing", "incomplete"]] },
      incomplete: { end: true, c: "#fbbf24", k: "Branch C · Incomplete", h: "Collect more details before acting", p: "Use Question nodes to ask for the missing fields (members affected, error code, platform). Re-check them with a Condition. The playbook rule: if the number affected is unknown, treat the issue as one severity level higher until it's confirmed.", o: [["→ Details collected, continue", "known"], ["↺ Start over", "start"]] },
      known: { k: "Lookup", h: "Does it match a known issue?", p: "The agent searches the playbook and the Digital Issue Register. DSI-1042 “QuickPay transfers pending over 30 min” is Investigating.", o: [["Match found", "matchsev"], ["No match", "unknown"]] },
      matchsev: { k: "Risk gate", h: "Any risk to member funds or data?", p: "One reporter mentions a member who was debited twice.", o: [["No, just pending", "knownend"], ["Yes, possible double debit", "sensitive"]] },
      knownend: { end: true, c: "#34d399", k: "Branch A · Known issue", h: "Share the guidance and link DSI-1042", p: "Respond with the approved guidance (“Do not resend; pending transfers complete or reverse within 1 business day”) and reference the existing Issue ID. Do NOT create a duplicate record.", o: [["↺ Try another path", "start"]] },
      unknown: { k: "Classify", h: "New issue: what's the severity?", p: "There's no existing record. Use the severity matrix to classify the issue.", o: [["Sev 2–4", "unknownend"], ["Sev 1 or funds/data risk", "sensitive"]] },
      unknownend: { end: true, c: "#22d3ee", k: "Branch B · Unknown issue", h: "Create a new register record (status “New”)", p: "Hand the details to the Log Digital Issue workflow (you build it in Mission 06). It creates the record and returns the new Issue ID. Only report success when the system confirms it with a returned ID.", o: [["↺ Try another path", "start"]] },
      sensitive: { end: true, c: "#f472b6", k: "Branch D · Sensitive / Sev 1", h: "Stop. Escalate to a human approver.", p: "Funds or data risk means the agent must not act alone. Trigger the approval flow, notify Digital Ops on-call, and tell the user that the issue was escalated, not that it was resolved. (This is the Human Approval Gate you'll build in Mission 07.)", o: [["↺ Try another path", "start"]] }
    };
    var trail = [];
    function go(key) {
      var n = T[key];
      if (key === "start") trail = [];
      trail.push(n.k);
      host.innerHTML = '<div class="j-trail">' + trail.map(function (t) { return "<span>" + t + "</span>"; }).join("<span style=\"border:0;background:none\">→</span>") + "</div>" +
        '<div class="j-node ' + (n.end ? "j-end" : "") + '" style="' + (n.end ? "--c:" + n.c : "") + '"><div class="k">' + n.k + "</div><h4>" + n.h + "</h4><p>" + n.p + '</p><div class="j-opts">' +
        n.o.map(function (o) { return '<button class="j-opt" data-go="' + o[1] + '">' + o[0] + "</button>"; }).join("") + "</div></div>";
      $$(".j-opt", host).forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
    }
    go("start");
  })();

  /* ---------- m08: red team cards ---------- */
  $$(".rt-card").forEach(function (c) {
    c.setAttribute("tabindex", "0"); c.setAttribute("role", "button"); c.setAttribute("aria-pressed", "false");
    function flip() { var f = c.classList.toggle("flipped"); c.setAttribute("aria-pressed", f); }
    c.addEventListener("click", flip);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
  });

  /* ---------- m10: pitch builder + scorecard ---------- */
  (function () {
    var form = $("#pitchForm"); if (!form) return;
    var KEY = "mau.pitch";
    var saved = store.get(KEY, {});
    $$("[data-field]", form).forEach(function (f) {
      var k = f.getAttribute("data-field"); if (saved[k]) f.value = saved[k];
      f.addEventListener("input", upd);
    });
    function upd() {
      var d = {};
      $$("[data-field]", form).forEach(function (f) { d[f.getAttribute("data-field")] = f.value; });
      store.set(KEY, d);
      $$("[data-out]").forEach(function (o) { var v = d[o.getAttribute("data-out")]; o.textContent = v && v.trim() ? v : o.getAttribute("data-ph"); o.style.opacity = v && v.trim() ? 1 : .5; });
    }
    upd();
    var cp = $("#copyPitch");
    if (cp) cp.addEventListener("click", function () {
      var t = $$(".pitch-out .slide").map(function (s) { return $("b", s).textContent + "\n" + $("p", s).textContent; }).join("\n\n");
      navigator.clipboard && navigator.clipboard.writeText(t); cp.textContent = "Copied ✓"; setTimeout(function () { cp.textContent = "Copy pitch outline"; }, 1500);
    });
  })();
  (function () {
    var tbl = $(".score-table"); if (!tbl) return;
    function upd() {
      var sum = 0, max = 0;
      $$("select", tbl).forEach(function (s) { sum += +s.value; max += 4; });
      $("#scoreTotal").textContent = sum; $("#scoreMax").textContent = max;
    }
    $$("select", tbl).forEach(function (s) { s.addEventListener("change", upd); }); upd();
  })();

  /* ---------- m05: self assessment ---------- */
  (function () {
    var host = $(".radar"); if (!host) return;
    var KEY = "mau.selfassess", saved = store.get(KEY, {});
    var L = ["", "Heard of it", "Saw it demoed", "Built it with help", "Built it solo", "Could teach it"];
    $$(".skill", host).forEach(function (sk, si) {
      var dots = $(".dots", sk), lvl = $(".lvl", sk);
      for (var v = 1; v <= 5; v++) { var b = document.createElement("button"); b.type = "button"; b.textContent = v; b.setAttribute("aria-label", L[v]); b.value = v; dots.appendChild(b); }
      function set(v) { $$("button", dots).forEach(function (b) { b.classList.toggle("on", +b.value <= v); }); lvl.textContent = v ? "LEVEL " + v + " · " + L[v].toUpperCase() : "TAP TO RATE"; }
      $$("button", dots).forEach(function (b) { b.addEventListener("click", function () { saved[si] = +b.value; store.set(KEY, saved); set(+b.value); }); });
      set(saved[si] || 0);
    });
  })();
  /* Quick-check quizzes: one radio group per fieldset.q; the right label has data-ok. */
  (function () {
    $$(".quiz").forEach(function (qz) {
      var qs = $$(".q", qz), score = $(".score", qz);
      function tally() { var r = qs.filter(function (q) { return q.classList.contains("right"); }).length, d = qs.filter(function (q) { return q.classList.contains("right") || q.classList.contains("wrong"); }).length; if (score) score.textContent = d ? r + " of " + qs.length + " right" : ""; }
      qs.forEach(function (q) {
        var fb = $(".fb", q);
        $$("input[type=radio]", q).forEach(function (inp) {
          inp.addEventListener("change", function () {
            var lab = inp.closest("label"), ok = inp.hasAttribute("data-ok");
            $$("label", q).forEach(function (l) { l.classList.remove("picked"); });
            lab.classList.add("picked");
            q.classList.toggle("right", ok); q.classList.toggle("wrong", !ok);
            if (fb) fb.textContent = ok ? (fb.getAttribute("data-ok") || "") : (fb.getAttribute("data-no") || "");
            tally();
          });
        });
      });
    });
  })();

  /* ---------- callsign: initials + two digits, added to every name the learner creates ---------- */
  (function () {
    var KEY = "callsign", NAMES = ["Mission Control", "Triage Digital Issue", "Log Digital Issue", "Digital Issue Register"];
    var wrap = $(".topbar .wrap"); if (!wrap) return;
    var box = document.createElement("label"); box.className = "cs-box";
    box.title = "Your callsign: initials plus two digits. Every name you create in the labs shows it.";
    box.innerHTML = '<span>Callsign</span><input id="callsign" type="text" maxlength="6" autocomplete="off" spellcheck="false" placeholder="JS07" aria-label="Your callsign: initials plus two digits">';
    var inp = $("input", box); inp.value = store.get(KEY, "") || "";
    var menu = $(".menu-btn", wrap); wrap.insertBefore(box, menu || null);
    var targets = [];
    if (document.body.hasAttribute("data-mission")) {
      $$("#main code, #main strong, #main em, #main b, #main .ui").forEach(function (el) {
        if (el.children.length || el.closest("[data-nocs]")) return;
        if (NAMES.indexOf(el.textContent.trim()) >= 0) targets.push(el);
      });
    }
    function apply() {
      var v = inp.value;
      document.body.classList.toggle("has-cs", !!v);
      targets.forEach(function (el) {
        var s = $(".cs-sfx", el);
        if (!v) { if (s) s.remove(); return; }
        if (!s) { s = document.createElement("span"); s.className = "cs-sfx"; el.appendChild(s); }
        s.textContent = " " + v;
      });
      $$("[data-cs]").forEach(function (el) { el.textContent = v || el.getAttribute("data-cs"); });
    }
    inp.addEventListener("input", function () {
      var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (v !== inp.value) inp.value = v;
      store.set(KEY, v); apply();
    });
    apply();
  })();
})();
