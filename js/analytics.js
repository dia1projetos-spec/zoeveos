// Google Analytics 4 — Zoë Veos (propriedade 572244367)
(function () {
  var MEASUREMENT_ID = "G-WFKXGRZJLC";
  if (window.__zoeGaLoaded) return;
  window.__zoeGaLoaded = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  document.head.appendChild(s);

  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID);

  // Clique em qualquer link de WhatsApp (wa.me / api.whatsapp.com)
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/wa\.me\/|api\.whatsapp\.com|whatsapp\.com\/send/i.test(href)) {
      gtag("event", "whatsapp_click", {
        page_path: window.location.pathname,
        page_location: window.location.href,
        link_url: href.split("?")[0]
      });
    }
  }, true);
})();
