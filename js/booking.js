/**
 * BUSCAR – Booking search bar
 * Date helpers + form UX. Submitting opens search.html with the trip.
 */

(function () {
  "use strict";

  const dateInput = document.getElementById("dateInput");
  const dateQuick = document.getElementById("dateQuick");
  const dateField = document.querySelector(".booking__field--date");
  const fromInput = document.getElementById("fromInput");
  const toInput = document.getElementById("toInput");
  const form = document.getElementById("bookingForm");
  const submitBtn = form ? form.querySelector(".booking__submit") : null;
  const submitLabel = submitBtn ? submitBtn.textContent : "SEARCH BUS";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const TOWNS = [
    "Nairobi", "Mombasa", "Mtito Andei", "Voi", "Kaloleni", "Malindi",
    "Machakos Junction", "Kilifi", "Gede", "Timbonii", "Kampala", "Kisumu",
    "Nakuru", "Eastleigh", "Mtwapa", "South C", "Bamburi", "Nyali"
  ];
  const mobileMQ = window.matchMedia("(max-width: 600px)");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toISO(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function isToday(date) {
    const now = new Date();
    return date.getDate() === now.getDate() &&
           date.getMonth() === now.getMonth() &&
           date.getFullYear() === now.getFullYear();
  }

  function isTomorrow(date) {
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    return date.getDate() === tom.getDate() &&
           date.getMonth() === tom.getMonth() &&
           date.getFullYear() === tom.getFullYear();
  }

  // "2 Dec, 2026"
  function formatFull(date) {
    return date.getDate() + " " + MONTHS[date.getMonth()] + ", " + date.getFullYear();
  }

  function updateQuickLabel(date) {
    if (!dateQuick) return;
    if (mobileMQ.matches) dateQuick.textContent = formatFull(date);
    else if (isToday(date)) dateQuick.textContent = "Today";
    else if (isTomorrow(date)) dateQuick.textContent = "Tom";
    else dateQuick.textContent = "";
  }

  function currentDate() {
    return dateInput && dateInput.value
      ? new Date(dateInput.value + "T00:00:00")
      : new Date();
  }

  // Desktop vs mobile wording
  function applyLayout() {
    if (fromInput) fromInput.placeholder = mobileMQ.matches ? "e.g Mombasa" : "Source";
    if (toInput) toInput.placeholder = mobileMQ.matches ? "e.g Nairobi" : "Destination";
    updateQuickLabel(currentDate());
  }

  function openPicker() {
    if (!dateInput) return;
    if (typeof dateInput.showPicker === "function") {
      try { dateInput.showPicker(); } catch (e) { dateInput.focus(); }
    } else {
      dateInput.focus();
    }
  }

  // Town suggestions for From / To
  function attachTownList() {
    const dl = document.createElement("datalist");
    dl.id = "townList";
    TOWNS.forEach(function (name) {
      const o = document.createElement("option");
      o.value = name;
      dl.appendChild(o);
    });
    document.body.appendChild(dl);
    [fromInput, toInput].forEach(function (input) {
      if (input) input.setAttribute("list", "townList");
    });
  }

  if (dateInput) {
    const today = new Date();
    dateInput.value = toISO(today);
    dateInput.min = toISO(today);

    dateInput.addEventListener("change", function () {
      if (!this.value) return;
      updateQuickLabel(new Date(this.value + "T00:00:00"));
    });
  }

  attachTownList();
  applyLayout();

  if (mobileMQ.addEventListener) mobileMQ.addEventListener("change", applyLayout);
  else if (mobileMQ.addListener) mobileMQ.addListener(applyLayout);

  // Tapping anywhere on the date field opens the picker
  if (dateField && dateInput) {
    dateField.addEventListener("click", function (e) {
      if (e.target === dateInput) return;
      openPicker();
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const from = (fromInput || {}).value || "";
      const to = (toInput || {}).value || "";
      const date = (dateInput && dateInput.value) || toISO(new Date());
      const tripType = (document.querySelector('input[name="tripType"]:checked') || {}).value;

      if (!from.trim()) { fromInput.focus(); return; }
      if (!to.trim()) { toInput.focus(); return; }

      const query = new URLSearchParams({
        from: from.trim(),
        to: to.trim(),
        date: date,
        trip: tripType || "oneway"
      });

      if (submitBtn) {
        submitBtn.textContent = "SEARCHING…";
        submitBtn.disabled = true;
      }
      window.location.href = "search.html?" + query.toString();
    });
  }

  // Coming back with the browser's Back button: reset the button
  window.addEventListener("pageshow", function () {
    if (submitBtn) {
      submitBtn.textContent = submitLabel;
      submitBtn.disabled = false;
    }
  });
})();