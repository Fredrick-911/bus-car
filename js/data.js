/**
 * BUSCAR – search data
 * Towns, supported routes, default fleet and generators.
 * Everything here is PLACEHOLDER data (distances, fares, times,
 * boarding points) until a real booking API is connected.
 */
(function (global) {
  "use strict";

  /* ---------- Towns ----------
     pos  = km from Nairobi along the Nairobi–Mombasa–Malindi corridor
     dist = km from Nairobi for towns off that corridor                */
  const TOWNS = {
    "nairobi":           { name: "Nairobi",           code: "NBI", pos: 0,   points: ["River Road", "Tea Room", "Kencom", "Pangani"] },
    "eastleigh":         { name: "Eastleigh",         code: "ESL", pos: 6,   points: ["Eastleigh Section 2", "Eastleigh 1st Avenue"] },
    "south c":           { name: "South C",           code: "STC", pos: 9,   points: ["South C Shopping Centre", "South C Stage"] },
    "machakos junction": { name: "Machakos Junction", code: "MKJ", pos: 48,  points: ["Machakos Junction Stage", "Machakos Junction Flyover"] },
    "mtito andei":       { name: "Mtito Andei",       code: "MTA", pos: 233, points: ["Mtito Andei Stage", "Mtito Andei Town"] },
    "voi":               { name: "Voi",               code: "VOI", pos: 330, points: ["Voi Bus Park", "Voi Town"] },
    "mombasa":           { name: "Mombasa",           code: "MSA", pos: 485, points: ["Mwembe Tayari", "Kongowea", "Digo Road"] },
    "nyali":             { name: "Nyali",             code: "NYL", pos: 492, points: ["Nyali Centre", "Nyali Stage"] },
    "bamburi":           { name: "Bamburi",           code: "BMB", pos: 497, points: ["Bamburi Mwisho", "Bamburi Stage"] },
    "mtwapa":            { name: "Mtwapa",            code: "MTW", pos: 500, points: ["Mtwapa Stage", "Mtwapa Town"] },
    "kaloleni":          { name: "Kaloleni",          code: "KLN", pos: 520, points: ["Kaloleni Stage", "Kaloleni Town"] },
    "timbonii":          { name: "Timbonii",          code: "TMB", pos: 530, points: ["Timbonii Stage", "Timbonii Centre"] },
    "kilifi":            { name: "Kilifi",            code: "KLF", pos: 541, points: ["Kilifi Bus Stage", "Kilifi Town"] },
    "gede":              { name: "Gede",              code: "GDE", pos: 590, points: ["Gede Stage", "Gede Junction"] },
    "malindi":           { name: "Malindi",           code: "MLD", pos: 605, points: ["Malindi Bus Park", "Malindi Town"] },
    "nakuru":            { name: "Nakuru",            code: "NKR", dist: 160, points: ["Nakuru Bus Station", "Nakuru Town"] },
    "kisumu":            { name: "Kisumu",            code: "KSM", dist: 350, points: ["Kisumu Bus Park", "Kisumu Town"] },
    "kampala":           { name: "Kampala",           code: "KLA", dist: 660, intl: true, points: ["Kampala Bus Terminal", "Old Taxi Park"] }
  };

  /* ---------- Routes (copied from the Our Routes list on the home page) ---------- */
  const ROUTES = [
    "nairobi-mtito andei", "nairobi-voi", "nairobi-kaloleni", "nairobi-malindi",
    "nairobi-machakos junction", "nairobi-kilifi", "nairobi-gede", "nairobi-timbonii",
    "mtito andei-voi", "mtito andei-kaloleni", "mtito andei-malindi", "mtito andei-kilifi",
    "nairobi-mombasa", "nairobi-kampala", "nairobi-kisumu", "nairobi-nakuru",
    "mombasa-nairobi", "kampala-nairobi", "machakos junction-timbonii",
    "kilifi-malindi", "kilifi-gede", "kilifi-timbonii", "gede-malindi", "gede-timbonii",
    "timbonii-malindi", "mtito andei-nairobi", "voi-nairobi", "voi-mtito andei",
    "kaloleni-nairobi", "malindi-nairobi", "kilifi-nairobi",
    "malindi-mtito andei", "malindi-voi", "malindi-kaloleni", "malindi-kilifi",
    "malindi-gede", "malindi-timbonii", "kilifi-mtito andei", "kilifi-voi",
    "kilifi-kaloleni", "gede-nairobi", "gede-mtito andei", "gede-voi", "gede-kaloleni",
    "gede-kilifi", "timbonii-nairobi", "timbonii-mtito andei", "timbonii-voi",
    "timbonii-kaloleni", "timbonii-kilifi", "timbonii-gede", "nairobi-eastleigh",
    "nairobi-mtwapa", "nairobi-south c", "nairobi-bamburi", "nairobi-nyali",
    "mombasa-malindi", "mombasa-kilifi", "mombasa-mtwapa", "mombasa-gede",
    "mombasa-bamburi", "mombasa-nyali", "machakos junction-mombasa",
    "machakos junction-malindi", "machakos junction-kilifi", "machakos junction-mtwapa",
    "machakos junction-gede", "eastleigh-mombasa", "eastleigh-malindi",
    "eastleigh-machakos junction", "eastleigh-kilifi", "eastleigh-mtwapa",
    "eastleigh-gede", "eastleigh-south c", "kaloleni-mtito andei", "kaloleni-voi",
    "voi-kaloleni", "voi-malindi", "voi-kilifi"
  ];

  const PAIRS = ROUTES.map(function (r) { return r.split("-"); });
  const ROUTE_SET = new Set(ROUTES);

  /* ---------- Amenities + departure periods ---------- */
  const AMENITIES = {
    wifi: "Free Wi-Fi",
    power: "Power Outlets",
    legroom: "Extra Legroom",
    vip: "VIP Seating"
  };

  const PERIODS = [
    ["morning", "Morning (05:00 – 11:59)"],
    ["afternoon", "Afternoon (12:00 – 16:59)"],
    ["evening", "Evening (17:00 – 20:59)"],
    ["night", "Night (21:00 – 04:59)"]
  ];

  /* ---------- Default fleet (5 buses) ----------
     vip      = number of VIP seats (VA, VB, VC, VD)
     rows     = full rows of 2 + 2 seats
     door     = a half row (right side only) after `doorAfter` rows
     back     = 5-seat back row
     speed    = duration factor, mult = class price multipliers          */
  const FLEET = [
    { id: "sultan43", name: "43 SEATER SULTAN AIR",  rating: 3.2, vip: 4, rows: 8,  door: true,  doorAfter: 3, back: true, dep: "21:30", speed: 1.0,  mult: { vip: 1.14, bclass: 1.0,  normal: 1 }, amenities: ["wifi", "power", "vip"] },
    { id: "a45",      name: "45 SEATER A",           rating: 0.0, vip: 2, rows: 9,  door: true,  doorAfter: 3, back: true, dep: "22:45", speed: 0.85, mult: { vip: 1.14, bclass: 1.14, normal: 1 }, amenities: ["power"], altCode: true },
    { id: "eagle49",  name: "49 SEATER EAGLE",       rating: 4.1, vip: 4, rows: 10, door: false, doorAfter: 0, back: true, dep: "08:00", speed: 1.05, mult: { vip: 1.2,  bclass: 1.1,  normal: 1 }, amenities: ["wifi", "power", "legroom"] },
    { id: "exec51",   name: "51 SEATER EXECUTIVE",   rating: 4.5, vip: 0, rows: 11, door: true,  doorAfter: 2, back: true, dep: "14:30", speed: 0.97, mult: { vip: 1.0,  bclass: 1.1,  normal: 1 }, amenities: ["wifi", "legroom"] },
    { id: "lux33",    name: "33 SEATER LUXURY",      rating: 3.8, vip: 2, rows: 6,  door: true,  doorAfter: 3, back: true, dep: "19:00", speed: 1.02, mult: { vip: 1.25, bclass: 1.1,  normal: 1 }, amenities: ["wifi", "power", "legroom", "vip"] }
  ];

  /* ---------- Helpers ---------- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function roundTo(n, step) { return Math.round(n / step) * step; }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function timeLabel(min) {
    const h24 = Math.floor(min / 60) % 24;
    const m = min % 60;
    let h = h24 % 12;
    if (h === 0) h = 12;
    return pad(h) + ":" + pad(m) + " " + (h24 >= 12 ? "PM" : "AM");
  }

  function durationLabel(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m ? h + "h " + m + "m" : h + "h";
  }

  function periodOf(depMin) {
    const h = Math.floor(depMin / 60);
    if (h >= 5 && h < 12) return "morning";
    if (h >= 12 && h < 17) return "afternoon";
    if (h >= 17 && h < 21) return "evening";
    return "night";
  }

  function distance(a, b) {
    const A = TOWNS[a];
    const B = TOWNS[b];
    if (A.pos != null && B.pos != null) return Math.abs(A.pos - B.pos);
    return (A.pos == null ? A : B).dist; // off-corridor towns only pair with Nairobi
  }

  function seatClass(id) {
    if (id.charAt(0) === "V") return "vip";
    return Number(id) <= 8 ? "bclass" : "normal";
  }

  /* Rows of 5 slots: [left1, left2, aisle, right1, right2] */
  function buildLayout(bus) {
    const rows = [];
    if (bus.vip >= 1) rows.push(["VA", null, null, null, null]);
    if (bus.vip >= 2) rows.push(["VB", bus.vip >= 3 ? "VC" : null, null, null, bus.vip >= 4 ? "VD" : null]);

    let n = 1;
    const next = function () { return String(n++); };

    for (let r = 1; r <= bus.rows; r++) {
      rows.push([next(), next(), null, next(), next()]);
      if (bus.door && r === bus.doorAfter) rows.push([null, null, null, next(), next()]);
    }
    if (bus.back) rows.push([next(), next(), next(), next(), next()]);
    return rows;
  }

  function subset(list, k) {
    const out = list.filter(function (p, i) { return (i + k) % 3 !== 2; });
    return out.length ? out : list.slice();
  }

  function pickFleet(routeKey) {
    if (routeKey === "nairobi-mombasa" || routeKey === "mombasa-nairobi") {
      return [FLEET[0], FLEET[1]];
    }
    const h = hash(routeKey);
    const count = 2 + (h % 4);                 // 2 – 5 buses
    const start = (h >>> 4) % FLEET.length;
    const out = [];
    for (let i = 0; i < count; i++) out.push(FLEET[(start + i) % FLEET.length]);
    return out;
  }

  /* ---------- Public API ---------- */
  function findTown(text) {
    const key = String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!key) return null;
    if (TOWNS[key]) return key;
    for (const k in TOWNS) {
      if (TOWNS[k].code.toLowerCase() === key) return k;
    }
    return null;
  }

  function isServed(fromKey, toKey) {
    return !!(fromKey && toKey && ROUTE_SET.has(fromKey + "-" + toKey));
  }

  function alternatives(fromKey, toKey) {
    const seen = new Set();
    const out = [];
    function add(p) {
      const k = p[0] + "-" + p[1];
      if (!seen.has(k)) { seen.add(k); out.push({ from: p[0], to: p[1] }); }
    }
    if (fromKey) PAIRS.filter(function (p) { return p[0] === fromKey; }).forEach(add);
    if (toKey) PAIRS.filter(function (p) { return p[1] === toKey; }).forEach(add);
    if (!out.length) PAIRS.slice(0, 8).forEach(add);
    return out.slice(0, 8);
  }

  function getBuses(fromKey, toKey, date) {
    if (!isServed(fromKey, toKey)) return [];

    const routeKey = fromKey + "-" + toKey;
    const from = TOWNS[fromKey];
    const to = TOWNS[toKey];
    const km = distance(fromKey, toKey);
    const intl = !!(from.intl || to.intl);
    const base = Math.max(150, roundTo(km * 4.5 * (intl ? 1.5 : 1), 50));

    return pickFleet(routeKey).map(function (bus) {
      const k = FLEET.indexOf(bus);

      // times
      const depParts = bus.dep.split(":");
      const depMin = Number(depParts[0]) * 60 + Number(depParts[1]);
      const dur = Math.max(25, roundTo((km / 50.2) * 60 * bus.speed * (intl ? 1.2 : 1), 5));
      const arrTotal = depMin + dur;

      // prices
      const prices = {};
      if (bus.vip > 0) prices.vip = Math.max(base, roundTo(base * bus.mult.vip, 50));
      prices.bclass = roundTo(base * bus.mult.bclass, 50);
      prices.normal = base;
      const top = Math.max.apply(null, Object.keys(prices).map(function (c) { return prices[c]; }));

      // seats (deterministic per route + date + bus)
      const layout = buildLayout(bus);
      const rand = mulberry32(hash(routeKey + "|" + date + "|" + bus.id));
      const fill = 0.4 + rand() * 0.5;
      const seats = {};
      layout.forEach(function (row) {
        row.forEach(function (id) {
          if (!id) return;
          seats[id] = { id: id, cls: seatClass(id), booked: rand() < fill };
        });
      });
      const ids = Object.keys(seats);
      let free = ids.filter(function (id) { return !seats[id].booked; }).length;
      let guard = 0;
      while (free < 3 && guard++ < 300) {
        const id = ids[Math.floor(rand() * ids.length)];
        if (seats[id].booked) { seats[id].booked = false; free++; }
      }

      const fromCode = bus.altCode && fromKey === "nairobi" ? "NRB" : from.code;

      return {
        id: bus.id,
        name: bus.name,
        rating: bus.rating,
        code: fromCode + "-" + to.code,
        depMin: depMin,
        depLabel: timeLabel(depMin),
        arrLabel: timeLabel(arrTotal % 1440),
        dayShift: Math.floor(arrTotal / 1440),
        duration: durationLabel(dur),
        period: periodOf(depMin),
        prices: prices,
        topPrice: top,
        layout: layout,
        seats: seats,
        total: ids.length,
        left: free,
        amenities: bus.amenities.slice(),
        boarding: subset(from.points, k),
        dropping: subset(to.points, k)
      };
    }).sort(function (a, b) { return a.depMin - b.depMin; });
  }

  global.BuscarData = {
    TOWNS: TOWNS,
    ROUTES: PAIRS,
    AMENITIES: AMENITIES,
    PERIODS: PERIODS,
    findTown: findTown,
    isServed: isServed,
    alternatives: alternatives,
    getBuses: getBuses
  };
})(window);