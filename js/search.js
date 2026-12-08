/**
 * BUSCAR – Search results, seat selection and WhatsApp checkout
 * Needs js/data.js loaded first.
 */
(function () {
  "use strict";

  /* ================= CONFIG ================= */
  const WHATSAPP_NUMBER = "254792865636";        // same BUSCAR number as footer.js / pages.js
  const MAX_SEATS = 5;

  const D = window.BuscarData;
  if (!D) {
    console.error("BUSCAR: js/data.js did not load.");
    return;
  }

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const CLASS_LABEL = { vip: "Vip", bclass: "Business", normal: "Normal" };
  const CARD_LABEL = { vip: "Vip", bclass: "Bclass", normal: "Normal" };
  const mobileMQ = window.matchMedia("(max-width: 991px)");

  const ICON = {
    pin: '<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    star: '<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>'
  };

  const $ = function (sel, root) { return (root || document).querySelector(sel); };

  const els = {
    title: $("#routeTitle"), date: $("#routeDate"),
    modifyBtn: $("#modifyBtn"), modify: $("#modifyForm"),
    mFrom: $("#mFrom"), mTo: $("#mTo"), mDate: $("#mDate"),
    chips: $("#chips"), pop: $("#popover"), tripNote: $("#tripNote"),
    found: $("#foundCount"), layout: $("#layout"), list: $("#busList"),
    panel: $("#seatPanel"), panelBus: $("#panelBus"), panelAmen: $("#panelAmen"),
    seatGrid: $("#seatGrid"), selSeats: $("#selSeats"), selCount: $("#selCount"), selTotal: $("#selTotal"),
    boardingSel: $("#boardingSel"), droppingSel: $("#droppingSel"), checkout: $("#checkoutBtn"),
    modal: $("#modal"), modalForm: $("#checkoutForm"), modalList: $("#modalList"),
    step1: $("#modalStep1"), step2: $("#modalStep2"), waLink: $("#waLink"),
    passName: $("#passName"), passId: $("#passId"), passPhone: $("#passPhone"),
    passLuggage: $("#passLuggage"), passMedical: $("#passMedical"),
    toast: $("#toast")
  };

  /* ================= HELPERS ================= */
  function pad(n) { return String(n).padStart(2, "0"); }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function niceDate(iso) {
    const p = iso.split("-").map(Number);
    return p[2] + " " + MONTHS[p[1] - 1] + ", " + p[0];
  }

  function money(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // "43 SEATER SULTAN AIR" -> "43 Seater Sultan Air"
  function titleCase(s) {
    return String(s).toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }

  // Remove characters that would break WhatsApp bold / italic formatting
  function clean(s) {
    return String(s || "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim();
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-on");
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { els.toast.classList.remove("is-on"); }, 2600);
  }

  function sortSeats(ids) {
    return ids.slice().sort(function (a, b) {
      const av = a.charAt(0) === "V";
      const bv = b.charAt(0) === "V";
      if (av !== bv) return av ? -1 : 1;
      if (av) return a < b ? -1 : 1;
      return Number(a) - Number(b);
    });
  }

  function setFieldError(input, message) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.toggle("has-error", !!message);
    const out = field.querySelector(".field__error");
    if (out) out.textContent = message || "";
  }

  /* ================= QUERY + STATE ================= */
  const params = new URLSearchParams(window.location.search);
  const fromText = params.get("from") || "";
  const toText = params.get("to") || "";
  const fromKey = D.findTown(fromText);
  const toKey = D.findTown(toText);
  const dateParam = params.get("date") || "";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : todayISO();
  const trip = params.get("trip") === "roundtrip" ? "roundtrip" : "oneway";
  const fromName = fromKey ? D.TOWNS[fromKey].name : fromText.trim();
  const toName = toKey ? D.TOWNS[toKey].name : toText.trim();

  const state = {
    all: [],
    activeId: null,
    selected: new Set(),
    boarding: "",
    dropping: "",
    filters: { boarding: "", dropping: "", departure: new Set(), amenities: new Set() }
  };

  let popFor = null;

  function activeBus() {
    return state.all.find(function (b) { return b.id === state.activeId; }) || null;
  }

  /* ================= FILTERS ================= */
  const FILTERS = [
    { key: "boarding", label: "Boarding", icon: "pin", mode: "single",
      options: function () { return (fromKey ? D.TOWNS[fromKey].points : []).map(function (p) { return [p, p]; }); } },
    { key: "dropping", label: "Dropping", icon: "pin", mode: "single",
      options: function () { return (toKey ? D.TOWNS[toKey].points : []).map(function (p) { return [p, p]; }); } },
    { key: "departure", label: "Departure", icon: "clock", mode: "multi",
      options: function () { return D.PERIODS; } },
    { key: "amenities", label: "Amenities", icon: "star", mode: "multi",
      options: function () { return Object.keys(D.AMENITIES).map(function (k) { return [k, D.AMENITIES[k]]; }); } }
  ];

  function activeCount(f) {
    const v = state.filters[f.key];
    return f.mode === "single" ? (v ? 1 : 0) : v.size;
  }

  function passes(bus) {
    const f = state.filters;
    if (f.boarding && bus.boarding.indexOf(f.boarding) === -1) return false;
    if (f.dropping && bus.dropping.indexOf(f.dropping) === -1) return false;
    if (f.departure.size && !f.departure.has(bus.period)) return false;
    let ok = true;
    f.amenities.forEach(function (a) { if (bus.amenities.indexOf(a) === -1) ok = false; });
    return ok;
  }

  function filtered() {
    return state.all.filter(passes);
  }

  function clearAllFilters() {
    state.filters = { boarding: "", dropping: "", departure: new Set(), amenities: new Set() };
    closePopover();
    renderChips();
    renderList();
  }

  function renderChips() {
    els.chips.innerHTML = FILTERS.map(function (f) {
      const n = activeCount(f);
      return '<button type="button" class="chip' + (n ? " is-on" : "") + '" data-filter="' + f.key +
        '" aria-haspopup="true" aria-expanded="' + (popFor === f.key) + '">' +
        '<span class="chip__icon">' + ICON[f.icon] + "</span>" +
        "<span>" + f.label + "</span>" +
        (n ? '<span class="chip__n">' + n + "</span>" : "") +
        '<span class="chip__chev">' + ICON.chev + "</span></button>";
    }).join("");
  }

  function fillPopover(def) {
    const cur = state.filters[def.key];
    const opts = def.options();
    let html = '<div class="pop__title">' + def.label + "</div>";

    if (def.mode === "single") {
      html += '<label class="pop__row"><input type="radio" name="f-' + def.key + '" value=""' + (!cur ? " checked" : "") + "> Any</label>";
      opts.forEach(function (o) {
        html += '<label class="pop__row"><input type="radio" name="f-' + def.key + '" value="' + esc(o[0]) + '"' +
          (cur === o[0] ? " checked" : "") + "> " + esc(o[1]) + "</label>";
      });
    } else {
      opts.forEach(function (o) {
        html += '<label class="pop__row"><input type="checkbox" value="' + esc(o[0]) + '"' +
          (cur.has(o[0]) ? " checked" : "") + "> " + esc(o[1]) + "</label>";
      });
    }
    html += '<button type="button" class="pop__clear">Clear</button>';
    els.pop.innerHTML = html;
  }

  function openPopover(chip, def) {
    popFor = def.key;
    fillPopover(def);
    els.pop.hidden = false;
    const r = chip.getBoundingClientRect();
    els.pop.style.top = r.bottom + 6 + "px";
    const w = els.pop.offsetWidth;
    els.pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + "px";
    renderChips();
  }

  function closePopover() {
    if (els.pop.hidden && !popFor) return;
    els.pop.hidden = true;
    popFor = null;
    renderChips();
  }

  /* ================= RENDER: LIST ================= */
  function cardHTML(bus) {
    const active = bus.id === state.activeId;
    const order = ["vip", "bclass", "normal"].filter(function (c) { return bus.prices[c] != null; });
    const prices = order.map(function (c) {
      return "<li>" + CARD_LABEL[c] + ": <b>" + money(bus.prices[c]) + "</b></li>";
    }).join("");

    return '<article class="bus' + (active ? " is-active" : "") + '" data-bus="' + bus.id + '">' +
      '<div class="bus__logo"><span class="shield"><img src="assets/logo.png" alt="" /></span></div>' +
      '<div class="bus__name">' + bus.name + "</div>" +
      '<div class="bus__trip">' +
        '<div class="bus__dep"><span class="bus__code">' + bus.code + "</span><strong>" + bus.depLabel +
          "</strong><small>" + esc(fromName) + "</small></div>" +
        '<div class="bus__dur"><span>' + bus.duration + "</span></div>" +
        '<div class="bus__arr"><strong>' + bus.arrLabel +
          (bus.dayShift ? "<sup>+" + bus.dayShift + "</sup>" : "") + "</strong><small>" + esc(toName) + "</small></div>" +
      "</div>" +
      '<div class="bus__meta"><span class="bus__rate">★ ' + bus.rating.toFixed(1) + '</span>' +
        '<span class="bus__left">(' + bus.left + " seats left)</span></div>" +
      '<ul class="bus__prices">' + prices + "</ul>" +
      '<div class="bus__price1">' + money(bus.topPrice) + "</div>" +
      '<button type="button" class="btn" data-action="toggle">' + (active ? "Close" : "View Seats") + "</button>" +
    "</article>";
  }

  function altLinks(alts) {
    return '<div class="empty__alts">' + alts.map(function (a) {
      const q = new URLSearchParams({ from: D.TOWNS[a.from].name, to: D.TOWNS[a.to].name, date: date, trip: trip });
      return '<a href="search.html?' + q.toString() + '">' + D.TOWNS[a.from].name + " → " + D.TOWNS[a.to].name + "</a>";
    }).join("") + "</div>";
  }

  function emptyHTML() {
    if (!fromText.trim() && !toText.trim()) {
      return '<div class="empty"><h3>Where are you travelling?</h3><p>Use Modify Trip to enter where you’re leaving from and going to.</p></div>';
    }
    if (!fromKey || !toKey) {
      const bad = [!fromKey && fromText.trim(), !toKey && toText.trim()].filter(Boolean).map(esc).join(" and ");
      return '<div class="empty"><h3>We don’t recognise ' + bad + "</h3><p>Check the spelling or pick a town from the suggestions. Popular routes:</p>" +
        altLinks(D.alternatives(null, null)) + "</div>";
    }
    if (fromKey === toKey) {
      return '<div class="empty"><h3>Pick two different towns</h3><p>Your pick-up and drop-off are the same.</p></div>';
    }
    if (!D.isServed(fromKey, toKey)) {
      return '<div class="empty"><h3>No direct buses from ' + esc(fromName) + " to " + esc(toName) +
        "</h3><p>Try one of these routes instead:</p>" + altLinks(D.alternatives(fromKey, toKey)) + "</div>";
    }
    return '<div class="empty"><h3>No buses match your filters</h3><p>Try removing a filter.</p>' +
      '<button type="button" class="btn" data-action="clear-filters">Clear filters</button></div>';
  }

  function renderList() {
    // keep the seat panel safe before the list is rebuilt
    els.layout.appendChild(els.panel);

    const list = filtered();
    els.found.textContent = list.length + " Found";

    if (state.activeId && !list.some(function (b) { return b.id === state.activeId; })) {
      state.activeId = null;
      state.selected.clear();
    }

    els.list.innerHTML = list.length ? list.map(cardHTML).join("") : emptyHTML();
    applyLayout();
  }

  function applyLayout() {
    const bus = activeBus();
    els.layout.classList.toggle("is-split", !!bus && !mobileMQ.matches);

    if (!bus) {
      els.panel.hidden = true;
      return;
    }

    els.panel.hidden = false;
    if (mobileMQ.matches) {
      const card = els.list.querySelector('[data-bus="' + bus.id + '"]');
      if (card) card.after(els.panel);
    } else {
      els.layout.appendChild(els.panel);
    }
    renderPanel();
  }

  /* ================= RENDER: SEAT PANEL ================= */
  function seatsHTML(bus) {
    let out = "";
    bus.layout.forEach(function (row, r) {
      row.forEach(function (id, c) {
        if (!id) return;
        const s = bus.seats[id];
        const sel = state.selected.has(id);
        out += '<button type="button" class="seat seat--' + s.cls + " c" + c +
          (s.booked ? " is-booked" : "") + (sel ? " is-selected" : "") + '" style="grid-row:' + (r + 1) +
          '" data-seat="' + id + '"' + (s.booked ? " disabled" : "") + ' aria-pressed="' + sel +
          '" aria-label="Seat ' + id + ", " + CLASS_LABEL[s.cls] + (s.booked ? ", booked" : "") + '"><span>' + id + "</span></button>";
      });
    });
    return out;
  }

  function fillSelect(sel, options, value) {
    sel.innerHTML = options.map(function (o) {
      return '<option value="' + esc(o) + '"' + (o === value ? " selected" : "") + ">" + esc(o) + "</option>";
    }).join("");
  }

  function renderPanel() {
    const bus = activeBus();
    if (!bus) return;
    els.panelBus.textContent = bus.name;
    els.panelAmen.textContent = bus.amenities.map(function (a) { return D.AMENITIES[a]; }).join(" · ");
    els.seatGrid.innerHTML = seatsHTML(bus);
    fillSelect(els.boardingSel, bus.boarding, state.boarding);
    fillSelect(els.droppingSel, bus.dropping, state.dropping);
    updateSummary();
  }

  function details() {
    const bus = activeBus();
    const ids = sortSeats(Array.from(state.selected));
    const total = ids.reduce(function (sum, id) { return sum + bus.prices[bus.seats[id].cls]; }, 0);
    return { bus: bus, ids: ids, total: total };
  }

  function updateSummary() {
    const bus = activeBus();
    if (!bus) return;
    const d = details();
    const counts = {};
    d.ids.forEach(function (id) {
      const c = bus.seats[id].cls;
      counts[c] = (counts[c] || 0) + 1;
    });

    els.selSeats.textContent = d.ids.length ? d.ids.join(", ") : "—";
    els.selCount.textContent = Object.keys(counts).map(function (c) { return counts[c] + " " + CLASS_LABEL[c]; }).join(", ");
    els.selTotal.textContent = "KES " + money(d.total);
    els.checkout.disabled = !d.ids.length;
  }

  /* ================= ACTIONS ================= */
  function toggleBus(id) {
    if (state.activeId === id) {
      state.activeId = null;
      state.selected.clear();
      renderList();
      return;
    }

    const bus = state.all.find(function (b) { return b.id === id; });
    if (!bus) return;

    state.activeId = id;
    state.selected.clear();
    state.boarding = bus.boarding[0];
    state.dropping = bus.dropping[0];
    if (state.filters.boarding && bus.boarding.indexOf(state.filters.boarding) !== -1) state.boarding = state.filters.boarding;
    if (state.filters.dropping && bus.dropping.indexOf(state.filters.dropping) !== -1) state.dropping = state.filters.dropping;

    renderList();

    if (mobileMQ.matches) {
      const card = els.list.querySelector('[data-bus="' + id + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setModify(open) {
    els.modify.hidden = !open;
    els.modifyBtn.setAttribute("aria-expanded", String(open));
    if (open) els.mFrom.focus();
  }

  /* ---------- Passenger details + WhatsApp message ---------- */

  // Returns the cleaned passenger details, or null (and shows errors) if something is missing
  function readPassenger() {
    const p = {
      name: clean(els.passName.value),
      id: clean(els.passId.value).replace(/\s+/g, ""),
      phone: els.passPhone.value.replace(/[\s\-().]/g, ""),
      luggage: els.passLuggage.value,
      medical: clean(els.passMedical.value).slice(0, 120) || "None specified"
    };

    const checks = [
      [els.passName, p.name.length >= 3 && /[A-Za-z]/.test(p.name), "Enter your full name as it appears on your ID."],
      [els.passId, /^[A-Za-z0-9]{5,20}$/.test(p.id), "Enter your ID or passport number."],
      [els.passPhone, /^\+?\d{9,13}$/.test(p.phone), "Enter a valid phone number, e.g. 0712345678."]
    ];

    let firstBad = null;
    checks.forEach(function (c) {
      setFieldError(c[0], c[1] ? "" : c[2]);
      if (!c[1] && !firstBad) firstBad = c[0];
    });

    if (firstBad) {
      firstBad.focus();
      return null;
    }
    return p;
  }

  function buildMessage(p) {
    const d = details();
    const bar = "*━━━━━━━━━━━━━━━━━━━━━*";
    const rule = "---------------------------------------------";
    const tripType = trip === "roundtrip" ? "Round Trip (return to be arranged)" : "One-Way";

    return [
      bar,
      "   *BUSCAR COACH*",
      "   _Comfort in Motion Across East Africa_",
      bar,
      "",
      "*OFFICIAL BOOKING REQUEST*",
      rule,
      "*Route:* _" + clean(fromName).toUpperCase() + " to " + clean(toName).toUpperCase() + "_",
      "*Trip Type:* _" + tripType + "_",
      "*Date of Travel:* _" + date + "_",
      "*Scheduled Departure:* _" + d.bus.depLabel + "_",
      "*Service Class:* _" + titleCase(d.bus.name) + "_",
      "",
      "*PASSENGER INFORMATION:*",
      "• *Name:* _" + p.name + "_",
      "• *ID / Passport:* _" + p.id + "_",
      "• *Contact Phone:* _" + p.phone + "_",
      "",
      "*SEAT RESERVATION:*",
      "• *Selected Seat(s):* *" + d.ids.join(", ") + "*",
      "• *Total Payable Fare:* *KES " + money(d.total) + "*",
      "",
      "*TRAVEL STATIONS:*",
      "• *Boarding Point:* *" + clean(state.boarding) + "*",
      "• *Alighting Point:* *" + clean(state.dropping) + "*",
      "",
      "*ADDITIONAL SPECIFICATIONS:*",
      "• *Luggage Allowance:* _" + p.luggage + "_",
      "• *Special Medical Needs:* _" + p.medical + "_",
      "",
      bar,
      "_Thank you for choosing Buscar. This request has been pre-validated and formatted via the official online booking engine._"
    ].join("\n");
  }

  function openCheckout() {
    const bus = activeBus();
    if (!bus || !state.selected.size) {
      toast("Select at least one seat");
      return;
    }
    const d = details();
    const rows = [
      ["Route", fromName + " → " + toName],
      ["Date", niceDate(date)],
      ["Bus", bus.name],
      ["Departs", bus.depLabel + " → " + bus.arrLabel],
      ["Seats", d.ids.join(", ")],
      ["Boarding", state.boarding],
      ["Dropping", state.dropping],
      ["Total", "KES " + money(d.total)]
    ];
    if (trip === "roundtrip") rows.splice(1, 0, ["Trip", "Round trip"]);

    els.modalList.innerHTML = rows.map(function (r) {
      return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>";
    }).join("");

    els.modalForm.querySelectorAll(".field.has-error").forEach(function (f) { f.classList.remove("has-error"); });
    els.step1.hidden = false;
    els.step2.hidden = true;
    els.modal.hidden = false;
    document.body.classList.add("is-locked");
    setTimeout(function () { els.passName.focus(); }, 30);
  }

  function closeCheckout() {
    if (els.modal.hidden) return;
    els.modal.hidden = true;
    document.body.classList.remove("is-locked");
    els.checkout.focus();
  }

  /* ================= EVENTS ================= */
  function bindEvents() {
    // bus list
    els.list.addEventListener("click", function (e) {
      const clear = e.target.closest('[data-action="clear-filters"]');
      if (clear) { clearAllFilters(); return; }
      const btn = e.target.closest('[data-action="toggle"]');
      if (!btn) return;
      toggleBus(btn.closest(".bus").dataset.bus);
    });

    // seats
    els.seatGrid.addEventListener("click", function (e) {
      const btn = e.target.closest(".seat");
      if (!btn || btn.disabled) return;
      const id = btn.dataset.seat;

      if (state.selected.has(id)) {
        state.selected.delete(id);
      } else {
        if (state.selected.size >= MAX_SEATS) {
          toast("You can select up to " + MAX_SEATS + " seats");
          return;
        }
        state.selected.add(id);
      }
      const on = state.selected.has(id);
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-pressed", String(on));
      updateSummary();
    });

    els.boardingSel.addEventListener("change", function () { state.boarding = this.value; });
    els.droppingSel.addEventListener("change", function () { state.dropping = this.value; });
    els.checkout.addEventListener("click", openCheckout);

    // checkout dialog
    els.modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeCheckout();
    });

    els.modalForm.addEventListener("input", function (e) {
      const field = e.target.closest(".field");
      if (field) field.classList.remove("has-error");
    });

    els.modalForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const p = readPassenger();
      if (!p) return;

      const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage(p));
      els.waLink.href = url;
      els.step1.hidden = true;
      els.step2.hidden = false;
      window.open(url, "_blank", "noopener");
      els.waLink.focus();
    });

    // modify trip
    els.modifyBtn.addEventListener("click", function () { setModify(els.modify.hidden); });

    els.modify.addEventListener("submit", function (e) {
      e.preventDefault();
      const f = els.mFrom.value.trim();
      const t = els.mTo.value.trim();
      if (!f) { els.mFrom.focus(); return; }
      if (!t) { els.mTo.focus(); return; }
      const q = new URLSearchParams({ from: f, to: t, date: els.mDate.value || todayISO(), trip: trip });
      window.location.search = q.toString();
    });

    // filter chips + popover
    els.chips.addEventListener("click", function (e) {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      const def = FILTERS.find(function (f) { return f.key === chip.dataset.filter; });
      if (!def) return;
      if (popFor === def.key) { closePopover(); return; }
      openPopover(chip, def);
    });

    els.pop.addEventListener("change", function (e) {
      const def = FILTERS.find(function (f) { return f.key === popFor; });
      if (!def) return;
      const input = e.target;
      if (def.mode === "single") {
        state.filters[def.key] = input.value;
      } else if (input.checked) {
        state.filters[def.key].add(input.value);
      } else {
        state.filters[def.key].delete(input.value);
      }
      renderChips();
      renderList();
    });

    els.pop.addEventListener("click", function (e) {
      if (!e.target.closest(".pop__clear")) return;
      const def = FILTERS.find(function (f) { return f.key === popFor; });
      if (!def) return;
      state.filters[def.key] = def.mode === "single" ? "" : new Set();
      fillPopover(def);
      renderChips();
      renderList();
    });

    document.addEventListener("click", function (e) {
      if (els.pop.hidden) return;
      if (e.target.closest("#popover") || e.target.closest(".chip")) return;
      closePopover();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!els.modal.hidden) closeCheckout();
      else closePopover();
    });

    window.addEventListener("scroll", function () { closePopover(); }, { passive: true });
    window.addEventListener("resize", function () { closePopover(); });

    // desktop <-> mobile switch moves the seat panel
    const onMQ = function () { renderList(); };
    if (mobileMQ.addEventListener) mobileMQ.addEventListener("change", onMQ);
    else if (mobileMQ.addListener) mobileMQ.addListener(onMQ);
  }

  /* ================= INIT ================= */
  function attachTownList() {
    const dl = document.createElement("datalist");
    dl.id = "townList";
    Object.keys(D.TOWNS).forEach(function (k) {
      const o = document.createElement("option");
      o.value = D.TOWNS[k].name;
      dl.appendChild(o);
    });
    document.body.appendChild(dl);
    els.mFrom.setAttribute("list", "townList");
    els.mTo.setAttribute("list", "townList");
  }

  function init() {
    attachTownList();

    els.title.textContent = fromName && toName ? (fromName + " - " + toName).toUpperCase() : "SEARCH BUSES";
    els.date.textContent = date;
    document.title = (fromName && toName ? fromName + " to " + toName + " – " : "") + "Search Buses – BUSCAR";

    els.mFrom.value = fromName;
    els.mTo.value = toName;
    els.mDate.min = todayISO();
    els.mDate.value = date;
    els.tripNote.hidden = trip !== "roundtrip";

    state.all = fromKey && toKey && fromKey !== toKey ? D.getBuses(fromKey, toKey, date) : [];

    renderChips();
    renderList();
    bindEvents();

    if (!fromText.trim() && !toText.trim()) setModify(true);
  }

  init();
})();