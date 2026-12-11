/* Strategis status dashboard for Upptime.
   Replaces the home page of the status site with the Strategis design.
   Data comes from history/summary.json in this repo (updated by Upptime). */
(function () {
  var OWNER = "strategisadv";
  var REPO = "client-monitoring";
  var BRANCH = "master";
  var RAW = "https://raw.githubusercontent.com/" + OWNER + "/" + REPO + "/" + BRANCH + "/";
  var BASE = "/client-monitoring";
  var SCALE_MS = 3500;

  /* Strategis favicon and tab title on every page of the status site */
  function setFavicon() {
    var href = BASE + "/strategis-favicon.svg";
    Array.prototype.forEach.call(document.querySelectorAll("link[rel~='icon'], link[rel='apple-touch-icon']"), function (l) { l.parentNode.removeChild(l); });
    var icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    icon.href = href;
    document.head.appendChild(icon);
  }
  setFavicon();

  var path = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if (path !== BASE && path !== "") return;
  document.title = "Strategis | Web Monitoring";

  var RANGES = [
    { id: "day", label: "24h", up: "uptimeDay", time: "timeDay", graph: "response-time-day.png", note: "Last 24 hours" },
    { id: "week", label: "7d", up: "uptimeWeek", time: "timeWeek", graph: "response-time-week.png", note: "Last 7 days" },
    { id: "month", label: "30d", up: "uptimeMonth", time: "timeMonth", graph: "response-time-month.png", note: "Last 30 days" },
    { id: "year", label: "1y", up: "uptimeYear", time: "timeYear", graph: "response-time-year.png", note: "Last year" },
    { id: "all", label: "All", up: "uptime", time: "time", graph: "response-time.png", note: "All time" }
  ];
  var range = RANGES[0];
  var data = [];
  var lastChecked = null;
  var attnOpen = false;

  var CSS = [
    "body>*:not(#sd-root){display:none!important}",
    "html,body{margin:0;background:#f2f3f4}",
    "#sd-root{min-height:100vh;font-family:Outfit,system-ui,sans-serif;color:#1c1c19;background-color:#f2f3f4;background-image:linear-gradient(#e3e5e7 1px,transparent 1px),linear-gradient(90deg,#e3e5e7 1px,transparent 1px);background-size:72px 72px}",
    "#sd-root *{box-sizing:border-box}",
    ".sd-mono{font-family:'DM Mono',ui-monospace,monospace}",
    ".sd-eyebrow{font-family:'DM Mono',ui-monospace,monospace;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5c5d57}",
    ".sd-top{background:#e4e6e8;color:#3a3b36;text-align:center;padding:10px 16px}",
    ".sd-wrap{max-width:1280px;margin:0 auto;padding:0 32px}",
    ".sd-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:24px 0}",
    ".sd-logo{display:flex;align-items:baseline;gap:16px}",
    ".sd-word{font-weight:500;font-size:40px;letter-spacing:-.01em;color:#4a4a44;line-height:1}",
    ".sd-e{position:relative}.sd-e svg{position:absolute;left:50%;margin-left:-6px;bottom:-10px}",
    ".sd-btn{display:inline-flex;align-items:center;gap:12px;height:52px;padding:0 6px 0 24px;border:none;border-radius:999px;background:#e4e6e8;color:#1c1c19;font:500 16px Outfit,sans-serif;cursor:pointer}",
    ".sd-btn span{width:40px;height:40px;border-radius:50%;background:#c5d92d;display:inline-flex;align-items:center;justify-content:center}",
    ".sd-main{display:flex;flex-direction:column;gap:24px;padding-bottom:56px}",
    ".sd-hero{background:#e4e6e8;border-radius:28px;padding:32px 36px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px}",
    ".sd-pill{display:inline-flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:#fff;color:#1c1c19}",
    ".sd-dot{width:8px;height:8px;border-radius:50%;display:inline-block}",
    ".sd-hero h1{margin:14px 0 10px;font-weight:500;font-size:48px;line-height:1.05;letter-spacing:-.02em}",
    ".sd-sub{font-size:16px;font-weight:300;color:#5c5d57}",
    ".sd-ranges{display:flex;background:#fff;border-radius:999px;padding:5px;gap:2px}",
    ".sd-ranges button{min-width:56px;height:44px;border:none;border-radius:999px;background:transparent;color:#3a3b36;font:500 14px 'DM Mono',monospace;cursor:pointer}",
    ".sd-ranges button[aria-pressed=true]{background:#c5d92d;color:#1c1c19}",
    ".sd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}",
    ".sd-kpi{background:#fff;border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 30px rgba(28,28,25,.06)}",
    ".sd-kpi.sd-alert{background:#c5d92d;box-shadow:none}.sd-kpi.sd-alert .sd-eyebrow{color:#1c1c19}",
    ".sd-num{font-weight:500;font-size:44px;line-height:1;letter-spacing:-.02em}",
    ".sd-num small{font-size:18px;color:#5c5d57}",
    ".sd-note{font-size:14px;color:#5c5d57}.sd-alert .sd-note{color:#1c1c19}",
    ".sd-card{background:#fff;border-radius:28px;overflow:hidden;box-shadow:0 10px 30px rgba(28,28,25,.06)}",
    ".sd-cardhead{padding:24px 28px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;border-bottom:1px solid #e6e7e3}",
    ".sd-tag{display:inline-flex;align-items:center;gap:8px;padding:6px 10px;background:#f2f3f4;border-radius:6px;color:#4a4a44}",
    ".sd-cardhead h2{margin:10px 0 0;font-weight:500;font-size:30px;line-height:1.1;letter-spacing:-.01em}",
    ".sd-legend{display:flex;gap:18px;flex-wrap:wrap;font-size:14px;color:#4a4a44}",
    ".sd-legend span{display:flex;align-items:center;gap:8px}",
    ".sd-scroll{overflow-x:auto}",
    ".sd-t{border-collapse:separate;border-spacing:0;width:100%;min-width:900px;font-size:15px}",
    ".sd-t th,.sd-t td{border-bottom:1px solid #e6e7e3;padding:16px;text-align:left;vertical-align:middle}",
    ".sd-t thead th{padding:14px 16px;font-weight:500}",
    ".sd-t tr>*:first-child{padding-left:28px}.sd-t tr>*:last-child{padding-right:28px}",
    ".sd-t tbody tr:last-child>*{border-bottom:none}",
    ".sd-t tbody tr:hover>*{background:#f8f9f3}",
    ".sd-t a{color:#1c1c19;text-decoration:none;font-weight:500}.sd-t a:hover{text-decoration:underline}",
    ".sd-web{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#f2f3f4;color:#4a4a44}",
    ".sd-t a.sd-web:hover{background:#c5d92d;color:#1c1c19;text-decoration:none}",
    ".sd-t a.sd-web:focus-visible{outline:2px solid #1c1c19;outline-offset:2px}",
    ".sd-status{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border-radius:999px;font-size:13px;font-weight:500}",
    ".sd-bar{display:flex;align-items:center;gap:12px}",
    ".sd-bar b{width:80px;font-family:'DM Mono',monospace;font-weight:500}",
    ".sd-track{flex:1;height:8px;border-radius:4px;background:#f0f1ee}.sd-fill{height:8px;border-radius:4px}",
    ".sd-graph{display:block;width:160px;height:36px;object-fit:cover;object-position:right center;border-radius:6px}",
    ".sd-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}",
    ".sd-foot a{color:#5c5d57}",
    ".sd-attn{position:relative;display:flex}",
    ".sd-attn>.sd-kpi{flex:1;width:100%;border:none;text-align:left;font:inherit;color:inherit;cursor:pointer}",
    ".sd-attn>.sd-kpi:focus-visible{outline:3px solid #1c1c19;outline-offset:3px}",
    ".sd-more{display:inline-flex;align-items:center;gap:6px;margin-top:4px;font-family:'DM Mono',monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#1c1c19;text-decoration:underline;text-underline-offset:3px}",
    ".sd-pop{display:none;position:absolute;top:100%;right:0;z-index:20;padding-top:10px;width:min(380px,90vw)}",
    ".sd-attn:hover .sd-pop,.sd-attn.sd-open .sd-pop{display:block}",
    ".sd-pop-in{background:#fff;border-radius:20px;padding:20px;box-shadow:0 18px 50px rgba(28,28,25,.18);display:flex;flex-direction:column;gap:14px}",
    ".sd-pop h3{margin:0;font-size:16px;font-weight:600}",
    ".sd-pop ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}",
    ".sd-pop li{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:12px;background:#f6f7f2}",
    ".sd-pop li a{color:#1c1c19;font-weight:600;text-decoration:none}.sd-pop li a:hover{text-decoration:underline}",
    ".sd-why{font-size:14px;color:#3a3b36}",
    ".sd-meta{font-family:'DM Mono',monospace;font-size:12px;color:#5c5d57}",
    "@media (max-width:640px){.sd-wrap{padding:0 16px}.sd-hero{padding:24px}.sd-hero h1{font-size:34px}.sd-word{font-size:30px}}"
  ].join("\n");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function speed(ms) {
    if (ms > 2500) return { fill: "#d64545", text: "#b32d2d" };
    if (ms >= 1000) return { fill: "#e0a526", text: "#8a5a00" };
    return { fill: "#a8bb1c", text: "#5a6610" };
  }
  function statusChip(s) {
    if (s === "down") return '<span class="sd-status" style="background:#fbe9e9;color:#8a1f1f"><span class="sd-dot" style="background:#d64545"></span>Down</span>';
    if (s === "degraded") return '<span class="sd-status" style="background:#fbf0d9;color:#6b4600"><span class="sd-dot" style="background:#e0a526"></span>Degraded</span>';
    return '<span class="sd-status" style="background:#f1f5d2;color:#1c1c19"><span class="sd-dot" style="background:#a8bb1c"></span>Up</span>';
  }
  function why(s) {
    var ms = s[range.time] || 0;
    if (s.status === "down") return "The site is not responding right now.";
    if (s.status === "degraded") return "Upptime marked it as degraded: it is responding, but too slowly.";
    return "Average response is " + fmt(ms) + " ms. That is over the 2.5 s limit, so visitors wait longer than they should.";
  }
  var GLOBE = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z"></path></svg>';
  var TRI = '<svg aria-hidden="true" width="12" height="9" viewBox="0 0 12 9"><polygon points="0,0 12,0 6,9" fill="#c5d92d"></polygon></svg>';

  function render() {
    var root = document.getElementById("sd-root");
    if (!root) return;
    if (document.title !== "Strategis | Web Monitoring") document.title = "Strategis | Web Monitoring";
    var sites = data.slice().sort(function (a, b) { return (b[range.time] || 0) - (a[range.time] || 0); });
    var total = sites.length;
    var down = sites.filter(function (s) { return s.status === "down"; });
    var degraded = sites.filter(function (s) { return s.status === "degraded"; });
    var upCount = total - down.length;
    var avg = total ? Math.round(sites.reduce(function (t, s) { return t + (s[range.time] || 0); }, 0) / total) : 0;
    var upVals = sites.map(function (s) { return parseFloat(s[range.up]) || 0; });
    var overall = total ? (upVals.reduce(function (a, b) { return a + b; }, 0) / total).toFixed(2) + "%" : "–";
    var slow = sites.filter(function (s) { return (s[range.time] || 0) > 2500 || s.status !== "up"; });

    var title, sub, dot;
    if (!total) { title = "Loading status…"; sub = ""; dot = "#c9cac3"; }
    else if (down.length) { title = down.length === 1 ? "1 site is down." : down.length + " sites are down."; sub = down.map(function (s) { return s.name; }).join(", "); dot = "#d64545"; }
    else if (degraded.length) { title = "Some sites are slow."; sub = degraded.map(function (s) { return s.name; }).join(", "); dot = "#e0a526"; }
    else { title = "All systems are operational."; sub = "Every site is responding right now."; dot = "#c5d92d"; }

    var checked = lastChecked ? lastChecked.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "…";

    var rows = sites.map(function (s) {
      var ms = s[range.time] || 0;
      var c = speed(ms);
      var pct = Math.max(2, Math.min(100, Math.round(ms / SCALE_MS * 100)));
      var graph = RAW + "graphs/" + encodeURIComponent(s.slug) + "/" + range.graph;
      return "<tr>" +
        '<th scope="row"><a rel="external" href="' + BASE + "/history/" + esc(s.slug) + '">' + esc(s.name) + "</a></th>" +
        '<td><a class="sd-web" href="' + esc(s.url) + '" target="_blank" rel="external noopener noreferrer" aria-label="Open the ' + esc(s.name) + ' website" title="' + esc(s.url) + '">' + GLOBE + "</a></td>" +
        "<td>" + statusChip(s.status) + "</td>" +
        '<td class="sd-mono" style="text-align:right">' + esc(s[range.up]) + "</td>" +
        '<td><div class="sd-bar"><b style="color:' + c.text + '">' + fmt(ms) + ' ms</b><div class="sd-track"><div class="sd-fill" style="width:' + pct + "%;background:" + c.fill + '"></div></div></div></td>' +
        '<td><img class="sd-graph" alt="" loading="lazy" src="' + graph + '"></td>' +
        "</tr>";
    }).join("");

    root.innerHTML =
      '<div class="sd-top sd-eyebrow" style="color:#3a3b36">Uptime monitoring · Last checked ' + esc(checked) + " · Auto-refresh every 60s</div>" +
      '<div class="sd-wrap">' +
        '<header class="sd-header"><div class="sd-logo"><span class="sd-word">STRAT<span class="sd-e">E' + TRI + "</span>GIS</span>" +
        '<span class="sd-eyebrow">Status</span></div>' +
        '<button type="button" class="sd-btn" id="sd-refresh">Refresh<span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1c1c19" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"></path><polyline points="21 3 21 9 15 9"></polyline></svg></span></button></header>' +
        '<main class="sd-main">' +
          '<section class="sd-hero"><div>' +
            '<span class="sd-pill sd-eyebrow" style="color:#1c1c19"><span class="sd-dot" style="background:' + dot + '"></span>Live · ' + upCount + " of " + total + " sites up</span>" +
            "<h1>" + esc(title) + '</h1><div class="sd-sub">' + esc(sub) + "</div></div>" +
            '<div class="sd-ranges" role="group" aria-label="Time range">' +
              RANGES.map(function (r) { return '<button type="button" data-range="' + r.id + '" aria-pressed="' + (r === range) + '">' + r.label + "</button>"; }).join("") +
            "</div></section>" +
          '<section class="sd-kpis">' +
            '<div class="sd-kpi"><span class="sd-eyebrow">Sites monitored</span><span class="sd-num">' + total + '</span><span class="sd-note">' + (down.length ? down.length + " not responding" : "All responding") + "</span></div>" +
            '<div class="sd-kpi"><span class="sd-eyebrow">Overall uptime</span><span class="sd-num">' + overall + '</span><span class="sd-note">' + range.note + "</span></div>" +
            '<div class="sd-kpi"><span class="sd-eyebrow">Avg response</span><span class="sd-num">' + fmt(avg) + '<small> ms</small></span><span class="sd-note">Across all sites</span></div>' +
            '<div class="sd-attn' + (attnOpen ? " sd-open" : "") + '" id="sd-attn">' +
              '<button type="button" class="sd-kpi' + (slow.length ? " sd-alert" : "") + '" id="sd-attn-btn" aria-expanded="' + attnOpen + '" aria-controls="sd-attn-pop">' +
                '<span class="sd-eyebrow">Needs attention</span><span class="sd-num">' + slow.length + '</span><span class="sd-note">' + (slow.length ? esc(slow.map(function (s) { return s.name; }).join(", ")) : "Nothing right now") + "</span>" +
                '<span class="sd-more">See why ▾</span></button>' +
              '<div class="sd-pop" id="sd-attn-pop" role="region" aria-label="Why these sites need attention"><div class="sd-pop-in">' +
                "<h3>" + (slow.length ? "Why these sites need attention" : "All clear") + "</h3>" +
                (slow.length
                  ? "<ul>" + slow.map(function (s) {
                      return '<li><a rel="external" href="' + BASE + "/history/" + esc(s.slug) + '">' + esc(s.name) + "</a>" +
                        '<span class="sd-why">' + esc(why(s)) + "</span>" +
                        '<span class="sd-meta">Status: ' + esc(s.status) + " · Uptime " + esc(s[range.up]) + " · " + fmt(s[range.time] || 0) + " ms · " + esc(range.note) + "</span></li>";
                    }).join("") + "</ul>"
                  : '<span class="sd-why">Every site is up and responding in under 2.5 seconds.</span>') +
              "</div></div></div>" +
          "</section>" +
          '<section class="sd-card"><div class="sd-cardhead"><div>' +
            '<span class="sd-tag sd-eyebrow">' + TRI + "Live status</span><h2>Every site, slowest first.</h2></div>" +
            '<div class="sd-legend"><span><span class="sd-dot" style="width:12px;height:12px;background:#a8bb1c"></span>Fast · under 1 s</span><span><span class="sd-dot" style="width:12px;height:12px;background:#e0a526"></span>OK · 1 to 2.5 s</span><span><span class="sd-dot" style="width:12px;height:12px;background:#d64545"></span>Slow · over 2.5 s</span></div></div>' +
            '<div class="sd-scroll"><table class="sd-t"><thead><tr>' +
              '<th scope="col" class="sd-eyebrow" style="width:25%">Site</th><th scope="col" class="sd-eyebrow" style="width:8%">Website</th><th scope="col" class="sd-eyebrow" style="width:11%">Status</th><th scope="col" class="sd-eyebrow" style="width:11%;text-align:right">Uptime</th><th scope="col" class="sd-eyebrow" style="width:26%">Avg response</th><th scope="col" class="sd-eyebrow" style="width:19%">Response trend</th>' +
            "</tr></thead><tbody>" + rows + "</tbody></table></div></section>" +
          '<div class="sd-foot sd-eyebrow"><span>Response bars are scaled to 3.5 s</span><a rel="external" href="https://github.com/' + OWNER + "/" + REPO + '">Data from Upptime</a></div>' +
        "</main></div>";

    document.getElementById("sd-refresh").onclick = load;
    document.getElementById("sd-attn-btn").onclick = function (e) {
      e.stopPropagation();
      attnOpen = !attnOpen;
      render();
    };
    Array.prototype.forEach.call(root.querySelectorAll("[data-range]"), function (b) {
      b.onclick = function () {
        range = RANGES.filter(function (r) { return r.id === b.getAttribute("data-range"); })[0] || RANGES[0];
        render();
      };
    });
  }

  function load() {
    fetch(RAW + "history/summary.json?t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (j) { data = Array.isArray(j) ? j : []; lastChecked = new Date(); render(); })
      .catch(function () { lastChecked = new Date(); render(); });
  }

  function start() {
    if (document.getElementById("sd-root")) return;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var root = document.createElement("div");
    root.id = "sd-root";
    document.body.appendChild(root);
    render();
    load();
    setInterval(load, 60000);
    document.addEventListener("click", function (e) {
      var box = document.getElementById("sd-attn");
      if (attnOpen && box && !box.contains(e.target)) { attnOpen = false; render(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && attnOpen) { attnOpen = false; render(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
