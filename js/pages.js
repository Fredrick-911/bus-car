/**
 * BUSCAR – Inner pages
 * Print Ticket form, Contact form (both finish on WhatsApp) and the Gallery viewer.
 * Each block only runs on the page that has its elements.
 */
(function () {
  "use strict";

  // BUSCAR WhatsApp number: country code + number, digits only
  const WHATSAPP_NUMBER = "254751611435";

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function waURL(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function setError(field, message) {
    if (!field) return;
    field.classList.toggle("has-error", !!message);
    const out = field.querySelector(".form-error");
    if (out) out.textContent = message || "";
  }

  // 07XXXXXXXX / 01XXXXXXXX / 2547XXXXXXXX / +2541XXXXXXXX -> 2547XXXXXXXX
  function kenyanMobile(raw) {
    let d = String(raw).replace(/[\s\-().]/g, "").replace(/^\+/, "");
    if (/^0[17]\d{8}$/.test(d)) d = "254" + d.slice(1);
    else if (/^[17]\d{8}$/.test(d)) d = "254" + d;
    return /^254[17]\d{8}$/.test(d) ? d : null;
  }

  // typing clears that field's error
  function clearErrorsOnInput(form) {
    form.addEventListener("input", function (e) {
      setError(e.target.closest(".form-field"), "");
    });
  }

  /* ============================================
     PRINT TICKET
     ============================================ */
  function initPrintTicket() {
    const form = document.getElementById("ticketForm");
    if (!form) return;

    const ticketInput = document.getElementById("ticketNo");
    const mobileInput = document.getElementById("ticketMobile");
    const result = document.getElementById("ticketResult");
    const link = document.getElementById("ticketWa");

    clearErrorsOnInput(form);

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const ticket = ticketInput.value.trim().toUpperCase().replace(/\s+/g, "");
      const mobile = kenyanMobile(mobileInput.value);
      const ticketOk = /^[A-Z0-9]{6,20}$/.test(ticket);

      setError(ticketInput.closest(".form-field"), ticketOk ? "" : "Enter the ticket number from your SMS or receipt.");
      setError(mobileInput.closest(".form-field"), mobile ? "" : "Enter the mobile number used to book, e.g. 0785700700.");
      if (!ticketOk || !mobile) return;

      const text = [
        "Hello BUSCAR, please help me print my ticket.",
        "",
        "Ticket number: " + ticket,
        "Mobile: 0" + mobile.slice(3)
      ].join("\n");

      const url = waURL(text);
      link.href = url;
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
      window.open(url, "_blank", "noopener");
    });
  }

  /* ============================================
     CONTACT
     ============================================ */
  function initContact() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const note = document.getElementById("contactNote");
    const f = {
      first: document.getElementById("cFirst"),
      last: document.getElementById("cLast"),
      email: document.getElementById("cEmail"),
      code: document.getElementById("cCode"),
      mobile: document.getElementById("cMobile"),
      subject: document.getElementById("cSubject"),
      message: document.getElementById("cMessage")
    };

    clearErrorsOnInput(form);

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const v = {
        first: f.first.value.trim(),
        last: f.last.value.trim(),
        email: f.email.value.trim(),
        mobile: f.mobile.value.replace(/\D/g, "").replace(/^0+/, ""),
        subject: f.subject.value.trim(),
        message: f.message.value.trim()
      };

      const checks = [
        [f.first, !!v.first, "Please enter your first name."],
        [f.last, !!v.last, "Please enter your last name."],
        [f.email, EMAIL_RE.test(v.email), "Enter a valid email address."],
        [f.mobile, v.mobile.length >= 7 && v.mobile.length <= 12, "Enter a valid mobile number."],
        [f.subject, !!v.subject, "Please add a subject."],
        [f.message, v.message.length >= 5, "Please write your message."]
      ];

      let firstBad = null;
      checks.forEach(function (c) {
        setError(c[0].closest(".form-field"), c[1] ? "" : c[2]);
        if (!c[1] && !firstBad) firstBad = c[0];
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }

      const text = [
        "Hello BUSCAR,",
        "",
        "Name: " + v.first + " " + v.last,
        "Email: " + v.email,
        "Mobile: " + f.code.value + " " + v.mobile,
        "Subject: " + v.subject,
        "",
        "Message:",
        v.message
      ].join("\n");

      const url = waURL(text);
      window.open(url, "_blank", "noopener");

      note.innerHTML = 'Opening WhatsApp… if nothing happens, <a href="' + url + '" target="_blank" rel="noopener noreferrer">tap here to send your message</a>.';
      note.hidden = false;
      form.reset();
    });
  }

  /* ============================================
     GALLERY
     ============================================ */
  function initGallery() {
    const grid = document.getElementById("galleryGrid");
    const box = document.getElementById("lightbox");
    if (!grid || !box) return;

    const items = Array.from(grid.querySelectorAll(".gallery__item"));
    const imgEl = document.getElementById("lbImg");
    const capEl = document.getElementById("lbCap");
    const countEl = document.getElementById("lbCount");
    const prevBtn = box.querySelector('[data-lb="prev"]');
    const nextBtn = box.querySelector('[data-lb="next"]');
    const closeBtn = box.querySelector('[data-lb="close"]');

    let list = [];
    let index = 0;
    let opener = null;

    // loading / missing-image states
    items.forEach(function (li) {
      const img = li.querySelector("img");
      if (!img) return;
      const ok = function () { li.classList.add("is-loaded"); };
      const bad = function () { li.classList.add("is-empty"); };

      if (img.complete) {
        if (img.naturalWidth) ok(); else bad();
      } else {
        img.addEventListener("load", ok);
        img.addEventListener("error", bad);
      }
    });

    function show(i) {
      const n = list.length;
      index = (i + n) % n;
      const img = list[index].querySelector("img");
      imgEl.src = img.currentSrc || img.src;
      imgEl.alt = img.alt;
      capEl.textContent = img.alt;
      countEl.textContent = index + 1 + " / " + n;
      const single = n < 2;
      prevBtn.hidden = single;
      nextBtn.hidden = single;
    }

    function open(li) {
      list = items.filter(function (x) { return x.classList.contains("is-loaded"); });
      const start = list.indexOf(li);
      if (start === -1) return;
      opener = li.querySelector(".gallery__btn");
      show(start);
      box.hidden = false;
      document.body.classList.add("is-locked");
      closeBtn.focus();
    }

    function close() {
      if (box.hidden) return;
      box.hidden = true;
      imgEl.src = "";
      document.body.classList.remove("is-locked");
      if (opener) opener.focus();
    }

    grid.addEventListener("click", function (e) {
      const btn = e.target.closest(".gallery__btn");
      if (!btn) return;
      const li = btn.closest(".gallery__item");
      if (li.classList.contains("is-empty")) return;
      open(li);
    });

    box.addEventListener("click", function (e) {
      const action = e.target.closest("[data-lb]");
      if (action) {
        const a = action.dataset.lb;
        if (a === "close") close();
        else if (a === "prev") show(index - 1);
        else if (a === "next") show(index + 1);
        return;
      }
      if (e.target === box) close(); // click on the dark backdrop
    });

    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "ArrowRight") show(index + 1);
    });

    // swipe on touch screens
    let startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null || list.length < 2) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) < 50) return;
      show(dx < 0 ? index + 1 : index - 1);
    }, { passive: true });
  }

  initPrintTicket();
  initContact();
  initGallery();
})();