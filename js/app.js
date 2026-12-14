(() => {
  /* decide lite mode early: ?lite=1|0 overrides, else heuristics, then a short frame-rate probe */
  (() => {
    const de = document.documentElement;
    const q = (location.search.match(/[?&]lite=([01])/) || [])[1];
    let saved = null;
    try {
      saved = localStorage.getItem("avin-lite");
    } catch (e) {}
    function set(v) {
      de.classList.toggle("lite", !!v);
    }
    if (q) {
      try {
        localStorage.setItem("avin-lite", q);
      } catch (e) {}
      set(q === "1");
      return;
    }
    if (saved === "0" || saved === "1") {
      set(saved === "1");
      return;
    }
    const weak =
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      (window.matchMedia &&
        (matchMedia("(prefers-reduced-motion:reduce)").matches ||
          (matchMedia("(pointer:coarse)").matches && innerWidth < 820)));
    if (weak) {
      set(true);
      return;
    }
    let n = 0;
    let sum = 0;
    let last = 0;
    function tick(t) {
      if (last) {
        sum += t - last;
        n++;
      }
      last = t;
      if (n < 40) requestAnimationFrame(tick);
      else if (sum / n > 26) set(true);
    }
    setTimeout(() => {
      requestAnimationFrame(tick);
    }, 1200);
  })();
  const $ = (s, r) => (r || document).querySelector(s);
  const fa = (n, d) => {
    const a = Math.abs(n);
    let mx = d == null ? 1 : d;
    if (a > 0 && a < 10) mx = Math.max(mx, a >= 1 ? 2 : 3);
    return Number(n).toLocaleString("fa-IR", {
      minimumFractionDigits: d || 0,
      maximumFractionDigits: mx,
    });
  };
  const pd = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const en = (x) =>
    String(x)
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .replace(/[٬،]/g, ",")
      .replace(/٫/g, ".");
  const amt = (a) => {
    const v = Math.abs(a);
    return (
      (a > 0 ? "+" : "−") +
      v.toLocaleString("fa-IR", { maximumFractionDigits: v < 1 ? 3 : 2 })
    );
  };
  const DAY = 864e5;
  const r4 = (v) => Math.round(v * 1e4) / 1e4;
  const r6 = (v) => Math.round(v * 1e6) / 1e6;
  function g2j(gy, gm, gd) {
    const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = gm > 2 ? gy + 1 : gy;
    let days =
      355666 +
      365 * gy +
      ~~((jy + 3) / 4) -
      ~~((jy + 99) / 100) +
      ~~((jy + 399) / 400) +
      gd +
      gdm[gm - 1];
    jy = -1595 + 33 * ~~(days / 12053);
    days %= 12053;
    jy += 4 * ~~(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += ~~((days - 1) / 365);
      days = (days - 1) % 365;
    }
    const jm = days < 186 ? 1 + ~~(days / 31) : 7 + ~~((days - 186) / 30);
    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return [jy, jm, jd];
  }
  function j2g(jy, jm, jd) {
    jy += 1595;
    let days =
      -355668 +
      365 * jy +
      ~~(jy / 33) * 8 +
      ~~(((jy % 33) + 3) / 4) +
      jd +
      (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    let gy = 400 * ~~(days / 146097);
    days %= 146097;
    if (days > 36524) {
      gy += 100 * ~~(--days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }
    gy += 4 * ~~(days / 1461);
    days %= 1461;
    if (days > 365) {
      gy += ~~((days - 1) / 365);
      days = (days - 1) % 365;
    }
    let gd = days + 1;
    const sal = [
      0,
      31,
      (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ];
    let gm;
    for (gm = 0; gm < 13 && gd > sal[gm]; gm++) gd -= sal[gm];
    return [gy, gm, gd];
  }
  function jParts(ts) {
    const d = new Date(ts);
    const j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return { y: j[0], m: j[1], d: j[2] };
  }
  function sod(t) {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function jKey(ts) {
    const p = jParts(ts);
    return p.y * 12 + p.m - 1;
  }
  function parseDate(s) {
    const m = /(\d{4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/.exec(en(s));
    if (!m) return null;
    const y = +m[1];
    const mo = +m[2];
    const d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    let g;
    if (y >= 1300 && y <= 1500) {
      if (mo > 6 && d > 30) return null;
      g = j2g(y, mo, d);
    } else if (y >= 1900 && y <= 2200) g = [y, mo, d];
    else return null;
    const dt = new Date(g[0], g[1] - 1, g[2], 12, 0, 0);
    return isNaN(dt.getTime()) ? null : dt.getTime();
  }
  function fmtDate(ts) {
    const diff = Math.round((sod(Date.now()) - sod(ts)) / DAY);
    if (diff === 0) return "امروز";
    if (diff === 1) return "دیروز";
    if (diff > 1 && diff <= 14) return `${pd(diff)} روز پیش`;
    const p = jParts(ts);
    return `${pd(p.d)} ${MONTHS[p.m - 1]} ${pd(p.y)}`;
  }
  function txDate(t) {
    return t.d || fmtDate(t.ts);
  }

  /* ---------- icons ---------- */
  const I = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
    pie: '<path d="M21 12A9 9 0 1112 3v9z"/><path d="M15 3.5A9 9 0 0120.5 9H15z"/>',
    doc: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="M8 12.5l3 3 5-6"/>',
    pend: '<circle cx="12" cy="12" r="10"/><path d="M12 7v5l3 2"/>',
    fail: '<circle cx="12" cy="12" r="10"/><path d="M9 9l6 6M15 9l-6 6"/>',
    cloud: '<path d="M7 18a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 18z"/>',
    wallet:
      '<path d="M3 7a2 2 0 012-2h13v4"/><path d="M3 7v11a2 2 0 002 2h15a1 1 0 001-1V10a1 1 0 00-1-1H5a2 2 0 01-2-2z"/><circle cx="17" cy="14.5" r="1.2"/>',
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
    mega: '<path d="M3 11v3a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>',
    brief:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
  };
  const svg = (k, extra) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra || ""}>${I[k]}</svg>`;

  /* ---------- data (میلیون تومان) ---------- */
  const MONTHS = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];
  let DATA = {
    7: {
      labels: [
        "شنبه",
        "یکشنبه",
        "دوشنبه",
        "سه‌شنبه",
        "چهارشنبه",
        "پنجشنبه",
        "جمعه",
      ],
      inc: [6.2, 8.1, 5.4, 9.8, 7.3, 10.4, 8.9],
      exp: [4.1, 5.2, 6.8, 4.9, 5.6, 7.1, 5.3],
      dInc: 6.4,
      dExp: 2.8,
      sub: "میلیون تومان · روزانه، ۷ روز گذشته",
    },
    30: {
      labels: [
        "۳ مهر",
        "۶ مهر",
        "۹ مهر",
        "۱۲ مهر",
        "۱۵ مهر",
        "۱۸ مهر",
        "۲۱ مهر",
        "۲۴ مهر",
        "۲۷ مهر",
        "۳۰ مهر",
      ],
      inc: [38, 42, 36, 51, 47, 55, 49, 58, 62, 60],
      exp: [27, 30, 33, 29, 35, 38, 34, 37, 41, 39],
      dInc: 12.1,
      dExp: 5.8,
      sub: "میلیون تومان · هر سه روز، ۳۰ روز گذشته",
    },
    365: {
      labels: MONTHS,
      inc: [142, 150, 138, 165, 172, 168, 181, 176, 190, 198, 187, 214],
      exp: [98, 104, 110, 102, 118, 121, 115, 130, 126, 134, 128, 141],
      dInc: 15.6,
      dExp: 9.4,
      sub: "میلیون تومان · ماهانه، ۱۲ ماه گذشته",
    },
  };
  const CATS = [
    { n: "مسکن و اجاره", p: 41, c: "--s1" },
    { n: "خوراک و خرید", p: 26, c: "--s2" },
    { n: "حمل‌ونقل و نرم‌افزار", p: 19, c: "--s3" },
    { n: "سایر", p: 14, c: "--s4" },
  ];
  let TX = [
    {
      n: "اشتراک سرویس ابری",
      c: "نرم‌افزار",
      d: "امروز ۱۴:۲۰",
      a: -1.2,
      s: "ok",
      i: "cloud",
    },
    {
      n: "واریز قرارداد مشاوره",
      c: "درآمد پروژه",
      d: "امروز ۱۰:۰۵",
      a: 36,
      s: "ok",
      i: "brief",
    },
    {
      n: "فاکتور پروژه طراحی",
      c: "درآمد پروژه",
      d: "دیروز ۱۸:۴۰",
      a: 24,
      s: "pend",
      i: "wallet",
    },
    {
      n: "اجاره دفتر کار",
      c: "مسکن",
      d: "۲ روز پیش",
      a: -18,
      s: "ok",
      i: "home",
    },
    {
      n: "تبلیغات اینستاگرام",
      c: "بازاریابی",
      d: "۳ روز پیش",
      a: -3.5,
      s: "fail",
      i: "mega",
    },
    {
      n: "خرید ماهانه سوپرمارکت",
      c: "خوراک",
      d: "۴ روز پیش",
      a: -0.85,
      s: "ok",
      i: "cart",
    },
  ];
  const STATUS = { ok: "تکمیل‌شده", pend: "در انتظار", fail: "ناموفق" };
  let GOALS = [
    { n: "صندوق اضطراری", v: 72, cur: 216, tot: 300 },
    { n: "خرید تجهیزات", v: 45, cur: 67.5, tot: 150 },
    { n: "سفر تابستان", v: 28, cur: 14, tot: 50 },
  ];

  /* ---------- static bits ---------- */
  const nav = [
    ["داشبورد", "grid", "dashboard"],
    ["تراکنش‌ها", "swap", "transactions"],
    ["کارت‌ها", "card", "cards"],
    ["بودجه", "pie", "budget"],
    ["گزارش‌ها", "doc", "reports"],
    ["تنظیمات", "gear", "prefs"],
  ];
  $("#nav").innerHTML = nav
    .map((x) => `<a href="#${x[2]}">${svg(x[1])}<span>${x[0]}</span></a>`)
    .join("");
  try {
    $("#today").textContent =
      `${new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())} · خلاصه وضعیت حساب‌ها`;
  } catch (e) {}

  /* ---------- state ---------- */
  let U = { bal0: 2200 };
  const S = { r: 365, filter: "all", q: "", cat: -1 };
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  /* ---------- count-up ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countTo(el, to, dec) {
    const from = parseFloat(el.dataset.v || 0);
    const t0 = performance.now();
    const dur = reduce ? 0 : 800;
    el.dataset.v = to;
    (function f(t) {
      const k = dur ? Math.min(1, (t - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fa(from + (to - from) * e, dec);
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- KPI ---------- */
  function spark(vals, cls) {
    const w = 200;
    const h = 38;
    const mx = Math.max.apply(null, vals);
    const mn = Math.min.apply(null, vals);
    const rg = mx - mn || 1;
    const pts = vals.map((v, i) => [
      i * (w / (vals.length - 1)),
      h - 4 - ((v - mn) / rg) * (h - 10),
    ]);
    const d = smooth(pts);
    const id = `sg${cls}`;
    const last = pts[pts.length - 1];
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${cls});stop-opacity:.32"/><stop offset="1" style="stop-color:var(${cls});stop-opacity:0"/></linearGradient></defs><path d="${d} L${w},${h} L0,${h}Z" fill="url(#${id})" class="fade"/><path d="${d}" class="ln draw" pathLength="1" style="stroke:var(${cls});stroke-width:2;vector-effect:non-scaling-stroke"/></svg>`;
  }
  function smooth(p) {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 1; i < p.length; i++) {
      const mx = (p[i - 1][0] + p[i][0]) / 2;
      d += ` C${mx.toFixed(1)},${p[i - 1][1].toFixed(1)} ${mx.toFixed(1)},${p[i][1].toFixed(1)} ${p[i][0].toFixed(1)},${p[i][1].toFixed(1)}`;
    }
    return d;
  }
  function delta(v, good) {
    if (v == null) return '<span class="delta">—</span>';
    const up = v >= 0;
    const cls = good === false ? (up ? "warn" : "up") : up ? "up" : "down";
    return `<span class="delta ${cls}">${svg(up ? "up" : "down")}${fa(Math.abs(v), 1)}٪</span>`;
  }
  function renderKPIs() {
    const D = DATA[S.r];
    const inc = sum(D.inc);
    const exp = sum(D.exp);
    const sav = inc - exp;
    const rate = inc > 0 ? (sav / inc) * 100 : 0;
    const dd = (v) => (Math.abs(v) >= 100 ? 0 : 1);
    const netSeries = D.inc.map((v, i) => v - D.exp[i]);
    const bal = D.inc.map((v, i) => {
      let s = 0;
      for (let j = 0; j <= i; j++) s += D.inc[j] - D.exp[j];
      return U.bal0 + (D.pre || 0) + s;
    });
    const K = [
      {
        k: "bal",
        l: "موجودی کل",
        c: "--s1",
        v: bal[bal.length - 1],
        d: `<span class="delta">${U.real ? "محاسبه از تراکنش‌ها" : ""}</span>`,
        m: "",
        sp: bal,
      },
      {
        k: "inc",
        l: "درآمد",
        c: "--s1",
        v: inc,
        d: delta(D.dInc),
        m: "نسبت به دوره قبل",
        sp: D.inc,
      },
      {
        k: "exp",
        l: "هزینه",
        c: "--s2",
        v: exp,
        d: delta(D.dExp, false),
        m: "نسبت به دوره قبل",
        sp: D.exp,
      },
      {
        k: "sav",
        l: "پس‌انداز خالص",
        c: "--s3",
        v: sav,
        d: `<span class="delta ${sav >= 0 ? "up" : "down"}">${svg(sav >= 0 ? "up" : "down")}${fa(Math.abs(rate), 1)}٪</span>`,
        m: "نرخ پس‌انداز از درآمد",
        sp: netSeries,
      },
    ];
    if (!U.real) {
      K[0].d = delta(4.2);
      K[0].m = "نسبت به دوره قبل";
    }
    const box = $("#kpis");
    const first = !box.children.length;
    if (first) {
      box.innerHTML = K.map(
        (x, i) =>
          `<article class="kpi glass rise" style="--i:${2 + i}" id="k-${x.k}"><div class="lab"><i class="sw" style="background:var(${x.c})"></i>${x.l}</div><div class="val"><span class="cu"></span><small>م.ت</small></div><div class="meta"><span class="dl"></span><span class="mt"></span></div><div class="spark"></div></article>`,
      ).join("");
    }
    K.forEach((x) => {
      const a = $(`#k-${x.k}`);
      countTo($(".cu", a), x.v, dd(x.v));
      $(".dl", a).innerHTML = x.d;
      $(".mt", a).textContent = x.m;
      $(".spark", a).innerHTML = spark(x.sp, x.c);
    });
  }

  /* ---------- main chart ---------- */
  const tip = $("#tip");

  let pts = null;
  function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return m * p;
  }
  function drawChart(anim) {
    const D = DATA[S.r];
    const el = $("#chart");
    const W = el.clientWidth || 600;
    const H = W < 520 ? 250 : 290;
    const pl = 38;
    const pr = 58;
    const pt = 14;
    const pb = 28;
    const n = D.labels.length;
    const iw = W - pl - pr;
    const ih = H - pt - pb;
    const mx = niceMax(Math.max.apply(null, D.inc.concat(D.exp)) * 1.04 || 10);
    const ticks = 4;
    const X = (i) => pl + (i * iw) / (n - 1);
    const Y = (v) => pt + ih - (v / mx) * ih;
    const P1 = D.inc.map((v, i) => [X(i), Y(v)]);
    const P2 = D.exp.map((v, i) => [X(i), Y(v)]);
    pts = { X, Y, P1, P2, W, H, pl, pr, pt, ih, n };
    let g = "";
    for (let t = 0; t <= ticks; t++) {
      const v = (mx * t) / ticks;
      const y = Y(v);
      g += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text x="${pl - 8}" y="${y + 4}" text-anchor="end">${fa(v, mx < 10 ? 1 : 0)}</text>`;
    }
    const step = Math.max(
      1,
      Math.ceil(n / (W < 520 ? 4 : Math.max(2, Math.floor(iw / 62)))),
    );
    let xl = "";
    D.labels.forEach((l, i) => {
      if (i % step === 0 || (i === n - 1 && n < 9))
        xl += `<text x="${X(i)}" y="${H - 7}" text-anchor="middle">${l}</text>`;
    });
    const cls = anim ? "draw" : "";
    const fcls = anim ? "fade" : "";
    const d1 = smooth(P1);
    const d2 = smooth(P2);
    const base = pt + ih;

    // end labels: keep them apart when both lines end at (almost) the same height
    const ly = [P1[n - 1][1] + 4, P2[n - 1][1] + 4];

    const gap = 16;
    if (Math.abs(ly[0] - ly[1]) < gap) {
      const mid = (ly[0] + ly[1]) / 2;
      const up = ly[0] <= ly[1] ? 0 : 1;
      ly[up] = mid - gap / 2;
      ly[1 - up] = mid + gap / 2;
      if (ly[up] < pt + 8) {
        ly[up] = pt + 8;
        ly[1 - up] = pt + 8 + gap;
      }
    }
    const s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--s1);stop-opacity:.30"/><stop offset="1" style="stop-color:var(--s1);stop-opacity:0"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--s2);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--s2);stop-opacity:0"/></linearGradient></defs>${g}${xl}<path class="${fcls}" d="${d2} L${X(n - 1)},${base} L${X(0)},${base}Z" fill="url(#gb)"/><path class="${fcls}" d="${d1} L${X(n - 1)},${base} L${X(0)},${base}Z" fill="url(#ga)"/><path class="ln ${cls}" pathLength="1" d="${d2}" style="stroke:var(--s2)"/><path class="ln ${cls}" pathLength="1" d="${d1}" style="stroke:var(--s1)"/><g id="hv" style="display:none"><line id="hl" y1="${pt}" y2="${base}" style="stroke:var(--fg3);stroke-width:1;stroke-dasharray:4 4"/><circle id="h1" r="5.5" style="fill:var(--s1);stroke:var(--ring);stroke-width:2"/><circle id="h2" r="5.5" style="fill:var(--s2);stroke:var(--ring);stroke-width:2"/></g><circle cx="${P1[n - 1][0]}" cy="${P1[n - 1][1]}" r="5" style="fill:var(--s1);stroke:var(--ring);stroke-width:2"/><circle cx="${P2[n - 1][0]}" cy="${P2[n - 1][1]}" r="5" style="fill:var(--s2);stroke:var(--ring);stroke-width:2"/><text class="endl" x="${W - pr + 12}" y="${ly[0]}">درآمد</text><text class="endl" x="${W - pr + 12}" y="${ly[1]}">هزینه</text><rect id="ov" x="${pl}" y="${pt}" width="${iw}" height="${ih}" fill="transparent" style="cursor:crosshair;touch-action:pan-y"/></svg>`;
    el.innerHTML = s;
    const ov = $("#ov", el);
    function mv(e) {
      const r = ov.getBoundingClientRect();
      const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      const i = Math.max(
        0,
        Math.min(n - 1, Math.round((cx / r.width) * (n - 1))),
      );
      $("#hv").style.display = "";
      $("#hl").setAttribute("x1", X(i));
      $("#hl").setAttribute("x2", X(i));
      $("#h1").setAttribute("cx", X(i));
      $("#h1").setAttribute("cy", P1[i][1]);
      $("#h2").setAttribute("cx", X(i));
      $("#h2").setAttribute("cy", P2[i][1]);
      tip.innerHTML = `<div class="t">${D.labels[i]}</div><div class="r"><i style="background:var(--s1)"></i>درآمد<b>${fa(D.inc[i], 1)}</b></div><div class="r"><i style="background:var(--s2)"></i>هزینه<b>${fa(D.exp[i], 1)}</b></div><div class="r n">خالص<b>${fa(D.inc[i] - D.exp[i], 1)}</b></div>`;
      tip.classList.add("on");
      const tw = tip.offsetWidth;
      let left = X(i) - tw / 2;
      left = Math.max(pl, Math.min(W - pr - tw + 30, left));
      tip.style.left = `${left}px`;
    }
    function lv() {
      $("#hv").style.display = "none";
      tip.classList.remove("on");
    }
    ov.addEventListener("pointermove", mv);
    ov.addEventListener("pointerleave", lv);
    ov.addEventListener("touchstart", mv, { passive: true });
    ov.addEventListener("touchmove", mv, { passive: true });
    ov.addEventListener("touchend", lv);
    $("#chart-sub").textContent = D.sub;
    // table view
    $("#chart-table").innerHTML =
      `<table><thead><tr><th>دوره</th><th class="num">درآمد</th><th class="num">هزینه</th><th class="num">خالص</th></tr></thead><tbody>${D.labels.map((l, i) => `<tr><td>${l}</td><td class="num">${fa(D.inc[i], 1)}</td><td class="num">${fa(D.exp[i], 1)}</td><td class="num">${fa(D.inc[i] - D.exp[i], 1)}</td></tr>`).join("")}</tbody></table>`;
  }
  $("#viewtoggle").addEventListener("click", function () {
    const on = this.getAttribute("aria-pressed") !== "true";
    this.setAttribute("aria-pressed", on);
    this.textContent = on ? "نمایش نمودار" : "نمایش جدول";
    $("#chart").parentNode.hidden = on;
    $("#chart-table").hidden = !on;
    if (!on) drawChart(false);
  });

  /* ---------- donut ---------- */
  const R = 76;

  const C = 2 * Math.PI * R;
  let CL = [];
  function renderDonut() {
    const exp = sum(DATA[S.r].exp);
    const gap = 3;
    let start = 0;
    CL = catsFor(S.r);
    let h = `<circle class="track" cx="100" cy="100" r="${R}"/>`;
    CL.forEach((c, i) => {
      const len = Math.max(0, (c.p / 100) * C - (CL.length > 1 ? gap : 0));
      h += `<circle class="seg-c" data-i="${i}" cx="100" cy="100" r="${R}" style="stroke:var(${c.c})" stroke-dasharray="0 ${C}" data-len="${len}" stroke-dashoffset="${-start}"/>`;
      start += (c.p / 100) * C;
    });
    $("#donut").innerHTML = h;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.querySelectorAll("#donut .seg-c").forEach((c) => {
          const l = c.dataset.len;
          c.setAttribute("stroke-dasharray", `${l} ${C - l}`);
        });
      });
    });
    $("#cats").innerHTML = CL.length
      ? CL.map(
          (c, i) =>
            `<div class="cat" data-i="${i}" tabindex="0"><i style="background:var(${c.c})"></i><span>${c.n}</span><b>${fa((exp * c.p) / 100, 0)}</b><em>${fa(c.p)}٪</em></div>`,
        ).join("")
      : '<div class="cat" style="cursor:default"><span>هنوز هزینه‌ای در این بازه ثبت نشده است</span></div>';
    $("#donut-sub").textContent = CL.length
      ? `از مجموع ${fa(exp)} میلیون تومان`
      : "بدون هزینه در این بازه";
    setActive(-1);
  }
  function setActive(i) {
    S.cat = i;
    const exp = sum(DATA[S.r].exp);
    document.querySelectorAll("#donut .seg-c").forEach((c) => {
      const on = i < 0 || +c.dataset.i === i;
      c.style.opacity = on ? 1 : 0.28;
      c.style.strokeWidth = +c.dataset.i === i ? 28 : 24;
    });
    document.querySelectorAll(".cat").forEach((c) => {
      c.classList.toggle("act", +c.dataset.i === i);
    });
    if (i < 0 || !CL[i]) {
      $("#d-name").textContent = "مجموع هزینه";
      $("#d-val").textContent = fa(exp);
      $("#d-pct").textContent = "میلیون تومان";
    } else {
      const c = CL[i];
      $("#d-name").textContent = c.n;
      $("#d-val").textContent = fa((exp * c.p) / 100, 0);
      $("#d-pct").textContent = `${fa(c.p)}٪ از هزینه‌ها`;
    }
  }
  ["mouseover", "focusin"].forEach((ev) => {
    document.addEventListener(ev, (e) => {
      const t = e.target.closest && e.target.closest(".seg-c,.cat");
      if (t && t.dataset.i != null) setActive(+t.dataset.i);
    });
  });
  ["mouseout", "focusout"].forEach((ev) => {
    document.addEventListener(ev, (e) => {
      const t = e.target.closest && e.target.closest(".seg-c,.cat");
      if (t) setActive(-1);
    });
  });

  ["mousedown", "pointerdown", "dragstart", "selectstart"].forEach((ev) => {
    $("#donut").addEventListener(ev, (e) => {
      if (ev === "mousedown" || ev === "dragstart" || ev === "selectstart")
        e.preventDefault();
    });
  });

  /* ---------- transactions ---------- */
  function renderTx() {
    const q = S.q.trim();
    const rows = TX.filter(
      (t) =>
        (S.filter === "all" || (S.filter === "in" ? t.a > 0 : t.a < 0)) &&
        (!q || (t.n + t.c).includes(q)),
    );
    $("#txb").innerHTML = rows.length
      ? rows
          .map(
            (t) =>
              `<tr><td><div class="tx-n"><span class="tx-ic">${svg(t.i)}</span><div><b>${t.n}</b></div></div></td><td>${t.c}</td><td>${txDate(t)}</td><td><span class="pill ${t.s}">${svg(t.s)}${STATUS[t.s]}</span></td><td class="num amt">${t.a > 0 ? "+" : "−"}${Math.abs(t.a).toLocaleString("fa-IR", { maximumFractionDigits: Math.abs(t.a) < 1 ? 3 : 2 })}</td></tr>`,
          )
          .join("")
      : `<tr><td colspan="5" style="text-align:center;color:var(--fg3);padding:28px">${TX.length ? "تراکنشی با این فیلتر پیدا نشد." : "هنوز تراکنشی ثبت نشده است."}</td></tr>`;
  }
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    document.querySelectorAll("#chips button").forEach((x) => {
      x.setAttribute("aria-pressed", x === b);
    });
    S.filter = b.dataset.f;
    renderTx();
  });
  $("#q").addEventListener("input", function () {
    S.q = this.value;
    renderTx();
    const h = location.hash.slice(1);
    if (h && h !== "dashboard" && h !== "transactions")
      location.hash = "transactions";
    else if (h === "transactions" && pageTx.draw) pageTx.draw();
  });

  /* ---------- goals ---------- */
  let goalForm = false;
  function renderGoals() {
    const real = U.real;
    const box = $("#goals");
    const list = GOALS.map((g, i) => {
      const v = real
        ? Math.max(0, Math.min(100, Math.round((g.cur / g.tot) * 100)))
        : g.v;
      return `<div class="goal"><div class="gt"><span>${g.n}</span><span style="display:flex;align-items:center;gap:8px"><b>${fa(v)}٪</b>${real ? `<button class="x" type="button" data-gdel="${i}" aria-label="حذف هدف ${g.n}">×</button>` : ""}</span></div><div class="bar"><span data-w="${v}"></span></div><small>${fa(g.cur, 1)} از ${fa(g.tot)} میلیون تومان</small></div>`;
    }).join("");
    const empty = !GOALS.length
      ? '<p style="color:var(--fg3);font-size:13px;margin:6px 0">هنوز هدفی تعریف نشده است.</p>'
      : "";
    const form = !real
      ? ""
      : goalForm
        ? '<form id="g-form" class="form" novalidate style="margin-top:12px"><div class="field full"><label for="g-name">نام هدف</label><input class="inp" id="g-name" maxlength="30" autocomplete="off" placeholder="مثلاً خرید لپ‌تاپ"></div><div class="field"><label for="g-tot">مبلغ هدف (میلیون تومان)</label><input class="inp" id="g-tot" inputmode="decimal" autocomplete="off"></div><div class="field"><label for="g-cur">پس‌انداز تاکنون (میلیون تومان)</label><input class="inp" id="g-cur" inputmode="decimal" autocomplete="off" placeholder="0"></div><div class="full"><div id="g-err" role="alert" style="color:var(--bad);font-size:13px;min-height:20px"></div><div style="display:flex;gap:10px"><button class="btn" type="submit">افزودن هدف</button><button class="btn ghost" type="button" data-gcancel>انصراف</button></div></div></form>'
        : '<button class="link-btn" type="button" data-gadd style="margin-top:8px">+ افزودن هدف</button>';
    box.innerHTML = list + empty + form;
    setTimeout(() => {
      document.querySelectorAll(".goal .bar span").forEach((b) => {
        b.style.width = `${b.dataset.w}%`;
      });
    }, 250);
  }

  /* ---------- range + theme ---------- */
  $("#range").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    document.querySelectorAll("#range button").forEach((x) => {
      x.setAttribute("aria-pressed", x === b);
    });
    S.r = +b.dataset.r;
    renderKPIs();
    drawChart(true);
    renderDonut();
  });
  function effTheme() {
    const t = document.documentElement.getAttribute("data-theme");
    return (
      t ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    );
  }
  try {
    const saved = localStorage.getItem("avin-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
  } catch (e) {}
  $("#theme").addEventListener("click", () => {
    const n = effTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", n);
    try {
      localStorage.setItem("avin-theme", n);
    } catch (e) {}
  });
  document.documentElement.lang = "fa";
  document.documentElement.dir = "rtl";

  let rt;
  new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const w = $("#chart").clientWidth;
      if (w && pts && w !== pts.W) drawChart(false);
    }, 120);
  }).observe($("#chart"));

  renderKPIs();
  drawChart(true);
  renderDonut();
  renderTx();
  renderGoals();

  /* ---------- router + other pages ---------- */
  const ROUTES = {
    dashboard: { t: "نمای کلی مالی" },
    transactions: { t: "تراکنش‌ها", s: "همه گردش‌های حساب، با جستجو و فیلتر" },
    cards: { t: "کارت‌ها", s: "مدیریت کارت‌ها، سقف خرج و دسترسی‌ها" },
    budget: { t: "بودجه", s: "سقف هر دسته و وضعیت مصرف این ماه" },
    reports: { t: "گزارش‌ها", s: "صورت سود و زیان و روند پس‌انداز" },
    prefs: { t: "تنظیمات", s: "پروفایل، ظاهر، اعلان‌ها و امنیت" },
  };
  let dashSub = $("#today").textContent;
  let toastT;
  let lastId = null;
  let rendered = {};
  function toast(m) {
    const t = $("#toast");
    t.textContent = m;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      t.classList.remove("on");
    }, 2400);
  }
  const BASE_TX = TX.concat([
    {
      n: "حقوق تیم فنی",
      c: "حقوق و دستمزد",
      d: "۵ روز پیش",
      a: -48,
      s: "ok",
      i: "wallet",
    },
    {
      n: "قرارداد طراحی وب‌سایت",
      c: "درآمد پروژه",
      d: "۶ روز پیش",
      a: 52,
      s: "ok",
      i: "brief",
    },
    {
      n: "قبض برق و اینترنت",
      c: "مسکن",
      d: "۷ روز پیش",
      a: -2.4,
      s: "ok",
      i: "home",
    },
    {
      n: "اشتراک ابزار طراحی",
      c: "نرم‌افزار",
      d: "۸ روز پیش",
      a: -0.9,
      s: "ok",
      i: "cloud",
    },
    {
      n: "واریز تسویه مشتری",
      c: "درآمد پروژه",
      d: "۹ روز پیش",
      a: 18.5,
      s: "pend",
      i: "wallet",
    },
    {
      n: "کمپین تبلیغات گوگل",
      c: "بازاریابی",
      d: "۱۰ روز پیش",
      a: -7.2,
      s: "ok",
      i: "mega",
    },
    {
      n: "اسنپ و حمل‌ونقل",
      c: "حمل‌ونقل",
      d: "۱۱ روز پیش",
      a: -1.1,
      s: "ok",
      i: "cart",
    },
    {
      n: "ناهار تیمی",
      c: "خوراک",
      d: "۱۲ روز پیش",
      a: -2.3,
      s: "ok",
      i: "cart",
    },
    {
      n: "بیمه تکمیلی",
      c: "سلامت و بیمه",
      d: "۱۳ روز پیش",
      a: -4.8,
      s: "fail",
      i: "wallet",
    },
    {
      n: "فروش دوره آموزشی",
      c: "درآمد پروژه",
      d: "۱۴ روز پیش",
      a: 12.6,
      s: "ok",
      i: "brief",
    },
  ]);
  let ALL = BASE_TX;
  function tile(i, l, c, v, u, m) {
    return `<article class="kpi glass${i >= 0 ? " rise" : ""}" style="--i:${Math.max(i, 0)}"><div class="lab"><i class="sw" style="background:var(${c})"></i>${l}</div><div class="val">${v}<small>${u}</small></div><div class="meta">${m}</div></article>`;
  }
  function txRow(t) {
    return `<tr><td><div class="tx-n"><span class="tx-ic">${svg(t.i)}</span><div><b>${t.n}</b></div></div></td><td>${t.c}</td><td>${txDate(t)}</td><td><span class="pill ${t.s}">${svg(t.s)}${STATUS[t.s]}</span></td><td class="num amt">${amt(t.a)}</td></tr>`;
  }
  function tgl(k, t, d, on) {
    return `<div class="row-set"><div>${t}${d ? `<small>${d}</small>` : ""}</div><button class="tgl" type="button" role="switch" aria-checked="${!!on}" data-tg="${k}" aria-label="${t}"></button></div>`;
  }
  function pill(k, t) {
    return `<span class="pill ${k}">${svg(k)}${t}</span>`;
  }

  /* generic bar chart with hover tooltip; o.line draws a budget tick over each bar */
  function barChart(wrap, labels, vals, o) {
    const host = $(".bc", wrap);
    const tp = $(".tip", wrap);
    const line = o.line || null;
    const col = o.color || "--s1";
    let lw = 0;
    const n = vals.length;
    function draw() {
      const W = (lw = host.clientWidth || 560);
      const H = W < 520 ? 230 : 270;
      const pl = 40;
      const pr = 10;
      const pt = 12;
      const pb = 28;
      const mx = niceMax(
        Math.max.apply(null, vals.concat(line || [])) * 1.06 || 10,
      );
      const iw = W - pl - pr;
      const ih = H - pt - pb;
      const bw = iw / n;
      const w = Math.min(48, bw * 0.56);
      const Y = (v) => pt + ih - (v / mx) * ih;
      let g = "";
      let s = "";
      let k;
      for (k = 0; k <= 4; k++) {
        const tv = (mx * k) / 4;
        const ty = Y(tv);
        g += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${ty}" y2="${ty}"/><text x="${pl - 8}" y="${ty + 4}" text-anchor="end">${fa(tv, mx < 10 ? 1 : 0)}</text>`;
      }
      const step = Math.ceil(n / (W < 520 ? 6 : 12));
      vals.forEach((v, i) => {
        const x = pl + bw * i + (bw - w) / 2;
        const y = Y(v);
        const h = pt + ih - y;
        const r = Math.min(4, w / 2, h);
        s += `<path class="bar" data-i="${i}" style="fill:var(${col});animation-delay:${i * 55}ms" d="M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z"/>`;
        if (line) {
          const ly = Y(line[i]);
          s += `<line x1="${x - 6}" x2="${x + w + 6}" y1="${ly}" y2="${ly}" style="stroke:var(--s2);stroke-width:3;stroke-linecap:round"/>`;
        }
        if (i % step === 0)
          s += `<text x="${pl + bw * (i + 0.5)}" y="${H - 7}" text-anchor="middle">${labels[i]}</text>`;
      });
      host.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}${s}<rect x="${pl}" y="${pt}" width="${iw}" height="${ih}" fill="transparent" style="cursor:crosshair" id="bov"/></svg>`;
      const sv = $("svg", host);
      const ov = $("#bov", host);
      const bars = sv.querySelectorAll(".bar");
      ov.addEventListener("pointermove", (e) => {
        const r = ov.getBoundingClientRect();
        const i = Math.max(
          0,
          Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n)),
        );
        sv.classList.add("hov");
        bars.forEach((b) => {
          b.classList.toggle("on", +b.dataset.i === i);
        });
        const nm = o.names || ["مقدار", "سقف"];
        tp.innerHTML = `<div class="t">${labels[i]}</div><div class="r"><i style="background:var(${col})"></i>${nm[0]}<b>${fa(vals[i], 1)}</b></div>${line ? `<div class="r"><i style="background:var(--s2)"></i>${nm[1]}<b>${fa(line[i], 1)}</b></div>` : ""}`;
        tp.classList.add("on");
        const tw = tp.offsetWidth;
        tp.style.left = `${Math.max(0, Math.min(W - tw, pl + bw * (i + 0.5) - tw / 2))}px`;
      });
      ov.addEventListener("pointerleave", () => {
        sv.classList.remove("hov");
        bars.forEach((b) => {
          b.classList.remove("on");
        });
        tp.classList.remove("on");
      });
    }
    const ro = new ResizeObserver(() => {
      if (host.clientWidth && host.clientWidth !== lw) draw();
    });
    ro.observe(host);
    draw();
    return {
      stop: function () {
        ro.disconnect();
      },
    };
  }
  const CHARTBOX =
    '<div class="chart-wrap"><div class="bc"></div><div class="tip"></div></div>';

  /* ----- تراکنش‌ها ----- */
  function pageTx(root) {
    const T = { f: "all", c: "all", s: "new", p: 0, del: null };
    const PER = 8;
    const cats = [];
    let first = true;
    const real = U.real;
    let delT;
    ALL.forEach((t) => {
      if (!cats.includes(t.c)) cats.push(t.c);
    });
    root.innerHTML = `<section class="grid3" id="tx-sum"></section><article class="card glass rise" style="--i:3"><div class="head"><div class="chips" id="t-chips"><button data-f="all" aria-pressed="true">همه</button><button data-f="in" aria-pressed="false">درآمد</button><button data-f="out" aria-pressed="false">هزینه</button></div><div class="filters"><select class="inp sel" id="t-cat" aria-label="دسته"><option value="all">همه دسته‌ها</option>${cats.map((c) => `<option>${c}</option>`).join("")}</select><select class="inp sel" id="t-sort" aria-label="مرتب‌سازی"><option value="new">جدیدترین</option><option value="hi">بیشترین مبلغ</option><option value="lo">کمترین مبلغ</option></select><button class="btn" type="button" data-act="add-tx">+ افزودن تراکنش</button><button class="btn ghost" type="button" data-act="import">وارد کردن صورت‌حساب</button></div></div><div class="tbl"><table><thead><tr><th>شرح</th><th>دسته</th><th>تاریخ</th><th>وضعیت</th><th class="num">مبلغ (م.ت)</th>${real ? "<th></th>" : ""}</tr></thead><tbody id="t-body"></tbody></table></div><div class="pager"><span id="t-info"></span><div class="pgs"><button class="pg" id="t-prev" type="button">قبلی</button><button class="pg" id="t-next" type="button">بعدی</button></div></div></article>`;
    function rowHtml(t) {
      const h = txRow(t);
      if (!real) return h;
      const on = T.del === t.id;
      return h.replace(
        /<\/tr>$/,
        `<td style="text-align:left"><button class="link-btn${on ? " danger" : ""}" type="button" data-txdel="${t.id}">${on ? "تأیید حذف" : "حذف"}</button></td></tr>`,
      );
    }
    function draw() {
      const q = S.q.trim();
      const r = ALL.filter(
        (t) =>
          (T.f === "all" || (T.f === "in" ? t.a > 0 : t.a < 0)) &&
          (T.c === "all" || t.c === T.c) &&
          (!q || (t.n + t.c).includes(q)),
      );
      if (T.s === "hi") r.sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
      if (T.s === "lo") r.sort((a, b) => Math.abs(a.a) - Math.abs(b.a));
      const pages = Math.max(1, Math.ceil(r.length / PER));
      T.p = Math.min(T.p, pages - 1);
      let inn = 0;
      let out = 0;
      r.forEach((t) => {
        if (t.a > 0) inn += t.a;
        else out -= t.a;
      });
      const k = first ? 0 : -1;
      $("#tx-sum").innerHTML =
        tile(
          k,
          "تعداد تراکنش",
          "--fg3",
          fa(r.length),
          "مورد",
          q ? `جستجو: ${q}` : "مطابق فیلتر فعلی",
        ) +
        tile(
          k < 0 ? k : 1,
          "مجموع ورودی",
          "--s1",
          fa(inn, 1),
          "م.ت",
          `از ${fa(r.filter((t) => t.a > 0).length)} تراکنش`,
        ) +
        tile(
          k < 0 ? k : 2,
          "مجموع خروجی",
          "--s2",
          fa(out, 1),
          "م.ت",
          `از ${fa(r.filter((t) => t.a < 0).length)} تراکنش`,
        );
      first = false;
      const part = r.slice(T.p * PER, T.p * PER + PER);
      $("#t-body").innerHTML = part.length
        ? part.map(rowHtml).join("")
        : `<tr><td colspan="${real ? 6 : 5}" style="text-align:center;color:var(--fg3);padding:30px">${ALL.length ? "تراکنشی با این فیلتر پیدا نشد." : "هنوز تراکنشی ثبت نشده است. با «افزودن تراکنش» یا «وارد کردن صورت‌حساب» شروع کنید."}</td></tr>`;
      $("#t-info").textContent = r.length
        ? `نمایش ${fa(T.p * PER + 1)} تا ${fa(T.p * PER + part.length)} از ${fa(r.length)}`
        : "بدون نتیجه";
      $("#t-prev").disabled = T.p === 0;
      $("#t-next").disabled = T.p >= pages - 1;
    }
    $("#t-chips").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      document.querySelectorAll("#t-chips button").forEach((x) => {
        x.setAttribute("aria-pressed", x === b);
      });
      T.f = b.dataset.f;
      T.p = 0;
      draw();
    });
    $("#t-cat").addEventListener("change", function () {
      T.c = this.value;
      T.p = 0;
      draw();
    });
    $("#t-sort").addEventListener("change", function () {
      T.s = this.value;
      T.p = 0;
      draw();
    });
    $("#t-prev").addEventListener("click", () => {
      T.p--;
      draw();
    });
    $("#t-next").addEventListener("click", () => {
      T.p++;
      draw();
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-txdel]");
      if (!b) return;
      const id = b.dataset.txdel;
      if (T.del === id) {
        clearTimeout(delT);
        U.tx = U.tx.filter((t) => t.id !== id);
        reloadAll(false);
        toast("تراکنش حذف شد");
      } else {
        T.del = id;
        draw();
        clearTimeout(delT);
        delT = setTimeout(() => {
          T.del = null;
          if (pageTx.draw === draw) draw();
        }, 4000);
      }
    });
    pageTx.draw = draw;
    draw();
  }

  /* ----- کارت‌ها ----- */
  function defCards() {
    return [
      {
        n: "کارت اصلی",
        t: "نقدی",
        no: "۴۸۲۱",
        bal: 312.4,
        lim: 80,
        sp: 46.2,
        cl: "",
        exp: "۰۹/۰۸",
        frz: false,
        on: true,
        intl: false,
        tap: true,
        day: 20,
      },
      {
        n: "کارت هزینه تیم",
        t: "اعتباری",
        no: "۷۳۰۶",
        bal: 128,
        lim: 50,
        sp: 41.5,
        cl: "c2",
        exp: "۰۹/۱۱",
        frz: false,
        on: true,
        intl: true,
        tap: true,
        day: 15,
      },
      {
        n: "کارت پس‌انداز",
        t: "نقدی",
        no: "۱۱۵۹",
        bal: 2413.6,
        lim: 30,
        sp: 2,
        cl: "c3",
        exp: "۱۰/۰۳",
        frz: true,
        on: false,
        intl: false,
        tap: false,
        day: 10,
      },
    ];
  }
  function pageCards(root) {
    const CARDS = U.cards;
    let sel = 0;
    let first = true;
    let adding = false;
    let confirmDel = false;
    const MAX = 6;
    function en(x) {
      return String(x)
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    }
    function jNow() {
      try {
        const o = {};
        new Intl.DateTimeFormat("en-u-ca-persian", {
          year: "numeric",
          month: "numeric",
        })
          .formatToParts(new Date())
          .forEach((x) => {
            o[x.type] = x.value;
          });
        const y = parseInt(o.year, 10);
        const m = parseInt(o.month, 10);
        if (y > 1300 && y < 1600 && m >= 1) return { y, m };
      } catch (e) {}
      return { y: 1405, m: 1 };
    }
    function mc(c, i) {
      return `<button type="button" class="ccard mc ${c.cl}${c.frz ? " frz" : ""}${i === sel ? " sel" : ""}${first ? " rise" : ""}" data-card="${i}" style="--i:${i}" aria-pressed="${i === sel}" aria-label="${c.n}"><div class="r1"><div class="chip"></div><small>${c.n}${c.frz ? " · مسدود" : ""}</small></div><div class="no">•••• •••• •••• ${c.no}</div><div class="r3"><div><small>موجودی</small><b>${fa(c.bal, 1)} م.ت</b></div><div><small>انقضا</small><b>${c.exp}</b></div></div></button>`;
    }
    function formHtml() {
      return `<article class="card glass" id="c-form-card"><div class="head"><div><h2>افزودن کارت جدید</h2><p>فقط ۴ رقم آخر شماره کارت ذخیره و نمایش داده می‌شود · ${fa(CARDS.length)} از ${fa(MAX)} کارت</p></div></div><form id="c-form" class="form" novalidate><div class="field"><label for="c-no">شماره کارت</label><input class="inp" id="c-no" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="0000 0000 0000 0000" dir="ltr" style="text-align:right;letter-spacing:1px"></div><div class="field"><label for="c-type">نوع کارت</label><select class="inp" id="c-type"><option>نقدی</option><option>اعتباری</option><option>هدیه</option><option>ارزی</option></select></div><div class="field"><label for="c-exp">تاریخ انقضا (سال/ماه)</label><input class="inp" id="c-exp" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="YY/MM" dir="ltr" style="text-align:right"></div><div class="field"><label for="c-name">نام کارت (اختیاری)</label><input class="inp" id="c-name" maxlength="24" placeholder="مثلاً کارت سفر"></div><div class="full"><div id="c-err" role="alert" style="color:var(--bad);font-size:13px;min-height:20px"></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><button class="btn" type="submit">افزودن کارت</button><button class="btn ghost" type="button" data-cancel>انصراف</button></div></div></form></article>`;
    }
    function grid(rz) {
      return `<section class="grid3">${CARDS.map(mc).join("")}${CARDS.length < MAX ? `<button type="button" class="ccard mc add${rz}" data-add style="--i:3" aria-expanded="${adding}">+ افزودن کارت<small>${fa(CARDS.length)} از ${fa(MAX)} کارت</small></button>` : `<div class="ccard mc add max${rz}" role="status" style="--i:3">سقف تعداد کارت‌ها ${fa(MAX)} عدد است<small>امکان افزودن کارت بیشتر وجود ندارد</small></div>`}</section>`;
    }
    function draw() {
      const rz = first ? " rise" : "";
      if (!CARDS.length) {
        root.innerHTML = `${(adding ? formHtml() : "") + grid(rz)}<article class="card glass${rz}" style="--i:4"><div class="head" style="margin:0"><div><h2>هنوز کارتی ندارید</h2><p>با دکمه «افزودن کارت» اولین کارت را ثبت کنید.</p></div></div></article>`;
        first = false;
        return;
      }
      if (sel > CARDS.length - 1) sel = CARDS.length - 1;
      const c = CARDS[sel];
      const pct = c.lim ? (c.sp / c.lim) * 100 : 0;
      const stc = pct >= 100 ? "over" : pct >= 85 ? "warn" : "";
      const act = ALL.slice(sel * 2, sel * 2 + 5)
        .map(
          (t) =>
            `<div class="row-set"><div class="tx-n"><span class="tx-ic">${svg(t.i)}</span><div><b>${t.n}</b><small>${txDate(t)}</small></div></div><b class="amt" style="font-variant-numeric:tabular-nums">${amt(t.a)}</b></div>`,
        )
        .join("");
      const del = confirmDel
        ? `<span style="font-size:13px;color:var(--fg2)">کارت «${c.n}» حذف شود؟</span><button class="btn danger" type="button" data-delok>بله، حذف شود</button><button class="btn ghost" type="button" data-delno>انصراف</button>`
        : '<button class="btn ghost danger" type="button" data-del>حذف کارت</button>';
      root.innerHTML = `${(adding ? formHtml() : "") + grid(rz)}<section class="grid2"><article class="card glass${rz}" style="--i:4"><div class="head"><div><h2>${c.n}</h2><p>کارت ${c.t} · •••• ${c.no} · انقضا ${c.exp}</p></div>${c.frz ? pill("pend", "مسدود موقت") : pill("ok", "فعال")}</div><div class="big">${fa(c.bal, 1)}<small>میلیون تومان موجودی</small></div><div style="margin:18px 0 6px;display:flex;justify-content:space-between;font-size:13px;color:var(--fg2)"><span>خرج این ماه از سقف ${fa(c.lim)} میلیون</span><b style="color:var(--fg)">${fa(pct, 0)}٪</b></div><div class="pbar"><span class="${stc}" style="width:${Math.min(100, pct)}%"></span></div><div style="margin:22px 0 4px;display:flex;justify-content:space-between;font-size:13px;color:var(--fg2)"><label for="c-day-r">سقف خرج روزانه</label><b id="c-day" style="color:var(--fg)">${fa(c.day)} میلیون تومان</b></div><input type="range" id="c-day-r" data-day min="5" max="100" step="5" value="${c.day}" aria-label="سقف خرج روزانه"><div style="margin-top:10px">${tgl("on", "پرداخت اینترنتی", "خرید از فروشگاه‌های آنلاین", c.on)}${tgl("intl", "پرداخت خارجی", "تراکنش در خارج از کشور", c.intl)}${tgl("tap", "پرداخت بدون تماس", "NFC و کیف پول موبایل", c.tap)}${tgl("frz", "مسدودسازی موقت", "تا زمان فعال‌سازی دوباره، همه تراکنش‌ها رد می‌شوند", c.frz)}</div><div style="margin-top:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">${del}</div></article><article class="card glass${rz}" style="--i:5"><div class="head"><div><h2>فعالیت اخیر</h2><p>آخرین تراکنش‌های ${c.n}</p></div></div>${act}</article></section>`;
      first = false;
    }
    root.addEventListener("click", (e) => {
      const b = e.target.closest(
        "[data-card],[data-tg],[data-add],[data-cancel],[data-del],[data-delok],[data-delno]",
      );
      if (!b) return;
      let f;
      if (b.dataset.card != null) {
        sel = +b.dataset.card;
        confirmDel = false;
        f = `[data-card="${sel}"]`;
        draw();
      } else if (b.dataset.add != null) {
        adding = true;
        f = "#c-no";
        draw();
      } else if (b.dataset.cancel != null) {
        adding = false;
        f = "[data-add]";
        draw();
      } else if (b.dataset.del != null) {
        confirmDel = true;
        f = "[data-delok]";
        draw();
      } else if (b.dataset.delno != null) {
        confirmDel = false;
        f = "[data-del]";
        draw();
      } else if (b.dataset.delok != null) {
        const gone = CARDS.splice(sel, 1)[0];
        sel = Math.max(0, Math.min(sel, CARDS.length - 1));
        confirmDel = false;
        f = CARDS.length ? `[data-card="${sel}"]` : "[data-add]";
        draw();
        toast(`کارت «${gone.n}» حذف شد`);
      } else {
        const c = CARDS[sel];
        const k = b.dataset.tg;
        c[k] = !c[k];
        f = `[data-tg="${k}"]`;
        draw();
        toast(
          k === "frz"
            ? c.frz
              ? "کارت موقتاً مسدود شد"
              : "کارت دوباره فعال شد"
            : "تنظیم ذخیره شد",
        );
      }
      const el = f && $(f, root);
      if (el) el.focus();
    });
    root.addEventListener("input", (e) => {
      const t = e.target;
      let d;
      if (t.id === "c-no") {
        d = en(t.value).replace(/\D/g, "").slice(0, 16);
        t.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
      } else if (t.id === "c-exp") {
        d = en(t.value).replace(/\D/g, "").slice(0, 4);
        t.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
      } else if (t.dataset.day != null) {
        CARDS[sel].day = +t.value;
        $("#c-day", root).textContent = `${fa(t.value)} میلیون تومان`;
      }
    });
    root.addEventListener("submit", (e) => {
      if (e.target.id !== "c-form") return;
      e.preventDefault();
      const err = $("#c-err", root);
      const no = en($("#c-no").value).replace(/\D/g, "");
      const ex = en($("#c-exp").value).split("/");
      const mm = parseInt(ex[1], 10);
      const yy = ex[0] || "";
      const jn = jNow();
      function bad(m, id) {
        err.textContent = m;
        const el = id && $(id, root);
        if (el) el.focus();
      }
      if (CARDS.length >= MAX) {
        bad(`سقف تعداد کارت‌ها ${fa(MAX)} عدد است.`);
        return;
      }
      if (no.length !== 16) {
        bad("شماره کارت باید ۱۶ رقم باشد.", "#c-no");
        return;
      }
      if (!(mm >= 1 && mm <= 12) || !/^\d\d$/.test(yy)) {
        bad("تاریخ انقضا را به شکل سال/ماه وارد کنید؛ مثل 09/08.", "#c-exp");
        return;
      }
      const fy = 1400 + parseInt(yy, 10);
      if (fy < jn.y || (fy === jn.y && mm < jn.m)) {
        bad("این کارت منقضی شده است.", "#c-exp");
        return;
      }
      const type = $("#c-type").value;
      const nm = clean($("#c-name").value) || `کارت ${type}`;
      CARDS.push({
        n: nm,
        t: type,
        no: pd(no.slice(-4)),
        bal: 0,
        lim: 20,
        sp: 0,
        cl: ["", "c2", "c3"][CARDS.length % 3],
        exp: `${pd(yy)}/${pd(`0${mm}`.slice(-2))}`,
        f: 1,
        frz: false,
        on: true,
        intl: false,
        tap: true,
        day: 10,
      });
      sel = CARDS.length - 1;
      adding = false;
      confirmDel = false;
      draw();
      toast(
        CARDS.length >= MAX
          ? `کارت اضافه شد. سقف تعداد کارت‌ها ${fa(MAX)} عدد است.`
          : "کارت جدید اضافه شد",
      );
      const el = $(`[data-card="${sel}"]`, root);
      if (el) el.focus();
    });
    draw();
  }

  /* ----- بودجه ----- */
  function monthSpent(cat) {
    const k = jKey(Date.now());
    let s = 0;
    U.tx.forEach((t) => {
      if (t.s === "ok" && t.a < 0 && t.c === cat && jKey(t.ts) === k) s -= t.a;
    });
    return r4(s);
  }
  function bSpent(b) {
    return U.real ? monthSpent(b.n) : b.s;
  }
  function monthlyExp(n) {
    const k = jKey(Date.now());
    const arr = [];
    const lab = [];
    let i;
    for (i = 0; i < n; i++) {
      arr.push(0);
      lab.push(MONTHS[(k - n + 1 + i) % 12]);
    }
    U.tx.forEach((t) => {
      if (t.s !== "ok" || t.a >= 0) return;
      const j = jKey(t.ts) - (k - n + 1);
      if (j >= 0 && j < n) arr[j] -= t.a;
    });
    return { labels: lab, act: arr.map(r4) };
  }
  function rerender(id) {
    const n = views[id].cloneNode(false);
    views[id].replaceWith(n);
    views[id] = n;
    rendered[id] = 0;
    VIEWR[id](n);
    rendered[id] = 1;
    n.hidden = false;
    revealIn(n);
  }
  function pageBudget(root) {
    const real = U.real;
    const B = U.budget;
    const STX = {
      ok: ["ok", "در محدوده"],
      warn: ["pend", "نزدیک سقف"],
      over: ["fail", "از سقف گذشته"],
    };
    function st(b) {
      const s = bSpent(b);
      const p = b.l > 0 ? (s / b.l) * 100 : s > 0 ? 999 : 0;
      return p >= 100 ? "over" : p >= 85 ? "warn" : "ok";
    }
    const cats = [];
    U.tx.forEach((t) => {
      if (t.a < 0 && !cats.includes(t.c)) cats.push(t.c);
    });
    const rows = B.map(
      (b, i) =>
        `<tr><td><b>${b.n}</b></td><td class="num" id="bsp${i}"></td><td style="min-width:150px"><div class="pbar"><span id="bp${i}"></span></div><small id="bq${i}" style="color:var(--fg3);font-size:11.5px"></small></td><td id="bs${i}"></td><td class="num"><input class="inp lim" type="number" inputmode="decimal" min="0" step="any" data-i="${i}" value="${b.l}" aria-label="سقف ${b.n}" style="width:92px;height:34px"></td>${real ? `<td><button class="link-btn" type="button" data-bdel="${i}">حذف</button></td>` : ""}</tr>`,
    ).join("");
    const form = real
      ? `<article class="card glass rise" style="--i:2"><div class="head" style="margin-bottom:10px"><div><h2>افزودن دسته بودجه</h2><p>سقف ماهانه هر دسته را تعیین کنید؛ خرج این ماه از تراکنش‌ها محاسبه می‌شود</p></div></div><form id="b-form" class="form" novalidate><div class="field"><label for="b-name">نام دسته</label><input class="inp" id="b-name" list="b-cats" maxlength="30" autocomplete="off"><datalist id="b-cats">${cats.map((c) => `<option value="${c}">`).join("")}</datalist></div><div class="field"><label for="b-lim">سقف ماهانه (میلیون تومان)</label><input class="inp" id="b-lim" inputmode="decimal" autocomplete="off" placeholder="مثلاً 5"></div><div class="full"><div id="b-err" role="alert" style="color:var(--bad);font-size:13px;min-height:20px"></div><button class="btn" type="submit">افزودن دسته</button></div></form></article>`
      : "";
    root.innerHTML = `<section class="grid3" id="b-tiles"></section>${form}<section class="grid2"><article class="card glass rise" style="--i:3"><div class="head"><div><h2>بودجه هر دسته</h2><p>سقف‌ها را ویرایش کنید؛ وضعیت همان لحظه به‌روز می‌شود</p></div></div><div class="tbl"><table><thead><tr><th>دسته</th><th class="num">خرج‌شده</th><th>مصرف</th><th>وضعیت</th><th class="num">سقف (م.ت)</th>${real ? "<th></th>" : ""}</tr></thead><tbody>${rows || '<tr><td colspan="6" style="text-align:center;color:var(--fg3);padding:26px">هنوز دسته‌ای تعریف نشده است. از فرم بالا اولین دسته بودجه را اضافه کنید.</td></tr>'}</tbody></table></div></article><div class="stack-v"><article class="card glass rise" style="--i:4"><div class="head"><div><h2>شش ماه اخیر</h2><p>خرج واقعی در برابر سقف بودجه</p></div><div class="legend"><span><i style="background:var(--s1)"></i>خرج واقعی</span><span><i style="background:var(--s2);height:4px;border-radius:2px"></i>سقف</span></div></div><div id="b-chart">${CHARTBOX}</div></article><article class="card glass rise" style="--i:5"><div class="head" style="margin-bottom:8px"><div><h2>هشدارها</h2></div></div><div id="b-alerts"></div></article></div></section>`;
    function upd() {
      let L = 0;
      let Sp = 0;
      let al = "";
      setTimeout(setSideBudget, 0);
      B.forEach((b, i) => {
        const s = bSpent(b);
        const p = b.l > 0 ? (s / b.l) * 100 : s > 0 ? 100 : 0;
        const k = st(b);
        L += b.l;
        Sp += s;
        const bar = $(`#bp${i}`);
        bar.style.width = `${Math.min(100, p)}%`;
        bar.className = k === "ok" ? "" : k;
        $(`#bsp${i}`).textContent = fa(s, 1);
        $(`#bq${i}`).textContent = `${fa(p, 0)}٪ از سقف`;
        $(`#bs${i}`).innerHTML = pill(STX[k][0], STX[k][1]);
        if (k !== "ok")
          al += `<div class="row-set"><div>${b.n}<small>${fa(p, 0)}٪ از سقف مصرف شده است</small></div>${pill(STX[k][0], STX[k][1])}</div>`;
      });
      const rem = L - Sp;
      $("#b-tiles").innerHTML =
        tile(
          -1,
          "سقف کل بودجه",
          "--s1",
          fa(L, 1),
          "م.ت",
          "مجموع سقف همه دسته‌ها",
        ) +
        tile(
          -1,
          "خرج‌شده",
          "--s2",
          fa(Sp, 1),
          "م.ت",
          `${fa(L ? (Sp / L) * 100 : 0, 0)}٪ از سقف`,
        ) +
        tile(
          -1,
          rem >= 0 ? "باقی‌مانده" : "اضافه‌خرج",
          "--s3",
          fa(Math.abs(rem), 1),
          "م.ت",
          rem >= 0 ? "تا پایان ماه" : "بیش از سقف کل",
        );
      $("#b-alerts").innerHTML =
        al ||
        `<div class="row-set"><div>${B.length ? "همه دسته‌ها در محدوده‌اند" : "هنوز دسته‌ای تعریف نشده"}<small>${B.length ? "هشداری وجود ندارد" : "بعد از تعریف بودجه، هشدارها اینجا می‌آیند"}</small></div>${B.length ? pill("ok", "عالی") : ""}</div>`;
    }
    root.addEventListener("input", (e) => {
      if (e.target.dataset.i == null) return;
      B[+e.target.dataset.i].l = Math.max(
        0,
        parseFloat(en(e.target.value)) || 0,
      );
      upd();
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bdel]");
      if (!b) return;
      B.splice(+b.dataset.bdel, 1);
      rerender("budget");
      toast("دسته بودجه حذف شد");
    });
    root.addEventListener("submit", (e) => {
      if (e.target.id !== "b-form") return;
      e.preventDefault();
      const nm = clean($("#b-name").value);
      const lim = parseFloat(en($("#b-lim").value));
      const err = $("#b-err");
      if (nm.length < 2) {
        err.textContent = "نام دسته را وارد کنید.";
        $("#b-name").focus();
        return;
      }
      if (!(lim > 0)) {
        err.textContent = "سقف را به‌صورت عدد مثبت وارد کنید.";
        $("#b-lim").focus();
        return;
      }
      if (B.some((x) => x.n === nm)) {
        err.textContent = "این دسته قبلاً اضافه شده است.";
        $("#b-name").focus();
        return;
      }
      B.push({ n: nm, l: r6(lim) });
      rerender("budget");
      toast("دسته بودجه اضافه شد");
    });
    upd();
    const hist = real
      ? monthlyExp(6)
      : {
          labels: ["خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان"],
          act: U.bh.act,
        };
    const totL = B.reduce((a, b) => a + b.l, 0);
    const line = real
      ? B.length
        ? hist.act.map(() => totL)
        : null
      : U.bh.line;
    barChart($("#b-chart .chart-wrap", root), hist.labels, hist.act, {
      color: "--s1",
      line,
      names: ["خرج واقعی", "سقف بودجه"],
    });
  }

  /* ----- گزارش‌ها ----- */
  function reportCats(Q, D) {
    if (!U.real) {
      const QP = [
        [41, 26, 19, 14],
        [40, 27, 19, 14],
        [42, 25, 19, 14],
        [40, 26, 20, 14],
      ];
      return {
        names: CATS.map((c) => c.n),
        vals: CATS.map((c, ci) => Q.map((q, qi) => (q.exp * QP[qi][ci]) / 100)),
      };
    }
    const k0 = jKey(Date.now()) - 11;
    const map = {};
    U.tx.forEach((t) => {
      if (t.s !== "ok" || t.a >= 0) return;
      const i = jKey(t.ts) - k0;
      if (i < 0 || i > 11) return;
      const q = Math.floor(i / 3);
      (map[t.c] = map[t.c] || [0, 0, 0, 0])[q] -= t.a;
    });
    const arr = Object.keys(map)
      .map((n) => ({
        n,
        q: map[n],
        t: sum(map[n]),
      }))
      .sort((a, b) => b.t - a.t);
    const top = arr.length > 4 ? arr.slice(0, 3) : arr;
    const rest = arr.length > 4 ? arr.slice(3) : [];
    const names = top.map((c) => c.n);
    const vals = top.map((c) => c.q);
    if (rest.length) {
      names.push("سایر");
      vals.push([0, 1, 2, 3].map((q) => sum(rest.map((c) => c.q[q]))));
    }
    return { names, vals };
  }
  function pageReports(root) {
    const real = U.real;
    if (real && !U.tx.length) {
      root.innerHTML =
        '<article class="card glass rise" style="--i:0"><div class="head" style="margin:0"><div><h2>هنوز داده‌ای برای گزارش نیست</h2><p>با ثبت یا وارد کردن تراکنش‌ها، سود خالص، روند و صورت سود و زیان اینجا ساخته می‌شود.</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="add-tx" type="button">+ افزودن تراکنش</button><button class="btn ghost" data-act="import" type="button">وارد کردن صورت‌حساب</button></div></div></article>';
      return;
    }
    const D = DATA[365];
    const L = D.labels;
    const net = D.inc.map((v, i) => v - D.exp[i]);
    const Q = [0, 1, 2, 3].map((q) => {
      const i = q * 3;
      return {
        inc: sum(D.inc.slice(i, i + 3)),
        exp: sum(D.exp.slice(i, i + 3)),
      };
    });
    const QN = real
      ? [0, 1, 2, 3].map((q) => `${L[q * 3]}–${L[q * 3 + 2]}`)
      : ["بهار", "تابستان", "پاییز", "زمستان"];
    const totInc = sum(D.inc);
    const totExp = sum(D.exp);
    const totNet = totInc - totExp;
    const best = net.indexOf(Math.max.apply(null, net));
    const worstExp = D.exp.indexOf(Math.max.apply(null, D.exp));
    const growth = D.inc[0] > 0 ? (D.inc[11] / D.inc[0] - 1) * 100 : null;
    const mg = (q) => (q.inc > 0 ? ((q.inc - q.exp) / q.inc) * 100 : null);
    const m1 = mg(Q[0]);
    const m4 = mg(Q[3]);
    const CR = reportCats(Q, D);
    function row(l, vals, tot, b) {
      return `<tr${b ? ' style="font-weight:700"' : ""}><td>${l}</td>${vals.map((v) => `<td class="num">${v}</td>`).join("")}<td class="num"><b>${tot}</b></td></tr>`;
    }
    let tb = row(
      "درآمد کل",
      Q.map((q) => fa(q.inc, 0)),
      fa(totInc, 0),
      1,
    );
    CR.names.forEach((n, ci) => {
      tb += row(
        `— ${n}`,
        CR.vals[ci].map((v) => fa(v, 0)),
        fa(sum(CR.vals[ci]), 0),
      );
    });
    tb +=
      row(
        "هزینه کل",
        Q.map((q) => fa(q.exp, 0)),
        fa(totExp, 0),
        1,
      ) +
      row(
        "سود خالص",
        Q.map((q) => fa(q.inc - q.exp, 0)),
        fa(totNet, 0),
        1,
      ) +
      row(
        "حاشیه سود",
        Q.map((q) => {
          const m = mg(q);
          return m == null ? "—" : `${fa(m, 1)}٪`;
        }),
        totInc > 0 ? `${fa((totNet / totInc) * 100, 1)}٪` : "—",
      );
    const topShare = totExp > 0 ? (sum(CR.vals[0]) / totExp) * 100 : 0;
    let ins = "";
    if (D.inc[0] > 0)
      ins += `<li><span>${svg("up")}</span><div>درآمد از <b>${fa(D.inc[0], 0)}</b> میلیون در ${L[0]} به <b>${fa(D.inc[11], 0)}</b> میلیون در ${L[11]} رسیده است.</div></li>`;
    else
      ins += `<li><span>${svg("up")}</span><div>درآمد ثبت‌شده در این بازه: <b>${fa(totInc, 1)}</b> میلیون تومان.</div></li>`;
    if (totExp > 0)
      ins += `<li><span>${svg("pie")}</span><div>بیشترین هزینه ماهانه در <b>${L[worstExp]}</b> بوده: ${fa(D.exp[worstExp], 1)} میلیون تومان.</div></li>`;
    if (m1 != null && m4 != null)
      ins += `<li><span>${svg(m4 >= m1 ? "up" : "down")}</span><div>حاشیه سود از <b>${fa(m1, 1)}٪</b> در ${QN[0]} به <b>${fa(m4, 1)}٪</b> در ${QN[3]} ${m4 >= m1 ? "بهتر" : "کمتر"} شده است.</div></li>`;
    if (totExp > 0)
      ins += `<li><span>${svg("home")}</span><div><b>${CR.names[0]}</b> حدود <b>${fa(topShare, 0)}٪</b> از کل هزینه‌ها را می‌گیرد.</div></li>`;
    root.innerHTML = `<section class="kpis">${tile(0, "سود خالص بازه", "--s3", fa(totNet, 0), "م.ت", totInc > 0 ? `حاشیه ${fa((totNet / totInc) * 100, 1)}٪` : "بدون درآمد ثبت‌شده")}${tile(1, "بهترین ماه", "--s1", L[best], "", `سود ${fa(net[best], 1)} میلیون تومان`)}${tile(2, "میانگین پس‌انداز ماهانه", "--s3", fa(totNet / 12, 1), "م.ت", "در هر ماه")}${tile(3, "رشد درآمد", "--s1", growth == null ? "—" : `${fa(growth, 1)}٪`, "", growth == null ? "مبنای مقایسه ندارد" : `${L[11]} نسبت به ${L[0]}`)}</section><section class="grid2"><article class="card glass rise" style="--i:4"><div class="head"><div><h2>سود خالص</h2><p>درآمد منهای هزینه، میلیون تومان</p></div><div class="seg" id="r-seg" role="group" aria-label="دوره"><button data-m="m" aria-pressed="true">ماهانه</button><button data-m="q" aria-pressed="false">فصلی</button></div></div><div id="r-chart">${CHARTBOX}</div></article><article class="card glass rise" style="--i:5"><div class="head" style="margin-bottom:12px"><div><h2>نکات کلیدی</h2><p>برداشت از داده‌های ۱۲ ماه</p></div></div><ul class="ins">${ins}</ul></article></section><article class="card glass rise" style="--i:6"><div class="head"><div><h2>صورت سود و زیان</h2><p>به تفکیک سه‌ماهه، میلیون تومان</p></div></div><div class="tbl"><table><thead><tr><th>شرح</th>${QN.map((q) => `<th class="num">${q}</th>`).join("")}<th class="num">جمع</th></tr></thead><tbody>${tb}</tbody></table></div></article>`;
    let ch = null;
    function chart(m) {
      if (ch) ch.stop();
      const box = $("#r-chart", root);
      box.innerHTML = CHARTBOX;
      ch =
        m === "m"
          ? barChart($(".chart-wrap", box), L, net, {
              color: "--s3",
              names: ["سود خالص"],
            })
          : barChart(
              $(".chart-wrap", box),
              QN,
              Q.map((q) => q.inc - q.exp),
              { color: "--s3", names: ["سود خالص"] },
            );
    }
    $("#r-seg", root).addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      document.querySelectorAll("#r-seg button").forEach((x) => {
        x.setAttribute("aria-pressed", x === b);
      });
      chart(b.dataset.m);
    });
    chart("m");
  }

  /* ----- تنظیمات ----- */
  function themePref() {
    try {
      return localStorage.getItem("avin-theme") || "system";
    } catch (e) {
      return "system";
    }
  }
  function setTheme(m) {
    if (m === "system") {
      document.documentElement.removeAttribute("data-theme");
      try {
        localStorage.removeItem("avin-theme");
      } catch (e) {}
    } else {
      document.documentElement.setAttribute("data-theme", m);
      try {
        localStorage.setItem("avin-theme", m);
      } catch (e) {}
    }
  }
  function syncTheme() {
    const p = themePref();
    document.querySelectorAll("#p-theme button").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.m === p);
    });
  }
  $("#theme").addEventListener("click", () => {
    setTimeout(syncTheme, 0);
  });
  function storeText() {
    if (!U.real)
      return "حساب نمونه ذخیره نمی‌شود؛ هر بار که صفحه را باز کنید به حالت اولیه برمی‌گردد.";
    if (store.err === "ls")
      return "ذخیره‌سازی در این مرورگر در دسترس نیست؛ داده‌ها فقط تا بستن صفحه می‌مانند.";
    if (store.mode === "db")
      return "داده‌های این کاربر در فضای خصوصی حساب شما ذخیره می‌شود و بین دستگاه‌ها همگام است.";
    if (store.mode === "local")
      return "داده‌های این کاربر فقط در همین مرورگر ذخیره می‌شود (روی دستگاه دیگر دیده نمی‌شود).";
    return "در حال آماده‌سازی ذخیره‌سازی…";
  }

  /* devices: current device from userAgent, city from IP (best effort) */
  const CITY_FA = {
    Tehran: "تهران",
    Isfahan: "اصفهان",
    Esfahan: "اصفهان",
    Mashhad: "مشهد",
    Shiraz: "شیراز",
    Tabriz: "تبریز",
    Karaj: "کرج",
    Qom: "قم",
    Ahvaz: "اهواز",
    Kermanshah: "کرمانشاه",
    Urmia: "ارومیه",
    Rasht: "رشت",
    Yazd: "یزد",
    Zahedan: "زاهدان",
    Hamadan: "همدان",
    Kerman: "کرمان",
    Arak: "اراک",
    Ardabil: "اردبیل",
    Bandar_Abbas: "بندرعباس",
    "Bandar Abbas": "بندرعباس",
    Sari: "ساری",
    Qazvin: "قزوین",
    Zanjan: "زنجان",
    Gorgan: "گرگان",
    Sanandaj: "سنندج",
    Bushehr: "بوشهر",
    Birjand: "بیرجند",
  };
  let curCity = "";
  function devName() {
    const u = navigator.userAgent || "";
    const os = /Windows/.test(u)
      ? "ویندوز"
      : /Android/.test(u)
        ? "اندروید"
        : /iPhone|iPad|iPod/.test(u)
          ? "iOS"
          : /Mac OS X|Macintosh/.test(u)
            ? "مک"
            : /Linux|X11/.test(u)
              ? "لینوکس"
              : "دستگاه";
    const br = /Edg\//.test(u)
      ? "Edge"
      : /OPR\//.test(u)
        ? "Opera"
        : /Firefox\//.test(u)
          ? "Firefox"
          : /Chrome\/|CriOS/.test(u)
            ? "Chrome"
            : /Safari\//.test(u)
              ? "Safari"
              : "مرورگر";
    return `${br} روی ${os}`;
  }
  function agoFa(ts) {
    const m = Math.round((Date.now() - ts) / 6e4);
    if (m < 2) return "اکنون فعال";
    if (m < 60) return `${fa(m)} دقیقه پیش`;
    const h = Math.round(m / 60);
    if (h < 24) return `${fa(h)} ساعت پیش`;
    return `${fa(Math.round(h / 24))} روز پیش`;
  }
  function trackDevice(P) {
    const k = devName();
    const dv = (P.dv = P.dv || []);
    let cur = dv.filter((d) => d.k === k)[0];
    if (cur) dv.splice(dv.indexOf(cur), 1);
    else cur = { k, c: "" };
    cur.ts = Date.now();
    if (curCity) cur.c = curCity;
    dv.unshift(cur);
    if (dv.length > 6) dv.length = 6;
    P.sess = dv.map((d, i) => [
      d.k + (d.c ? ` · ${d.c}` : ""),
      i === 0 ? "دستگاه فعلی · اکنون فعال" : agoFa(d.ts),
    ]);
  }
  function lookupCity(done) {
    if (curCity) return done();
    const ac = window.AbortController ? new AbortController() : null;
    const t = setTimeout(() => {
      ac && ac.abort();
    }, 4000);
    fetch("https://ipapi.co/json/", ac ? { signal: ac.signal } : {})
      .then((r) => r.json())
      .then((j) => {
        const c = (j && j.city) || "";
        curCity = CITY_FA[c] || c;
      })
      .catch(() => {})
      .then(() => {
        clearTimeout(t);
        done();
      });
  }
  function pagePrefs(root) {
    const P = U.pf;
    const N = P.N;
    let twofa = P.twofa;
    let sess = P.sess;
    const real = U.real;
    let delArm = false;
    if (real) {
      trackDevice(P);
      sess = P.sess;
    }
    function sessHtml() {
      return sess
        .map(
          (s, i) =>
            `<div class="sess"><span class="tx-ic">${svg("card")}</span><div style="flex:1"><b>${s[0]}</b><small>${s[1]}</small></div>${i === 0 ? pill("ok", "فعلی") : ""}</div>`,
        )
        .join("");
    }
    root.innerHTML = `<div class="cols2"><div class="stack-v"><article class="card glass rise" style="--i:0"><div class="head"><div><h2>پروفایل</h2><p>اطلاعات نمایش‌داده‌شده در آوین</p></div></div><form id="p-form" class="form"><div class="field"><label for="p-name">نام و نام خانوادگی</label><input class="inp" id="p-name" maxlength="30" value="${U.name}" required></div><div class="field"><label for="p-role">عنوان حساب</label><input class="inp" id="p-role" maxlength="30" value="${U.role}"></div>${real ? `<div class="field full"><label for="p-bal0">موجودی اولیه حساب (میلیون تومان)</label><input class="inp" id="p-bal0" inputmode="decimal" autocomplete="off" value="${U.bal0}"></div>` : ""}<div class="full"><button class="btn" type="submit">ذخیره تغییرات</button></div></form></article><article class="card glass rise" style="--i:1"><div class="head"><div><h2>ظاهر</h2><p>حالت نمایش برنامه</p></div><div class="seg" id="p-theme" role="group" aria-label="حالت نمایش"><button data-m="system" aria-pressed="false">سیستم</button><button data-m="light" aria-pressed="false">روشن</button><button data-m="dark" aria-pressed="false">تیره</button></div></div><p style="margin:0;color:var(--fg3);font-size:13px">حالت «سیستم» از تنظیم دستگاه شما پیروی می‌کند.</p></article><article class="card glass rise" style="--i:2"><div class="head" style="margin-bottom:8px"><div><h2>ذخیره‌سازی</h2></div></div><p id="p-store" style="margin:0;color:var(--fg2);font-size:13.5px;line-height:1.9">${storeText()}</p></article></div><div class="stack-v"><article class="card glass rise" style="--i:3"><div class="head" style="margin-bottom:4px"><div><h2>اعلان‌ها</h2></div></div><div id="p-notif"></div></article><article class="card glass rise" style="--i:4"><div class="head" style="margin-bottom:4px"><div><h2>امنیت</h2></div></div><div id="p-sec"></div></article>${real ? '<article class="card glass rise" style="--i:5"><div class="head" style="margin-bottom:8px"><div><h2>حذف کاربر</h2><p>همه تراکنش‌ها، کارت‌ها و تنظیمات این کاربر برای همیشه پاک می‌شود.</p></div></div><button class="btn ghost danger" type="button" id="p-deluser">حذف این کاربر</button></article>' : ""}</div></div>`;
    function nHtml() {
      $("#p-notif").innerHTML =
        tgl(
          "budget",
          "هشدار سقف بودجه",
          "وقتی یک دسته به ۸۵٪ سقف رسید",
          N.budget,
        ) +
        tgl(
          "big",
          "تراکنش‌های بالای ۱۰ میلیون",
          "اعلان فوری برای مبالغ بزرگ",
          N.big,
        ) +
        tgl("weekly", "خلاصه هفتگی", "هر شنبه صبح", N.weekly) +
        tgl("news", "اخبار و بروزرسانی‌ها", "حداکثر ماهی یک‌بار", N.news);
    }
    function sHtml() {
      $("#p-sec").innerHTML =
        `${tgl("twofa", "ورود دومرحله‌ای", "نمایشی؛ در نسخهٔ واقعی به سرور نیاز دارد", twofa)}<div style="margin-top:8px"><b style="font-size:13px">دستگاه‌های وارد شده</b>${sessHtml()}</div>${sess.length > 1 ? '<button class="btn ghost" type="button" id="p-out" style="margin-top:12px">خروج از سایر دستگاه‌ها</button>' : ""}`;
    }
    nHtml();
    sHtml();
    syncTheme();
    if (real)
      lookupCity(() => {
        if (!curCity || !document.body.contains(root)) return;
        trackDevice(P);
        sess = P.sess;
        sHtml();
      });
    $("#p-form").addEventListener("submit", (e) => {
      e.preventDefault();
      U.name = clean($("#p-name").value) || U.name;
      U.role = clean($("#p-role").value) || U.role;
      let needReload = false;
      if (real) {
        const b = parseFloat(en($("#p-bal0").value));
        if (!isNaN(b) && b !== U.bal0) {
          U.bal0 = b;
          needReload = true;
        }
      }
      setUserUI();
      renderDashCard();
      toast("تغییرات ذخیره شد");
      if (needReload) reloadAll(false);
    });
    $("#p-theme").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      setTheme(b.dataset.m);
      syncTheme();
    });
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tg]");
      const o = e.target.closest("#p-out");
      const dl = e.target.closest("#p-deluser");
      if (b) {
        const k = b.dataset.tg;
        if (k === "twofa") {
          twofa = P.twofa = !twofa;
          sHtml();
          toast(
            twofa ? "ورود دومرحله‌ای فعال شد" : "ورود دومرحله‌ای غیرفعال شد",
          );
        } else {
          N[k] = !N[k];
          nHtml();
          toast("تنظیم اعلان ذخیره شد");
        }
        const el = $(`[data-tg="${k}"]`, root);
        if (el) el.focus();
      } else if (o) {
        if (real) P.dv = P.dv.slice(0, 1);
        sess = P.sess = sess.slice(0, 1);
        sHtml();
        toast("از سایر دستگاه‌ها خارج شدید");
      } else if (dl) {
        if (!delArm) {
          delArm = true;
          dl.textContent = "مطمئن هستید؟ برای حذف دوباره بزنید";
          dl.classList.remove("ghost");
          dl.classList.add("danger");
          /* clicking anywhere else (or pressing Escape) cancels the armed state */
          const cancelDel = (ev) => {
            const btn = document.getElementById("p-deluser");
            if (!btn || !document.body.contains(btn)) {
              document.removeEventListener("click", cancelDel, true);
              document.removeEventListener("keydown", cancelDel, true);
              return;
            }
            if (ev.type === "click" && ev.target.closest("#p-deluser")) return;
            if (ev.type === "keydown" && ev.key !== "Escape") return;
            document.removeEventListener("click", cancelDel, true);
            document.removeEventListener("keydown", cancelDel, true);
            delArm = false;
            btn.textContent = "حذف این کاربر";
            btn.classList.add("ghost");
          };
          document.addEventListener("click", cancelDel, true);
          document.addEventListener("keydown", cancelDel, true);
        } else {
          const gone = U;
          users = users.filter((u) => u !== gone);
          switchUser(users[0], true);
          toast(`کاربر «${gone.name}» حذف شد`);
        }
      }
    });
  }

  /* ----- users ----- */
  const clean = (s) =>
    String(s)
      .replace(/[<>&"'`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const DATA0 = DATA;
  const GOALS0 = GOALS;
  let uidN = 0;
  const dashDate = dashSub.split(" · ")[0];
  const SEED_B = [
    { n: "مسکن و اجاره", l: 60, s: 54 },
    { n: "خوراک و خرید", l: 30, s: 33 },
    { n: "حمل‌ونقل", l: 15, s: 10.5 },
    { n: "نرم‌افزار و ابزار", l: 12, s: 9.6 },
    { n: "بازاریابی", l: 20, s: 18.5 },
    { n: "سلامت و بیمه", l: 10, s: 4 },
    { n: "تفریح و سفر", l: 8, s: 7.2 },
  ];
  const BASE_BH = {
    act: [118, 121, 115, 130, 126, 136.8],
    line: [140, 140, 145, 150, 150, 155],
  };
  function newPrefs() {
    return {
      N: { budget: true, big: true, weekly: false, news: false },
      twofa: false,
      sess: [["این دستگاه · تهران", "دستگاه فعلی · اکنون فعال"]],
    };
  }
  let users = [
    {
      id: "u1",
      main: true,
      real: false,
      name: "نیما کاظمی",
      role: "حساب نمونه",
      bal0: 2200,
      data: DATA0,
      tx: BASE_TX,
      goals: GOALS0,
      budget: JSON.parse(JSON.stringify(SEED_B)),
      bh: { act: BASE_BH.act.slice(), line: BASE_BH.line.slice() },
      cards: defCards(),
      pf: {
        N: { budget: true, big: true, weekly: false, news: false },
        twofa: true,
        sess: [
          ["مک‌بوک پرو · تهران", "دستگاه فعلی · اکنون فعال"],
          ["آیفون · تهران", "۲ ساعت پیش"],
          ["ویندوز · اصفهان", "۳ روز پیش"],
        ],
      },
    },
  ];
  U = users[0];
  function makeReal(name, role) {
    uidN++;
    return {
      id: `r${Date.now().toString(36)}${uidN}${Math.floor(Math.random() * 1e4).toString(36)}`,
      main: false,
      real: true,
      name,
      role,
      bal0: 0,
      tx: [],
      goals: [],
      budget: [],
      cards: [],
      pf: newPrefs(),
      data: null,
    };
  }

  /* real-data engine: every number on a real user's pages is computed from U.tx */
  function winCfg() {
    const today = sod(Date.now());
    const k0 = jKey(Date.now()) - 11;
    return {
      today,
      k0,
      7: {
        n: 7,
        plen: 7,
        loc: function (ts) {
          return Math.floor((sod(ts) - (today - 6 * DAY)) / DAY);
        },
      },
      30: {
        n: 10,
        plen: 10,
        loc: function (ts) {
          return Math.floor((sod(ts) - (today - 29 * DAY)) / (3 * DAY));
        },
      },
      365: {
        n: 12,
        plen: 12,
        loc: function (ts) {
          return jKey(ts) - k0;
        },
      },
    };
  }
  function buildData(u) {
    const tx = u.tx.filter((t) => t.s === "ok");
    const W = winCfg();
    const res = {};
    [7, 30, 365].forEach((p) => {
      const c = W[p];
      const inc = [];
      const exp = [];
      let pi = 0;
      let pe = 0;
      let pre = 0;
      let i;
      for (i = 0; i < c.n; i++) {
        inc.push(0);
        exp.push(0);
      }
      tx.forEach((t) => {
        const j = c.loc(t.ts);
        if (j >= c.n) return;
        if (j < 0) pre += t.a;
        if (j >= 0) {
          if (t.a > 0) inc[j] += t.a;
          else exp[j] -= t.a;
        } else if (j >= -c.plen) {
          if (t.a > 0) pi += t.a;
          else pe -= t.a;
        }
      });
      const labels = [];
      for (i = 0; i < c.n; i++) {
        if (p === 7)
          labels.push(
            new Intl.DateTimeFormat("fa-IR", { weekday: "long" }).format(
              new Date(W.today - (6 - i) * DAY),
            ),
          );
        else if (p === 30) {
          const jp = jParts(W.today - (29 - 3 * i - 2) * DAY);
          labels.push(`${pd(jp.d)} ${MONTHS[jp.m - 1]}`);
        } else labels.push(MONTHS[(W.k0 + i) % 12]);
      }
      const si = sum(inc);
      const se = sum(exp);
      res[p] = {
        labels,
        inc: inc.map(r4),
        exp: exp.map(r4),
        dInc: pi > 0 ? (si / pi - 1) * 100 : null,
        dExp: pe > 0 ? (se / pe - 1) * 100 : null,
        pre: r4(pre),
        sub: `میلیون تومان · ${p === 7 ? "روزانه، ۷ روز گذشته" : p === 30 ? "هر سه روز، ۳۰ روز گذشته" : "ماهانه، ۱۲ ماه گذشته"}`,
      };
    });
    return res;
  }
  function rebuild(u) {
    if (u.real) {
      u.tx.sort((a, b) => b.ts - a.ts);
      u.data = buildData(u);
    }
  }
  function catsFor(p) {
    if (!U.real) return CATS;
    const c = winCfg()[p];
    const map = {};
    let tot = 0;
    U.tx.forEach((t) => {
      if (t.s !== "ok" || t.a >= 0) return;
      const j = c.loc(t.ts);
      if (j < 0 || j >= c.n) return;
      map[t.c] = (map[t.c] || 0) - t.a;
      tot -= t.a;
    });
    if (!tot) return [];
    const arr = Object.keys(map)
      .map((n) => ({
        n,
        v: map[n],
      }))
      .sort((a, b) => b.v - a.v);
    const top = arr.length > 4 ? arr.slice(0, 3) : arr;
    const rest = arr.length > 4 ? arr.slice(3) : [];

    const out = top.map((x) => ({
      n: x.n,
      v: x.v,
    }));

    if (rest.length) out.push({ n: "سایر", v: sum(rest.map((x) => x.v)) });
    return out.map((x, i) => ({
      n: x.n,
      p: (x.v / tot) * 100,
      c: ["--s1", "--s2", "--s3", "--s4"][i],
    }));
  }

  /* persistence: private per-viewer db documents when available, otherwise this browser */
  const store = {
    mode: "pending",
    col: null,
    last: {},
    snap: "",
    busy: false,
    err: "",
  };
  function snapshotDocs() {
    const docs = {};
    const ids = [];
    users.forEach((u) => {
      if (!u.real) return;
      ids.push(u.id);
      const chunks = [];
      const n = 800;
      let i;
      for (i = 0; i < u.tx.length; i += n) chunks.push(u.tx.slice(i, i + n));
      docs[`user-${u.id}`] = {
        id: u.id,
        name: u.name,
        role: u.role,
        bal0: u.bal0,
        cards: u.cards,
        budget: u.budget,
        goals: u.goals,
        pf: u.pf,
        chunks: chunks.length,
        count: u.tx.length,
      };
      chunks.forEach((c, k) => {
        docs[`txs-${u.id}-${k}`] = { list: c };
      });
    });
    if (ids.length) docs.meta = { ids, cur: U.real ? U.id : "", v: 1 };
    return docs;
  }
  function flush() {
    if (store.mode === "pending" || store.busy) return Promise.resolve();
    store.busy = true;
    const docs = snapshotDocs();
    let p;
    if (store.mode === "db") {
      p = Promise.resolve();
      Object.keys(docs).forEach((id) => {
        p = p.then(() => {
          const js = JSON.stringify(docs[id]);
          if (store.last[id] === js) return;
          return store.col
            .doc(id)
            .set(docs[id])
            .then(() => {
              store.last[id] = js;
            });
        });
      });
      Object.keys(store.last).forEach((id) => {
        if (!(id in docs))
          p = p.then(() =>
            store.col
              .doc(id)
              .delete()
              .then(() => {
                delete store.last[id];
              }),
          );
      });
    } else {
      p = new Promise((res) => {
        try {
          if (Object.keys(docs).length || localStorage.getItem("avin-v1"))
            localStorage.setItem("avin-v1", JSON.stringify(docs));
          store.err = "";
        } catch (e) {
          store.err = "ls";
        }
        res();
      });
    }
    return p
      .catch(() => {
        if (store.mode === "db") {
          store.mode = "local";
          store.last = {};
          store.snap = "";
        } else store.err = "ls";
      })
      .then(() => {
        store.busy = false;
      });
  }
  function adopt(docs) {
    const meta = docs.meta;
    if (!meta || !meta.ids) return;
    meta.ids.forEach((id) => {
      const d = docs[`user-${id}`];
      if (!d) return;
      let tx = [];
      let k;
      for (k = 0; k < (d.chunks || 0); k++) {
        const c = docs[`txs-${id}-${k}`];
        if (c && c.list) tx = tx.concat(c.list);
      }
      const u = makeReal(
        clean(d.name || "کاربر"),
        clean(d.role || "حساب شخصی"),
      );
      u.id = d.id;
      u.bal0 = +d.bal0 || 0;
      u.tx = tx;
      u.cards = (d.cards || []).map((c) => {
        if (!c.f && typeof c.exp === "string") {
          const a = c.exp.split("/");
          if (a.length === 2) c.exp = `${a[1]}/${a[0]}`;
          c.f = 1;
        }
        return c;
      });
      u.budget = d.budget || [];
      u.goals = d.goals || [];
      u.pf = d.pf || newPrefs();
      rebuild(u);
      users.push(u);
    });
    const cur = users.filter((u) => u.id === meta.cur)[0];
    if (cur) switchUser(cur, true);
    else renderUMenu();
  }
  function storeInit() {
    let mode = "local";
    let col = null;
    function read() {
      if (mode === "db") {
        return Promise.race([
          col.get(),
          new Promise((_, rej) => {
            setTimeout(() => {
              rej(new Error("timeout"));
            }, 9000);
          }),
        ]).then((snap) => {
          const docs = {};
          store.last = {};
          snap.docs.forEach((d) => {
            const o = JSON.parse(JSON.stringify(d.data()));
            docs[d.id] = o;
            store.last[d.id] = JSON.stringify(o);
          });
          return docs;
        });
      }
      let raw = null;
      try {
        raw = localStorage.getItem("avin-v1");
      } catch (e) {}
      return Promise.resolve(raw ? JSON.parse(raw) : {});
    }
    let setup = Promise.resolve();
    if (window.claude && window.claude.use) {
      setup = Promise.all([window.claude.use("db"), window.claude.use("user")])
        .then((r) => {
          if (!r[0] || !r[1]) return;
          return r[1].id().then((id) => {
            if (id) {
              col = r[0].collection(`data/users/${id}`);
              mode = "db";
            }
          });
        })
        .catch(() => {});
    }
    setup
      .then(read)
      .catch(() => {
        mode = "local";
        store.last = {};
        return read();
      })
      .catch(() => ({}))
      .then((docs) => {
        store.mode = mode;
        store.col = col;
        adopt(docs || {});
        store.snap = JSON.stringify(snapshotDocs());
        const ps = $("#p-store");
        if (ps) ps.textContent = storeText();
      });
  }
  setInterval(() => {
    if (store.mode === "pending") return;
    const s = JSON.stringify(snapshotDocs());
    if (s !== store.snap) {
      store.snap = s;
      flush();
    }
  }, 1500);
  addEventListener("pagehide", () => {
    if (store.mode === "local") {
      try {
        const d = snapshotDocs();
        if (Object.keys(d).length || localStorage.getItem("avin-v1"))
          localStorage.setItem("avin-v1", JSON.stringify(d));
      } catch (e) {}
    }
  });

  /* shell: header user, banner, dashboard card, side budget */
  function setSideBudget() {
    let L = 0;
    let Sp = 0;
    U.budget.forEach((b) => {
      L += b.l;
      Sp += bSpent(b);
    });
    const p = L ? Math.round((Sp / L) * 100) : 0;
    $("#sb-txt").textContent = L
      ? `${fa(p)}٪ از سقف هزینه مصرف شده است`
      : "هنوز بودجه‌ای تعریف نشده است";
    $("#sb-bar").style.width = `${Math.min(100, p)}%`;
  }
  function renderDashCard() {
    const c = U.cards[0];
    const box = $("#d-card");
    box.innerHTML = c
      ? `<div class="ccard ${c.cl}${c.frz ? " frz" : ""}" aria-label="${c.n}"><div class="r1"><div class="chip"></div><small>${c.n} · آوین</small></div><div class="no">•••• •••• •••• ${c.no}</div><div class="r3"><div><small>صاحب کارت</small><b>${U.name}</b></div><div><small>انقضا</small><b>${c.exp}</b></div></div></div>`
      : '<div class="ccard empty">کارتی ثبت نشده<small><a href="#cards" style="color:var(--accent);font-weight:600;text-decoration:none">افزودن کارت</a></small></div>';
  }
  function renderBanner() {
    const b = $("#d-banner");
    if (!U.real)
      b.innerHTML =
        '<div class="banner glass"><span>این حساب نمونه است و همه داده‌هایش ساختگی‌اند. برای ثبت داده واقعی، یک کاربر جدید بسازید.</span><button class="btn" type="button" data-act="add-user">+ افزودن کاربر جدید</button></div>';
    else if (!U.tx.length)
      b.innerHTML =
        '<div class="banner glass ctr"><span>هنوز تراکنشی ثبت نشده است. داشبورد، بودجه و گزارش‌ها از تراکنش‌های شما ساخته می‌شوند.</span><span style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="button" data-act="add-tx">+ افزودن تراکنش</button><button class="btn ghost" type="button" data-act="import">وارد کردن صورت‌حساب</button></span></div>';
    else b.innerHTML = "";
  }
  function renderUMenu() {
    $("#umenu-list").innerHTML = users
      .map(
        (u) =>
          `<button type="button" role="menuitemradio" aria-checked="${u === U}" class="uitem" data-u="${u.id}"><span class="av">${u.name.charAt(0)}</span><span class="ui"><b>${u.name}</b><small>${u.role}${u.main ? "" : ""}</small></span>${u === U ? svg("ok") : ""}</button>`,
      )
      .join("");
  }
  function setUserUI() {
    $("#user-btn .av").textContent = U.name.charAt(0);
    $("#user-btn b").textContent = U.name;
    $("#user-btn small").textContent = U.role;
    dashSub = `${dashDate} · ${U.main ? "حساب نمونه · داده‌های ساختگی" : `حساب ${U.name}`}`;
    const rid = ROUTES[lastId] ? lastId : "dashboard";
    $("#today").textContent = ROUTES[rid].s || dashSub;
    renderUMenu();
  }
  function resetViews() {
    Object.keys(views).forEach((k) => {
      if (k === "dashboard") return;
      const n = views[k].cloneNode(false);
      n.hidden = true;
      views[k].replaceWith(n);
      views[k] = n;
    });
    rendered = {};
    pageTx.draw = null;
  }
  function reloadAll(full) {
    rebuild(U);
    DATA = U.data;
    TX = U.tx.slice(0, 6);
    ALL = U.tx;
    GOALS = U.goals;
    resetViews();
    goalForm = false;
    renderKPIs();
    drawChart(!!full);
    renderDonut();
    renderTx();
    renderGoals();
    renderDashCard();
    renderBanner();
    setSideBudget();
    setUserUI();
    renderBell();
    if (full) lastId = null;
    route();
  }
  function switchUser(u, silent) {
    U = u;
    S.q = "";
    $("#q").value = "";
    reloadAll(true);
    if (!silent) toast(`حساب «${U.name}» فعال شد`);
  }

  /* modals */
  let lastFocus = null;
  let mDepth = 0;
  let pendingBack = 0;
  function openM(id, focusSel) {
    lastFocus = document.activeElement;
    $(`#${id}`).hidden = false;
    if (!mDepth) {
      try {
        history.pushState({ avinModal: 1 }, "");
        mDepth = 1;
      } catch (e) {}
    }
    const f = $(focusSel);
    if (f) f.focus();
  }
  function closeModals(fromPop) {
    let any = false;
    document.querySelectorAll(".modal").forEach((m) => {
      if (!m.hidden) {
        m.hidden = true;
        any = true;
      }
    });
    if (any && lastFocus && lastFocus.focus) lastFocus.focus();
    if (fromPop === true) mDepth = 0;
    else if (mDepth) {
      mDepth = 0;
      pendingBack++;
      try {
        history.back();
      } catch (e) {
        pendingBack--;
      }
    }
  }
  addEventListener("popstate", () => {
    if (pendingBack > 0) {
      pendingBack--;
      return;
    }
    if (mDepth) closeModals(true);
  });
  function closeMenu() {
    $("#umenu").hidden = true;
    $("#user-btn").setAttribute("aria-expanded", "false");
    closeN();
  }
  function placeMenu() {
    const m = $("#umenu");
    if (m.hidden) return;
    const r = $("#user-btn").getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = m.offsetWidth;
    let left = r.left;
    if (left + w > vw - 16) left = r.right - w;
    left = Math.max(16, Math.min(left, vw - w - 16));
    m.style.left = `${left}px`;
    m.style.top = `${Math.max(8, r.bottom + 8)}px`;
    m.style.maxHeight = `${Math.max(160, innerHeight - r.bottom - 24)}px`;
  }
  addEventListener("resize", placeMenu);
  addEventListener("scroll", placeMenu, { passive: true });
  /* notifications */
  function notifList() {
    const P = U.pf;
    const N = P.N;
    const out = [];
    const now = Date.now();
    if (!U.real)
      return [
        {
          id: "s1",
          c: "var(--warn)",
          t: "دسته «بازاریابی» به ۹۱٪ سقف بودجه رسیده است",
          s: "نمونه · این ماه",
          h: "#budget",
        },
        {
          id: "s2",
          c: "var(--s2)",
          t: "پرداخت بزرگ: شرکت آریا · ۴۲٫۵ میلیون تومان",
          s: "نمونه · دیروز",
          h: "#transactions",
        },
        {
          id: "s3",
          c: "var(--s1)",
          t: "خلاصه هفتگی شما آماده است",
          s: "نمونه · شنبه",
          h: "#reports",
        },
      ];
    if (!U.tx.length && !U.budget.length)
      out.push({
        id: "w0",
        c: "var(--s3)",
        t: "به آوین خوش آمدید",
        s: "با ثبت اولین تراکنش، اعلان‌ها اینجا ظاهر می‌شوند.",
        h: "#transactions",
      });
    if (N.budget)
      U.budget.forEach((b) => {
        if (!b.l) return;
        const p = Math.round((bSpent(b) / b.l) * 100);
        if (p < 85) return;
        const over = p >= 100;
        out.push({
          id: `b:${b.n}:${jKey(now)}:${over ? 2 : 1}`,
          c: over ? "var(--bad)" : "var(--warn)",
          t: over
            ? `دسته «${b.n}» از سقف بودجه گذشته است (${fa(p)}٪)`
            : `دسته «${b.n}» به ${fa(p)}٪ سقف بودجه رسیده است`,
          s: "این ماه",
          h: "#budget",
        });
      });
    if (N.big) {
      let c = 0;
      U.tx.forEach((t) => {
        if (
          c >= 5 ||
          t.s !== "ok" ||
          Math.abs(t.a) < 10 ||
          now - t.ts > 30 * 864e5
        )
          return;
        c++;
        out.push({
          id: `big:${t.id}`,
          c: t.a > 0 ? "var(--good)" : "var(--s2)",
          t: `${(t.a > 0 ? "واریز بزرگ: " : "پرداخت بزرگ: ") + (t.n || t.c)} · ${fa(Math.abs(t.a), 1)} میلیون تومان`,
          s: txDate(t),
          h: "#transactions",
        });
      });
    }
    if (N.weekly && U.tx.length) {
      let i = 0;
      let e = 0;
      U.tx.forEach((t) => {
        if (t.s === "ok" && now - t.ts <= 7 * 864e5) {
          if (t.a > 0) i += t.a;
          else e -= t.a;
        }
      });
      out.push({
        id: `w:${Math.floor(now / (7 * 864e5))}`,
        c: "var(--s1)",
        t: `خلاصه هفتگی: درآمد ${fa(i, 1)} · هزینه ${fa(e, 1)} میلیون تومان`,
        s: "۷ روز گذشته",
        h: "#reports",
      });
    }
    return out;
  }
  function notifState() {
    const L = notifList();
    const seen = U.pf.seen || (U.pf.seen = []);
    return { L, seen, un: L.filter((n) => !seen.includes(n.id)).length };
  }
  function renderBell() {
    const st = notifState();
    const d = $("#bell .dot");
    if (d) d.style.display = st.un ? "" : "none";
    $("#bell").setAttribute(
      "aria-label",
      st.un ? `اعلان‌ها · ${fa(st.un)} خوانده‌نشده` : "اعلان‌ها",
    );
    return st;
  }
  function renderNPanel() {
    const st = renderBell();
    $("#nmenu").innerHTML =
      `<div class="nhead"><b>اعلان‌ها</b>${st.un ? '<button class="link-btn" type="button" id="n-all">علامت‌گذاری همه به‌عنوان خوانده</button>' : ""}</div>${
        st.L.length
          ? st.L.map((n) => {
              const u = !st.seen.includes(n.id);
              return `<button type="button" class="nitem${u ? " unread" : ""}" data-nid="${n.id}" data-h="${n.h}"><i style="background:${n.c}"></i><span><b>${n.t}</b><small>${n.s}</small></span></button>`;
            }).join("")
          : '<div class="nempty">اعلان تازه‌ای ندارید.</div>'
      }`;
  }
  function placeN() {
    const m = $("#nmenu");
    if (m.hidden) return;
    const r = $("#bell").getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = m.offsetWidth;
    let left = r.left;
    if (left + w > vw - 16) left = r.right - w;
    left = Math.max(16, Math.min(left, vw - w - 16));
    m.style.left = `${left}px`;
    m.style.top = `${Math.max(8, r.bottom + 8)}px`;
    m.style.maxHeight = `${Math.max(160, innerHeight - r.bottom - 24)}px`;
  }
  function closeN() {
    const m = $("#nmenu");
    if (m) m.hidden = true;
    const b = $("#bell");
    if (b) b.setAttribute("aria-expanded", "false");
  }
  addEventListener("resize", placeN);
  addEventListener("scroll", placeN, { passive: true });
  $("#bell").addEventListener("click", function (e) {
    e.stopPropagation();
    const o = $("#nmenu").hidden;
    $("#umenu").hidden = true;
    $("#user-btn").setAttribute("aria-expanded", "false");
    if (o) {
      renderNPanel();
      $("#nmenu").hidden = false;
      this.setAttribute("aria-expanded", "true");
      placeN();
    } else closeN();
  });
  $("#nmenu").addEventListener("click", (e) => {
    const all = e.target.closest("#n-all");
    const b = e.target.closest("[data-nid]");
    if (all) {
      const st = notifState();
      st.L.forEach((n) => {
        if (!st.seen.includes(n.id)) st.seen.push(n.id);
      });
      renderNPanel();
      return;
    }
    if (b) {
      const sn = notifState().seen;
      if (!sn.includes(b.dataset.nid)) sn.push(b.dataset.nid);
      if (sn.length > 300) sn.splice(0, sn.length - 300);
      renderBell();
      closeN();
      location.hash = b.dataset.h.slice(1);
    }
  });
  setInterval(renderBell, 2000);
  setTimeout(renderBell, 0);
  $("#user-btn").addEventListener("click", function (e) {
    e.stopPropagation();
    closeN();
    const o = $("#umenu").hidden;
    $("#umenu").hidden = !o;
    this.setAttribute("aria-expanded", o);
    if (o) placeMenu();
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".uwrap,#umenu,#bell,#nmenu")) closeMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu();
      closeModals();
    }
  });
  $("#umenu").addEventListener("click", (e) => {
    const b = e.target.closest(".uitem");
    if (!b) return;
    if (b.id === "u-add") {
      closeMenu();
      openUserModal();
    } else {
      const u = users.filter((x) => x.id === b.dataset.u)[0];
      closeMenu();
      if (u && u !== U) switchUser(u);
    }
  });
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m) closeModals();
    });
  });
  document.querySelectorAll("[data-close]").forEach((b) => {
    b.addEventListener("click", closeModals);
  });

  function openUserModal() {
    $("#um-name").value = "";
    $("#um-err").textContent = "";
    openM("umodal", "#um-name");
  }
  $("#uform").addEventListener("submit", (e) => {
    e.preventDefault();
    const nm = clean($("#um-name").value);
    const err = $("#um-err");
    if (nm.length < 2) {
      err.textContent = "نام کاربر را وارد کنید (حداقل ۲ حرف).";
      $("#um-name").focus();
      return;
    }
    if (users.some((u) => u.name === nm)) {
      err.textContent = "کاربری با این نام وجود دارد.";
      $("#um-name").focus();
      return;
    }
    const u = makeReal(nm, $("#um-role").value);
    users.push(u);
    lastFocus = $("#user-btn");
    closeModals();
    switchUser(u, true);
    toast(
      `کاربر «${nm}» اضافه شد؛ حساب او خالی است و داده‌ها را خودتان ثبت می‌کنید`,
    );
  });

  /* manual transaction */
  const CAT_ICON = [
    [/اجاره|رهن|مسکن|برق|گاز|قبض/, "home"],
    [/خوراک|خرید|سوپر|رستوران|کافه|غذا/, "cart"],
    [/نرم‌افزار|اشتراک|سرور|هاست|دامنه/, "cloud"],
    [/بازاریابی|تبلیغ/, "mega"],
    [/درآمد|فروش|قرارداد|پروژه|مشاوره/, "brief"],
  ];
  function iconFor(cat, inc) {
    for (let i = 0; i < CAT_ICON.length; i++)
      if (CAT_ICON[i][0].test(cat)) return CAT_ICON[i][1];
    return inc ? "brief" : "wallet";
  }
  function newTxId() {
    return `t${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  }
  function openTx() {
    const cats = [
      "حقوق و دستمزد",
      "مسکن",
      "خوراک و خرید",
      "حمل‌ونقل",
      "نرم‌افزار",
      "بازاریابی",
      "سلامت و بیمه",
      "درآمد پروژه",
    ];
    U.tx.forEach((t) => {
      if (!cats.includes(t.c)) cats.push(t.c);
    });
    $("#tx-cats").innerHTML = cats.map((c) => `<option value="${c}">`).join("");
    const p = jParts(Date.now());
    $("#tx-date").value =
      `${p.y}/${`0${p.m}`.slice(-2)}/${`0${p.d}`.slice(-2)}`;
    ["#tx-amt", "#tx-cat", "#tx-name"].forEach((s) => {
      $(s).value = "";
    });
    $("#tx-err").textContent = "";
    $("#tx-st").value = "ok";
    document.querySelectorAll("#tx-type button").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.t === "out");
    });
    openM("txmodal", "#tx-amt");
  }
  $("#tx-type").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    document.querySelectorAll("#tx-type button").forEach((x) => {
      x.setAttribute("aria-pressed", x === b);
    });
  });
  $("#txform").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#tx-err");
    const v = parseFloat(en($("#tx-amt").value).replace(/,/g, "").trim());
    if (!(v > 0)) {
      err.textContent = "مبلغ را به‌صورت عدد مثبت وارد کنید.";
      $("#tx-amt").focus();
      return;
    }
    const a = r6(v * parseFloat($("#tx-unit").value));
    if (!(a > 0)) {
      err.textContent = "این مبلغ بسیار کوچک است.";
      $("#tx-amt").focus();
      return;
    }
    const ts = parseDate($("#tx-date").value);
    if (ts == null) {
      err.textContent = "تاریخ را به شکل شمسی وارد کنید؛ مثل 1405/08/10.";
      $("#tx-date").focus();
      return;
    }
    const inc = $('#tx-type [aria-pressed="true"]').dataset.t === "in";
    const cat = clean($("#tx-cat").value) || (inc ? "درآمد" : "سایر");
    const nm = clean($("#tx-name").value) || cat;
    U.tx.push({
      id: newTxId(),
      n: nm,
      c: cat,
      a: inc ? a : -a,
      s: $("#tx-st").value,
      i: iconFor(cat, inc),
      ts,
    });
    lastFocus = $("#add-tx");
    closeModals();
    reloadAll(false);
    toast("تراکنش ثبت شد");
  });

  /* statement import (CSV / Excel) */
  let IM = { rows: [], hrow: 0, items: [], bad: 0 };
  function bufText(buf) {
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch (e) {
      try {
        return new TextDecoder("windows-1256").decode(buf);
      } catch (e2) {
        return new TextDecoder("utf-8").decode(buf);
      }
    }
  }
  function parseCSV(text) {
    text = text.replace(/^﻿/, "");
    const first = text.split(/\r?\n/)[0] || "";
    const d = [",", ";", "\t"]
      .map((c) => [c, first.split(c).length])
      .sort((a, b) => b[1] - a[1])[0][0];
    const rows = [];
    let row = [];
    let cell = "";
    let q = false;
    let i;
    let ch;
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else q = false;
        } else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === d) {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter((r) => r.some((c) => String(c).trim() !== ""));
  }
  function loadXLSX() {
    return new Promise((res, rej) => {
      if (window.XLSX) return res(window.XLSX);
      const s = document.createElement("script");
      s.src =
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = () => {
        window.XLSX ? res(window.XLSX) : rej(new Error("x"));
      };
      s.onerror = () => {
        rej(new Error("x"));
      };
      document.head.appendChild(s);
    });
  }
  function num(v) {
    if (typeof v === "number") return isFinite(v) ? v : null;
    let s = en(v).trim();
    if (!s) return null;
    const neg =
      /^\(.*\)$/.test(s) || /-\s*$/.test(s) || /^-/.test(s) || /^−/.test(s);
    s = s.replace(/[^0-9.]/g, "");
    if (!s || s === ".") return null;
    const x = parseFloat(s);
    return isNaN(x) ? null : neg ? -x : x;
  }
  function cellDate(v) {
    if (v instanceof Date) {
      const t = v.getTime() + 43200000;
      return isNaN(t) ? null : sod(t) + 43200000;
    }
    return v == null || v === "" ? null : parseDate(v);
  }
  const GUESS = [
    [/اجاره|رهن/, "مسکن"],
    [/برق|آب|گاز|قبض|اینترنت|موبایل|شارژ/, "قبوض"],
    [/سوپر|فروشگاه|خرید|رستوران|کافه|نان|میوه|غذا/, "خوراک و خرید"],
    [/اسنپ|تپسی|بنزین|مترو|اتوبوس|تاکسی|کرایه/, "حمل‌ونقل"],
    [/حقوق|دستمزد/, "حقوق و دستمزد"],
    [/بیمه|دارو|درمان|دکتر|بیمارستان/, "سلامت و بیمه"],
    [/تبلیغ|اینستاگرام|گوگل/, "بازاریابی"],
    [/اشتراک|نرم‌افزار|سرور|دامنه|هاست/, "نرم‌افزار"],
  ];
  function guessCat(desc, inc) {
    for (let i = 0; i < GUESS.length; i++)
      if (GUESS[i][0].test(desc)) return GUESS[i][1];
    return inc ? "درآمد" : "سایر";
  }
  function setImErr(m) {
    $("#im-err").textContent = m || "";
  }
  function setRows(rows) {
    if (rows.length < 2) {
      setImErr("فایل خالی است یا ردیف داده ندارد.");
      $("#im-map").hidden = true;
      $("#im-go").disabled = true;
      return;
    }
    if (rows.length > 5001) {
      rows = rows.slice(0, 5001);
      setImErr("فقط ۵٬۰۰۰ ردیف اول خوانده می‌شود.");
    }
    const kw =
      /تاریخ|شرح|توضیح|مبلغ|بدهکار|بستانکار|برداشت|واریز|date|amount|desc|debit|credit/i;
    let h = 0;
    let i;
    for (i = 0; i < Math.min(10, rows.length); i++) {
      if (rows[i].filter((c) => kw.test(String(c))).length >= 2) {
        h = i;
        break;
      }
    }
    IM.rows = rows;
    IM.hrow = h;
    const head = rows[h].map((c, j) => String(c).trim() || `ستون ${j + 1}`);
    const opts = `<option value="-1">— ندارد —</option>${head.map((c, j) => `<option value="${j}">${clean(c)}</option>`).join("")}`;
    ["date", "desc", "amt", "deb", "cre", "cat"].forEach((k) => {
      $(`#im-${k}`).innerHTML = opts;
    });
    function find(re) {
      for (let j = 0; j < head.length; j++) if (re.test(head[j])) return j;
      return -1;
    }
    $("#im-date").value = find(/تاریخ|date/i);
    $("#im-desc").value = find(/شرح|توضیح|بابت|desc|memo|narr/i);
    $("#im-deb").value = find(/بدهکار|برداشت|debit|withdraw/i);
    $("#im-cre").value = find(/بستانکار|واریز|credit|deposit/i);
    $("#im-cat").value = find(/دسته|category/i);
    const ai = find(/^\s*مبلغ|amount|مقدار/i);
    $("#im-amt").value =
      ai >= 0 && $("#im-deb").value < 0 && $("#im-cre").value < 0
        ? ai
        : $("#im-deb").value >= 0 || $("#im-cre").value >= 0
          ? -1
          : ai;
    const joined = head.join(" ");
    $("#im-unit").value = /ریال|rial/i.test(joined)
      ? "0.0000001"
      : /میلیون/.test(joined)
        ? "1"
        : "0.000001";
    $("#im-map").hidden = false;
    updatePreview();
  }
  function buildItems() {
    const g = (k) => parseInt($(`#im-${k}`).value, 10);
    const di = g("date");
    const de = g("desc");
    const ai = g("amt");
    const db = g("deb");
    const cr = g("cre");
    const ci = g("cat");
    const k = parseFloat($("#im-unit").value);
    const items = [];
    let bad = 0;
    let r;
    for (r = IM.hrow + 1; r < IM.rows.length; r++) {
      const row = IM.rows[r];
      const ts = di >= 0 ? cellDate(row[di]) : null;
      if (ts == null) {
        bad++;
        continue;
      }
      let v = null;
      if (ai >= 0) {
        const x = num(row[ai]);
        if (x != null && x !== 0) v = x;
      }
      if (v == null && (db >= 0 || cr >= 0)) {
        const dv = db >= 0 ? num(row[db]) : null;
        const cv = cr >= 0 ? num(row[cr]) : null;
        if (cv) v = Math.abs(cv);
        else if (dv) v = -Math.abs(dv);
      }
      if (!v) {
        bad++;
        continue;
      }
      const a = r6(v * k);
      if (!a) {
        bad++;
        continue;
      }
      const desc = clean(de >= 0 ? row[de] : "");
      const inc = a > 0;
      const cat = clean(ci >= 0 ? row[ci] : "") || guessCat(desc, inc);
      items.push({
        id: newTxId(),
        n: desc || cat,
        c: cat,
        a,
        s: "ok",
        i: iconFor(cat, inc),
        ts,
      });
    }
    return { items, bad };
  }
  function updatePreview() {
    const r = buildItems();
    IM.items = r.items;
    IM.bad = r.bad;
    $("#im-sum").textContent =
      `${fa(r.items.length)} تراکنش معتبر${r.bad ? `، ${fa(r.bad)} ردیف رد می‌شود` : ""}`;
    $("#im-prev").innerHTML =
      r.items
        .slice(0, 5)
        .map(
          (t) =>
            `<tr><td>${fmtDate(t.ts)}</td><td>${t.n}</td><td>${t.c}</td><td class="num amt">${amt(t.a)}</td></tr>`,
        )
        .join("") ||
      '<tr><td colspan="4" style="text-align:center;color:var(--fg3);padding:16px">با این ستون‌ها ردیفی خوانده نشد؛ ستون‌ها را اصلاح کنید.</td></tr>';
    $("#im-go").disabled = !r.items.length;
    $("#im-go").textContent = r.items.length
      ? `وارد کردن ${fa(r.items.length)} تراکنش`
      : "وارد کردن";
  }
  function openImport() {
    IM = { rows: [], hrow: 0, items: [], bad: 0 };
    $("#im-file").value = "";
    $("#im-map").hidden = true;
    setImErr("");
    $("#im-go").disabled = true;
    openM("immodal", "#im-file");
  }
  $("#im-file").addEventListener("change", function () {
    const f = this.files[0];
    if (!f) return;
    setImErr("");
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    const rd = new FileReader();
    rd.onerror = () => {
      setImErr("خواندن فایل ممکن نشد.");
    };
    rd.onload = () => {
      if (ext === "xlsx" || ext === "xls") {
        loadXLSX()
          .then((X) => {
            const wb = X.read(rd.result, { type: "array", cellDates: true });
            setRows(
              X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
                header: 1,
                raw: true,
                defval: "",
              }),
            );
          })
          .catch(() => {
            setImErr(
              "خواندن فایل اکسل ممکن نشد. فایل را به‌صورت CSV ذخیره کنید و دوباره امتحان کنید.",
            );
          });
      } else {
        try {
          setRows(parseCSV(bufText(rd.result)));
        } catch (e) {
          setImErr("قالب فایل شناخته نشد.");
        }
      }
    };
    rd.readAsArrayBuffer(f);
  });
  ["date", "desc", "amt", "deb", "cre", "cat", "unit"].forEach((k) => {
    $(`#im-${k}`).addEventListener("change", updatePreview);
  });
  $("#im-go").addEventListener("click", () => {
    const have = {};
    U.tx.forEach((t) => {
      have[`${sod(t.ts)}|${t.a}|${t.n}`] = 1;
    });
    let add = 0;
    let dup = 0;
    IM.items.forEach((t) => {
      const key = `${sod(t.ts)}|${t.a}|${t.n}`;
      if (have[key]) {
        dup++;
        return;
      }
      have[key] = 1;
      U.tx.push(t);
      add++;
    });
    const bad = IM.bad;
    lastFocus = $("#add-tx");
    closeModals();
    reloadAll(false);
    toast(
      `${fa(add)} تراکنش وارد شد${dup ? ` · ${fa(dup)} تکراری رد شد` : ""}${bad ? ` · ${fa(bad)} ردیف نامعتبر` : ""}`,
    );
  });

  /* global action buttons + goals */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const a = b.dataset.act;
    if (a === "add-user") {
      openUserModal();
      return;
    }
    if (!U.real) {
      toast(
        "حساب نمونه فقط‌خواندنی است. برای ثبت داده واقعی یک کاربر جدید بسازید.",
      );
      return;
    }
    if (a === "add-tx") openTx();
    else if (a === "import") openImport();
  });
  $("#goals").addEventListener("click", (e) => {
    const b = e.target.closest("[data-gdel],[data-gadd],[data-gcancel]");
    if (!b) return;
    if (b.dataset.gdel != null) {
      GOALS.splice(+b.dataset.gdel, 1);
      renderGoals();
      toast("هدف حذف شد");
    } else {
      goalForm = b.dataset.gadd != null;
      renderGoals();
      const f = $(goalForm ? "#g-name" : "[data-gadd]");
      if (f) f.focus();
    }
  });
  $("#goals").addEventListener("submit", (e) => {
    if (e.target.id !== "g-form") return;
    e.preventDefault();
    const nm = clean($("#g-name").value);
    const tot = parseFloat(en($("#g-tot").value));
    const cur = parseFloat(en($("#g-cur").value || "0"));
    const err = $("#g-err");
    if (nm.length < 2) {
      err.textContent = "نام هدف را وارد کنید.";
      $("#g-name").focus();
      return;
    }
    if (!(tot > 0)) {
      err.textContent = "مبلغ هدف را به‌صورت عدد مثبت وارد کنید.";
      $("#g-tot").focus();
      return;
    }
    if (!(cur >= 0)) {
      err.textContent = "پس‌انداز تاکنون را درست وارد کنید.";
      $("#g-cur").focus();
      return;
    }
    GOALS.push({ n: nm, tot: r6(tot), cur: r6(cur), v: 0 });
    goalForm = false;
    renderGoals();
    toast("هدف اضافه شد");
  });

  setUserUI();
  renderDashCard();
  renderBanner();
  setSideBudget();
  renderGoals();
  setTimeout(storeInit, 0);

  /* ----- router ----- */
  const VIEWR = {
    transactions: pageTx,
    cards: pageCards,
    budget: pageBudget,
    reports: pageReports,
    prefs: pagePrefs,
  };

  const views = {};
  Object.keys(ROUTES).forEach((k) => {
    views[k] = $(`#v-${k}`);
  });
  const rmot = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rvo = null;
  function revealIn(root) {
    if (rmot || !("IntersectionObserver" in window)) return;
    if (!rvo)
      rvo = new IntersectionObserver(
        (es) => {
          let k = 0;
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.style.transitionDelay = `${k++ * 110}ms`;
            e.target.classList.add("in");
            rvo.unobserve(e.target);
            const t = e.target;
            setTimeout(() => {
              t.style.transitionDelay = "";
            }, 1200);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
    root.querySelectorAll(".rise").forEach((el) => {
      if (el.dataset.rv) return;
      el.dataset.rv = 1;
      if (el.getBoundingClientRect().top > innerHeight * 0.92) {
        el.classList.remove("rise");
        el.classList.add("pre");
        rvo.observe(el);
      }
    });
  }
  function route() {
    let id = location.hash.slice(1);
    if (!ROUTES[id]) id = "dashboard";
    Object.keys(views).forEach((k) => {
      views[k].hidden = k !== id;
    });
    document.querySelectorAll("#nav a").forEach((a) => {
      if (a.getAttribute("href") === `#${id}`)
        a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $(".top h1").textContent = ROUTES[id].t;
    $("#today").textContent = ROUTES[id].s || dashSub;
    $("#range").hidden = id !== "dashboard";
    if (VIEWR[id] && !rendered[id]) {
      VIEWR[id](views[id]);
      rendered[id] = 1;
    }
    if (id === "transactions" && pageTx.draw) pageTx.draw();
    if (id === "prefs") syncTheme();
    if (id === "dashboard" && lastId !== id) {
      drawChart(true);
      renderDonut();
      renderDashCard();
    }
    if (lastId !== id) window.scrollTo(0, 0);
    lastId = id;
    revealIn(views[id]);
  }
  addEventListener("hashchange", route);
  route();

  /* ---------- scroll animations ---------- */
  const rm2 = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bar = $("#sp");
  const blobs = document.querySelectorAll(".mesh i");
  let tk = false;
  function onScroll() {
    tk = false;
    const y = window.scrollY;
    const mx = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${mx > 0 ? Math.min(1, y / mx) : 0})`;
    if (!rm2)
      blobs.forEach((b, i) => {
        b.style.translate = `0 ${y * [0.12, -0.08, 0.05][i]}px`;
      });
  }
  addEventListener(
    "scroll",
    () => {
      if (!tk) {
        tk = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  onScroll();
  if (rm2 || !("IntersectionObserver" in window)) return;

  // cards below the fold fade/slide in as they are reached
  const pend = [];
  document.querySelectorAll(".rise").forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight * 0.92) {
      el.classList.remove("rise");
      el.classList.add("pre");
      pend.push(el);
    }
  });
  const rio = new IntersectionObserver(
    (es) => {
      let k = 0;
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = `${k++ * 110}ms`;
        e.target.classList.add("in");
        rio.unobserve(e.target);
        setTimeout(() => {
          e.target.style.transitionDelay = "";
        }, 1200);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  pend.forEach((el) => {
    rio.observe(el);
  });

  // replay the donut and goal bars when they scroll into view
  function once(el, fn) {
    const o = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          o.disconnect();
          fn();
        }
      },
      { threshold: 0.4 },
    );
    o.observe(el);
  }
  once($(".donut"), () => {
    const segs = document.querySelectorAll("#donut .seg-c");
    segs.forEach((c) => {
      c.style.transition = "none";
      c.setAttribute("stroke-dasharray", `0 ${C}`);
    });
    void $("#donut").getBoundingClientRect();
    segs.forEach((c, i) => {
      c.style.transition = "";
      setTimeout(() => {
        const l = c.dataset.len;
        c.setAttribute("stroke-dasharray", `${l} ${C - l}`);
      }, i * 120);
    });
  });
  once($("#goals"), () => {
    const bs = document.querySelectorAll(".goal .bar span");
    bs.forEach((b) => {
      b.style.transition = "none";
      b.style.width = "0";
    });
    void $("#goals").getBoundingClientRect();
    bs.forEach((b, i) => {
      b.style.transition = "";
      setTimeout(() => {
        b.style.width = `${b.dataset.w}%`;
      }, i * 150);
    });
  });
})();
