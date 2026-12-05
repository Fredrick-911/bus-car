/**
 * BUSCAR – Our Routes
 * Search filter + Load more
 */

(function () {
  "use strict";

  const searchInput = document.getElementById("routeSearch");
  const list = document.getElementById("routesList");
  const moreBtn = document.getElementById("routesMore");

  if (!list) return;

  const items = Array.from(list.querySelectorAll("li"));
  const extraItems = items.filter((li) => li.classList.contains("is-extra"));

  function filterRoutes(query) {
    const q = query.trim().toLowerCase();
    items.forEach((li) => {
      const pill = li.querySelector(".routes__pill");
      if (!pill) return;
      const text = (pill.dataset.route || pill.textContent || "").toLowerCase();
      const match = !q || text.includes(q);

      if (match) {
        if (q) {
          li.classList.remove("is-hidden");
        } else if (li.classList.contains("is-extra") && !moreBtn.classList.contains("is-expanded")) {
          li.classList.add("is-hidden");
        } else {
          li.classList.remove("is-hidden");
        }
      } else {
        li.classList.add("is-hidden");
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      filterRoutes(this.value);
    });
  }

  if (moreBtn) {
    moreBtn.addEventListener("click", function () {
      const expanded = moreBtn.classList.toggle("is-expanded");

      extraItems.forEach((li) => {
        if (expanded) {
          li.classList.remove("is-hidden");
        } else {
          const q = (searchInput && searchInput.value.trim()) || "";
          if (!q) li.classList.add("is-hidden");
        }
      });

      moreBtn.innerHTML = expanded
        ? 'Show less <svg class="routes__more-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>'
        : 'Load more routes <svg class="routes__more-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    });
  }

  list.addEventListener("click", function (e) {
    const pill = e.target.closest(".routes__pill");
    if (!pill) return;
    const route = pill.dataset.route || pill.textContent.trim();
    console.log("Selected route:", route);

    const parts = route.split(/→|->|-/).map((s) => s.trim());
    if (parts.length >= 2) {
      const fromInput = document.getElementById("fromInput");
      const toInput = document.getElementById("toInput");
      if (fromInput) fromInput.value = parts[0].toUpperCase();
      if (toInput) toInput.value = parts[1].toUpperCase();
      const booking = document.querySelector(".booking");
      if (booking) booking.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
})();