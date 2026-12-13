/* Exécuté avant l'affichage : thème sans flash, et mode « app » (jamais de bouton Télécharger dans l'app ni la PWA) */
(function () {
  try {
    var d = document.documentElement, pref = "system";
    try { pref = localStorage.getItem("theme") || "system"; } catch (e) { }
    var light = pref === "system" ? matchMedia("(prefers-color-scheme: light)").matches : pref === "light";
    d.dataset.theme = light ? "light" : "dark";
    if (window.MistDropApp || /MistDropApp/i.test(navigator.userAgent) || matchMedia("(display-mode: standalone)").matches || navigator.standalone) d.classList.add("native");
  } catch (e) { }
})();
