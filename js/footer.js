(function () {
  "use strict";

  // ---------- WhatsApp help (edit these two lines) ----------
  // Number: country code + number, digits only (no +, spaces or leading 0)
  const WHATSAPP_NUMBER = "254792865636";
  const WHATSAPP_MESSAGE = [
    "Hello BUSCAR Coach,",
    "",
    "I would like some assistance with a booking enquiry. Kindly advise me on the available routes, schedules and fares.",
    "",
    "Thank you."
  ].join("\n");

  // ---------- Cookie bar ----------
  const cookieBar = document.getElementById("cookieBar");
  const cookieBtn = document.getElementById("cookieAccept");

  // Lets the chat bubble sit above the cookie bar on mobile (see footer.css)
  function syncCookieHeight() {
    const visible = cookieBar && !cookieBar.classList.contains("is-hidden");
    const h = visible ? cookieBar.offsetHeight : 0;
    document.documentElement.style.setProperty("--cookie-bar-h", h + "px");
  }

  if (cookieBar && cookieBtn) {
    try {
      if (localStorage.getItem("buscar_cookies_ok") === "1") {
        cookieBar.classList.add("is-hidden");
      }
    } catch (e) {}

    cookieBtn.addEventListener("click", function () {
      cookieBar.classList.add("is-hidden");
      syncCookieHeight();
      try {
        localStorage.setItem("buscar_cookies_ok", "1");
      } catch (e) {}
    });

    syncCookieHeight();
    window.addEventListener("load", syncCookieHeight);
    window.addEventListener("resize", syncCookieHeight);
  }

  // ---------- Chat bubble → WhatsApp ----------
  const chatBtn = document.getElementById("chatBubble");
  if (chatBtn) {
    chatBtn.addEventListener("click", function () {
      const url =
        "https://wa.me/" + WHATSAPP_NUMBER +
        "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);
      window.open(url, "_blank", "noopener");
    });
  }
})();