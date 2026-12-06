// thaimap.js: a little map of Thailand with Derek's trip route (used by the status page + the world page).
// Outline: Natural Earth 1:50m (public domain) via the world-atlas package (ISC), simplified into thailand.json.
(function () {
  let outline = null, loading = null;
  window.loadThaiOutline = function () {
    if (outline) return Promise.resolve(outline);
    if (!loading) loading = fetch("thailand.json").then((r) => r.json()).then((o) => (outline = o)).catch(() => (outline = []));
    return loading;
  };
  // route: [{name, emoji, lat, lon}], at: index of where he is now (-1 = a plan, drawn dashed), w: width in px
  window.thaiMap = function (route, at, w) {
    const x0 = 97.2, x1 = 105.8, y0 = 5.4, y1 = 20.6, k = Math.cos((13 * Math.PI) / 180), S = 20;
    const W = (x1 - x0) * k * S, H = (y1 - y0) * S;
    const X = (lon) => ((lon - x0) * k * S).toFixed(1), Y = (lat) => ((y1 - lat) * S).toFixed(1);
    let s = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="width:${w || 140}px;height:auto;display:block;flex:none" aria-label="Map of Thailand">`;
    s += `<rect width="100%" height="100%" fill="#bfe3f5" rx="12"/>`;
    for (const ring of outline || []) s += `<path d="M${ring.map(([lo, la]) => X(lo) + "," + Y(la)).join("L")}Z" fill="#f2e3b3" stroke="#a5875a" stroke-width="1.2"/>`;
    if (route && route.length) {
      const pts = route.map((r) => X(r.lon) + "," + Y(r.lat)).join(" ");
      s += `<polyline points="${pts}" fill="none" stroke="#d0453a" stroke-width="2.5" stroke-linejoin="round"${at < 0 ? ' stroke-dasharray="5 4"' : ""}/>`;
      route.forEach((r, i) => {
        const now = i === at, past = at >= 0 && i < at;
        if (now) s += `<circle cx="${X(r.lon)}" cy="${Y(r.lat)}" r="13" fill="#e8762b" opacity=".35"><animate attributeName="r" values="8;15;8" dur="1.6s" repeatCount="indefinite"/></circle>`;
        s += `<circle cx="${X(r.lon)}" cy="${Y(r.lat)}" r="${now ? 8 : 7}" fill="${now ? "#e8762b" : past ? "#d0453a" : "#fff"}" stroke="#d0453a" stroke-width="2"/>`;
        s += `<text x="${X(r.lon)}" y="${(+Y(r.lat) + 3.5).toFixed(1)}" font-size="10" font-weight="700" text-anchor="middle" fill="${now || past ? "#fff" : "#d0453a"}" font-family="system-ui">${i + 1}</text>`;
      });
    }
    return s + "</svg>";
  };
})();
