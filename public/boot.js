/* Exécuté avant l'affichage : thème sans flash (bleu nuit ou noir), et mode « app » */
(function () {
  try {
    var d = document.documentElement, pref = "dark";
    try { pref = localStorage.getItem("theme") || "dark"; } catch (e) { }
    d.dataset.theme = pref === "black" ? "black" : "dark";
    if (window.MistDropApp || /MistDropApp/i.test(navigator.userAgent) || matchMedia("(display-mode: standalone)").matches || navigator.standalone) d.classList.add("native");
  } catch (e) { }
})();