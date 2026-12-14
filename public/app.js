const $ = s => document.querySelector(s), app = $("#app");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;
const native = window.MistDropApp;

function applyTheme() {
  let pref = "dark"; try { pref = localStorage.getItem("theme") || "dark"; } catch {  }
  const t = pref === "black" ? "black" : "dark";
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "black" ? "#000000" : "#070d1f");
}
applyTheme();
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const inApp = !!native || standalone || /MistDropApp/i.test(navigator.userAgent);
if (inApp) document.documentElement.classList.add("native");
let installEvt;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });

const HEAD = "Question anonyme", QUESTION = "Écris-moi de façon anonyme";
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const COLORS = ["#e3eeff", "#ffffff", "#bcd6ff", "#8fbaff", "#5ea6ff", "#2f7bff"];
const BRAND = {"snapchat": "M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "whatsapp": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "x": "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "telegram": "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z", "messenger": "M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13", "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"};
const NET = {
  snapchat: { name: "Snapchat", pkg: "com.snapchat.android", app: "snapchat://", brand: BRAND.snapchat },
  instagram: { name: "Instagram", pkg: "com.instagram.android", app: "instagram://story-camera", brand: BRAND.instagram },
  whatsapp: { name: "WhatsApp", pkg: "com.whatsapp", app: "whatsapp://", web: u => "https://wa.me/?text=" + encodeURIComponent(u), brand: BRAND.whatsapp },
  x: { name: "X", pkg: "com.twitter.android", web: u => "https://x.com/intent/post?text=" + encodeURIComponent(u), brand: BRAND.x },
  tiktok: { name: "TikTok", pkg: "com.zhiliaoapp.musically", app: "tiktok://", brand: BRAND.tiktok },
  telegram: { name: "Telegram", pkg: "org.telegram.messenger", app: "tg://", web: u => "https://t.me/share/url?url=" + encodeURIComponent(u), brand: BRAND.telegram },
};
const ICONS = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  down: '<path d="M12 4v11m-5-4l5 5 5-5M5 20h14"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  inbox: '<path d="M4 13l2-7a2 2 0 0 1 2-1.5h8a2 2 0 0 1 2 1.5l2 7v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
  share: '<path d="M12 15V4m-4 4l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  messenger: '<path d="M12 3a9 9 0 0 0-9 9c0 2.5 1 4.7 2.7 6.2V21l2.7-1.5A9 9 0 1 0 12 3z"/><path d="M8 13l3-3.2 2 2L16 9"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5z"/>',
  text: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.5-2s0-2.5 1.5-2.5h3a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="16" cy="9" r="1"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3 0-6 1-9z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};

Object.assign(ICONS, {
  home: '<path d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  inbox: '<path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.9-6A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 12h.01M12.5 12h.01M16.5 12h.01"/>',
  share: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.500z"/>',
  credits: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="10" r="3.200"/><path d="M6 19c1.200-2.500 3.400-3.700 6-3.700s4.800 1.200 6 3.700"/>',
  heart: '<path d="M19.500 12.600 12 20l-7.500-7.400a5 5 0 1 1 7.500-6.600 5 5 0 1 1 7.500 6.600z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.300 21a1.940 1.940 0 0 0 3.400 0"/>',
});

const PROMPTS = ["Écris-moi de façon anonyme", "Dis-moi un secret", "Ce que tu n’as jamais osé me dire…", "Ton avis sincère sur moi ?", "Pose-moi une question gênante",
  "Un compliment anonyme ?", "Ta première impression de moi ?", "Une confession pour moi ?", "Qui est mon crush selon toi ?", "Un défi à me lancer ?", "Mon pire défaut selon toi ?", "Notre meilleur souvenir ?"];

Object.assign(ICONS, {
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a1 1 0 0 0-1 1c0 2.200 1.600 3.800 4 4M16 6h3a1 1 0 0 1 1 1c0 2.200-1.600 3.800-4 4M12 13v4M8 20h8M10 17h4"/>',
  edit: '<path d="M4 20h4L19 9a2.830 2.830 0 0 0-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',
});
Object.assign(ICONS, {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M4.500 4.500l1.400 1.400M18.100 18.100l1.400 1.400M2.500 12h2M19.500 12h2M4.500 19.500l1.400-1.400M18.100 5.900l1.400-1.400"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  pin: '<path d="M9 3.500h6l-.8 6 3.300 3.500H6.500l3.300-3.500z"/><path d="M12 13v7.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
});
let cfg, tab = "all", range = 7, ob = { m: 7, y: new Date().getFullYear() - 18, ageOk: false, plat: "instagram", pseudo: "" };
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {  } },
};

try { Object.assign(ob, JSON.parse(store.get("ob") || "{}")); } catch {  }
const RESUME = /^\/(accueil|boite|classement|reglages|perso)(\/|$)/;
let restoreY = null, launched = false;
const saveState = () => {
  try { if (cfg?.user && RESUME.test(location.pathname)) store.set("st", JSON.stringify({ p: location.pathname, y: Math.round(scrollY), t: tab, r: range, at: Date.now() })); } catch {  }
};
window.mdSave = saveState;
addEventListener("pagehide", saveState);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveState(); });
let scrollT; addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(saveState, 400); }, { passive: true });

let upd = null;
const plural = (n, a, b) => n + " " + (n > 1 ? b : a);
async function checkUpdate() {
  try {
    const r = await fetch("/version.json?_=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
    const d = await r.json(), rel = Array.isArray(d.releases) ? d.releases : [], cur = store.get("ver");
    if (!d.v) return;
    if (!cur) { store.set("ver", d.v); return; }
    if (cur === d.v) { upd = null; $("#upd")?.remove(); if (sheetEl?.id === "sheet-upd") closeSheet(); return; }
    const i = rel.findIndex(x => x.v === cur), fresh = i === -1 ? rel.slice(0, 1) : rel.slice(0, i);
    const notes = fresh.flatMap(x => x.notes || []), same = upd?.v === d.v;
    upd = { v: d.v, n: notes.length || 1, notes, force: !!d.force, dismissed: same && upd.dismissed, shown: same && upd.shown };
    if (!same || !$("#upd") || (upd.force && !sheetEl)) showUpdate();
  } catch {  }
}
function showUpdate() {
  $("#upd")?.remove();
  if (!upd || (upd.dismissed && !upd.force)) return;
  const b = h("div", { id: "upd", className: "upd", role: "status" },
    h("button", { type: "button", className: "upd-main", onclick: () => openUpdate() },
      h("span", { className: "si" }, ico(ICONS.refresh)),
      h("span", { className: "upd-t" }, h("b", {}, "Mise à jour disponible"), h("span", { className: "sub" }, plural(upd.n, "nouveauté", "nouveautés") + " · touche pour voir"))),
    btn("Mettre à jour", applyUpdate, "pillbtn pri"),
    upd.force ? null : h("button", { type: "button", className: "dlb-x", ariaLabel: "Plus tard", onclick: () => { upd.dismissed = true; b.remove(); } }, "×"));
  document.body.append(b);
  if (!sheetEl && (!upd.shown || upd.force)) { upd.shown = true; openUpdate(); }
}
function openUpdate() {
  if (!upd) return;
  sheet("upd", "Mise à jour", [
    h("div", { className: "updhero" },
      h("span", { className: "updico" }, ico(ICONS.refresh)),
      h("b", {}, "Nouvelle version disponible"),
      h("span", { className: "updchip" }, plural(upd.n, "nouveauté", "nouveautés")),
      h("p", { className: "muted" }, "L’app se relance et tu reprends exactement là où tu en étais.")),
    upd.notes.length ? lst(...upd.notes.map(t => h("div", { className: "srow info tip done" }, h("span", { className: "tipk" }, ico(ICONS.check)), h("span", { className: "sl" }, t)))) : null
  ], { closable: !upd.force, foot: [
    pbtn("Mettre à jour et relancer", applyUpdate, "pri", ICONS.refresh),
    upd.force ? null : pbtn("Plus tard", () => { upd.dismissed = false; closeSheet(); }, "soft")] });
}
async function applyUpdate() {
  saveState();
  toast("Mise à jour…");
  document.querySelectorAll("#upd button, .sheet button").forEach(b => { b.disabled = true; });
  document.body.classList.add("updating");
  try { for (const k of await caches.keys()) await caches.delete(k); } catch {  }
  try { await Promise.all(["/app.js", "/style.css", "/boot.js", "/index.html"].map(u => fetch(u, { cache: "reload" }).catch(() => { }))); } catch {  }
  try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {  }
  if (upd) store.set("ver", upd.v);
  try { if (typeof native?.restart === "function") { native.restart(); return; } } catch {  }
  try { native?.clearCache?.(); } catch {  }
  location.replace(RESUME.test(location.pathname) ? "/" : location.href);
}
checkUpdate();
setInterval(() => { if (!document.hidden) checkUpdate(); }, 60000);
addEventListener("online", checkUpdate); addEventListener("focus", checkUpdate);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
const qText = () => cfg?.user?.prompt || PROMPTS[0];
function touchStreak() {
  const d = new Date().toDateString(), last = store.get("sd");
  if (last === d) return +store.get("sn") || 1;
  const n = last === new Date(Date.now() - 864e5).toDateString() ? (+store.get("sn") || 0) + 1 : 1;
  store.set("sd", d); store.set("sn", n);
  try { const hs = JSON.parse(store.get("hist") || "[]"); hs.push(d); store.set("hist", JSON.stringify(hs.slice(-30))); } catch {  }
  if ([3, 7, 14, 30, 100].includes(n)) setTimeout(() => toast(" " + n + " jours d’affilée, bravo !"), 800);
  return n;
}
let lastUnread = null, liveT;
function noteUnread(c) {
  const n = c.user ? c.user.unread : 0, grew = !!c.user && lastUnread !== null && n > lastUnread;
  if (grew) {
    toast("Nouveau message anonyme");
  }
  if (c.user && !n && "Notification" in window && navigator.serviceWorker)
    navigator.serviceWorker.ready.then(r => r.getNotifications({ tag: "msg" })).then(l => l.forEach(x => x.close())).catch(() => { });
  lastUnread = c.user ? n : null;
  if (n) navigator.setAppBadge?.(n); else navigator.clearAppBadge?.();
  document.title = (n ? "(" + n + ") " : "") + "MistDrop, les messages anonymes";
  return grew;
}
function liveInit() {
  if (liveT) return;
  const poll = async () => {
    if (!cfg?.user) return;
    try {
      const c = await api("config"); if (!c.user) return;
      cfg = c; const grew = noteUnread(c); refreshNav();
      if (grew) { cache.delete("inbox"); await api("inbox").catch(() => { }); if (["/boite", "/accueil"].includes(location.pathname)) start(); }
    } catch {  }
  };
  liveT = setInterval(() => { if (!document.hidden && navigator.onLine) poll(); }, 8000);
  navigator.serviceWorker?.addEventListener("message", e => { if (e.data === "new") poll(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
}
let pushFor = "";
const b64u = v => Uint8Array.from(atob((v + "=".repeat((4 - v.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const sameKey = (a, b) => { a = new Uint8Array(a); return a.length === b.length && a.every((x, i) => x === b[i]); };
const pushOK = () => !native && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
function askAlerts() {
  if (!pushOK() || !cfg?.user || !cfg.vapid || Notification.permission !== "default" || document.querySelector(".ask") || Date.now() - (+store.get("askLater") || 0) < 864e5) return;
  const box = h("aside", { className: "ask" },
    h("div", { className: "ask-demo" }, h("img", { src: "/icon-192.png", alt: "" }), h("span", {}, h("b", {}, "MistDrop"), "Tu as un nouveau message anonyme")),
    h("h2", {}, "Quelqu’un va t’écrire"),
    h("p", {}, "Active les notifications pour le savoir tout de suite, même site fermé."),
    pbtn("Activer les notifications", async () => { box.remove(); store.set("alerts", "1"); await pushOn(); pushFor = cfg.user.pseudo; toast("Notifications activées"); await start(); }, "pri", ICONS.bell),
    pbtn("Plus tard", async () => { store.set("askLater", String(Date.now())); box.remove(); }, "soft"));
  document.body.append(box);
}
const alertsOn = () => store.get("alerts") !== "0" && ((!!native && store.get("alerts") !== "0") || (pushOK() && Notification.permission === "granted"));
async function pushSub(create) {
  const reg = await navigator.serviceWorker.ready, key = b64u(cfg.vapid);
  let sub = await reg.pushManager.getSubscription();
  if (sub && !sameKey(sub.options.applicationServerKey, key)) { await sub.unsubscribe(); sub = null; }
  if (!sub && create) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  return sub;
}
const pushSend = sub => { const j = sub.toJSON(); return rawApi("push/subscribe", "POST", { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }); };
async function pushOn() {
  if (!pushOK()) throw new Error("Ce navigateur ne gère pas les notifications. Sur iPhone : Partager → Sur l’écran d’accueil, puis rouvre MistDrop.");
  if (!cfg?.vapid) throw new Error("Les notifications ne sont pas encore activées sur le serveur.");
  if (Notification.permission === "default") await Notification.requestPermission();
  if (Notification.permission !== "granted") throw new Error("Notifications bloquées : autorise-les dans les réglages du site.");
  await pushSend(await pushSub(true));
}
async function pushOff() {
  pushFor = "";
  if (!pushOK() || !cfg?.vapid) return;
  try { const sub = await pushSub(false); if (sub) { await rawApi("push/unsubscribe", "POST", { endpoint: sub.endpoint }).catch(() => { }); await sub.unsubscribe(); } } catch {  }
}
async function pushSync() {
  if (!pushOK() || !cfg?.user || !cfg.vapid || store.get("alerts") === "0" || Notification.permission !== "granted") return;
  try { await pushSend(await pushSub(true)); } catch { pushFor = "";  }
}
addEventListener("pointerdown", e => { if (cfg?.user && e.target.closest?.("a[href='/boite']")) api("inbox").catch(() => { }); }, { passive: true });
const pf = () => NET[store.get("pf")] ? store.get("pf") : "instagram";
function h(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }
const ico = (d, cls = "") => h("span", { className: "ico " + cls, innerHTML: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` });
const LOGO = '<img src="/logo.png" alt="" width="96" height="96" decoding="async">';
const bico = (d, cls = "") => h("span", { className: "ico brand " + cls, innerHTML: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>` });
const netIco = (k, cls = "") => { const c = chan(k); return c.brand ? bico(c.brand, cls) : ico(c.icon, cls); };
const themeBtn = () => h("button", { type: "button", className: "ib themebtn", ariaLabel: "Changer de thème : bleu nuit ou noir", title: "Bleu nuit / Noir",
  onclick: () => { store.set("theme", document.documentElement.dataset.theme === "black" ? "dark" : "black"); applyTheme(); } }, ico(ICONS.moon));
function themePicker() {
  const box = h("div", { className: "themes", role: "radiogroup", ariaLabel: "Apparence" });
  const draw = () => {
    const cur = store.get("theme") === "black" ? "black" : "dark";
    box.replaceChildren(...[["dark", "Bleu nuit"], ["black", "Noir"]].map(([k, l]) =>
      h("button", { type: "button", role: "radio", ariaChecked: String(cur === k), className: "th" + (cur === k ? " on" : ""), onclick: () => { store.set("theme", k); applyTheme(); draw(); } }, h("span", { className: "tp tp-" + k }), l)));
  };
  draw(); return box;
}
const tutoTodo = () => !!cfg?.user && store.get("tuto:" + cfg.user.pseudo) === "todo";
const heroArt = (id = "ha") => h("span", { className: "heroart", innerHTML: `<svg class="hero-art" viewBox="0 0 360 320" role="img" aria-label="Des amis envoient des messages anonymes sur ton téléphone">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop class="g0" offset="0"/><stop class="g1" offset="1"/></linearGradient></defs>
<ellipse cx="180" cy="170" rx="172" ry="142" fill="url(#${id})"/>
<path class="arc" d="M62 100C92 84 100 108 126 120"/><path class="arc" d="M76 176C98 176 106 172 126 172"/><path class="arc" d="M62 252C92 254 100 228 126 216"/>
<path class="arc" d="M298 128C270 112 262 130 238 136"/><path class="arc" d="M294 236C268 242 262 216 238 210"/>
<rect class="ph" x="112" y="38" width="136" height="244" rx="28"/><rect class="pn" x="156" y="50" width="48" height="7" rx="3.500"/>
<circle class="av2" cx="136" cy="90" r="10"/><rect class="ln" x="152" y="82" width="52" height="6" rx="3"/><rect class="ln s" x="152" y="93" width="34" height="5" rx="2.500"/>
<g class="m"><rect class="bi" x="128" y="118" width="104" height="40" rx="14"/><rect class="bl" x="140" y="130" width="64" height="5" rx="2.500"/><rect class="bl" x="140" y="142" width="42" height="5" rx="2.500"/></g>
<g class="m m2"><rect class="bs" x="128" y="168" width="84" height="36" rx="14"/><rect class="bd" x="140" y="179" width="52" height="5" rx="2.500"/><rect class="bd" x="140" y="190" width="30" height="5" rx="2.500"/></g>
<g class="m m3"><rect class="bo" x="128" y="214" width="96" height="36" rx="14"/><rect class="lk" x="140" y="229" width="13" height="10" rx="2.500"/><path class="lk2" d="M143 229v-3a3.500 3.500 0 0 1 7 0v3"/><rect class="bd" x="162" y="229" width="46" height="5" rx="2.500"/></g>
<g class="sn"><circle class="hd" cx="44" cy="82" r="15"/><text class="q" x="44" y="88.500" text-anchor="middle">?</text><path class="bo2" d="M20 126a24 24 0 0 1 48 0z"/></g>
<g class="sn s2n"><circle class="hd" cx="46" cy="160" r="15"/><text class="q" x="46" y="166.500" text-anchor="middle">?</text><path class="bo2" d="M22 206a24 24 0 0 1 48 0z"/></g>
<g class="sn s3n"><circle class="hd" cx="40" cy="236" r="15"/><text class="q" x="40" y="242.500" text-anchor="middle">?</text><path class="bo2" d="M16 282a24 24 0 0 1 48 0z"/></g>
<g class="sn s2n"><circle class="hd" cx="318" cy="112" r="15"/><text class="q" x="318" y="118.500" text-anchor="middle">?</text><path class="bo2" d="M294 156a24 24 0 0 1 48 0z"/></g>
<g class="sn s3n"><circle class="hd" cx="314" cy="222" r="15"/><text class="q" x="314" y="228.500" text-anchor="middle">?</text><path class="bo2" d="M290 266a24 24 0 0 1 48 0z"/></g>
<g class="env e1" transform="translate(84 90)"><g><rect width="24" height="17" rx="4"/><path d="M2.500 4l9.500 7.500L21.500 4"/></g></g>
<g class="env e2" transform="translate(88 160)"><g><rect width="24" height="17" rx="4"/><path d="M2.500 4l9.500 7.500L21.500 4"/></g></g>
<g class="env e3" transform="translate(80 236)"><g><rect width="24" height="17" rx="4"/><path d="M2.500 4l9.500 7.500L21.500 4"/></g></g>
<g class="env e4" transform="translate(262 108)"><g><rect width="24" height="17" rx="4"/><path d="M2.500 4l9.500 7.500L21.500 4"/></g></g>
<g class="env e2" transform="translate(258 214)"><g><rect width="24" height="17" rx="4"/><path d="M2.500 4l9.500 7.500L21.500 4"/></g></g>
</svg>` });
const card = (...k) => h("div", { className: "card" }, ...k);
const mascot = (c = "") => h("span", { className: "mascot " + c, role: "img", ariaLabel: "Logo MistDrop", innerHTML: LOGO });
const link = (label, href, cls = "btn") => h("a", { href, className: cls }, label);
const screen = (cls, ...k) => h("div", { className: "screen " + cls }, h("div", { className: "inner" }, ...k));
const back = () => h("button", { type: "button", className: "bk", ariaLabel: "Retour", onclick: () => history.back() }, ico(ICONS.left));
const backLink = () => { const a = link("", "/boite", "ib"); a.ariaLabel = "Retour à la boîte"; a.append(ico(ICONS.left)); return a; };

function toast(text, icon = ICONS.bell) {
  $("#toast")?.remove();
  const e = h("div", { id: "toast", role: "alert" }, ico(icon), text);
  document.body.append(e);
  setTimeout(() => { e.classList.add("out"); setTimeout(() => e.remove(), 300); }, icon === ICONS.check ? 2200 : 4200);
}
const act = fn => async e => { e?.preventDefault?.(); try { await fn(e); } catch (x) { toast(x.message); } };
const btn = (label, fn, cls = "") => h("button", { type: "button", className: cls, onclick: act(fn) }, label);
const pbtn = (label, fn, cls, icon) => { const b = btn("", fn, "pillbtn " + cls); if (icon) b.append(ico(icon)); b.append(label); return b; };

let offline = !navigator.onLine, stale = false;
function setOffline(v) {
  if (v === offline && document.body.classList.contains("offline") === v) return;
  offline = v; document.body.classList.toggle("offline", v);
}
const NO_NET = "Hors connexion : cette action a besoin d’Internet.";
async function rawApi(path, method = "GET", body) {
  if (method !== "GET" && !navigator.onLine) throw Object.assign(new Error(NO_NET), { status: 0, offline: true });
  let res, data;
  try { res = await fetch("/api/" + path, { method, body: body && JSON.stringify(body) }); }
  catch {
    if (!navigator.onLine) setOffline(true);
    throw Object.assign(new Error(navigator.onLine ? "Connexion impossible. Vérifie ton réseau puis réessaie." : "Hors connexion : impossible de charger cette page."), { status: 0, offline: !navigator.onLine });
  }
  if (res.headers.get("x-mist-cache")) { stale = true; setOffline(true); }
  else if (res.headers.get("x-mist-offline")) { setOffline(true); throw Object.assign(new Error("Hors connexion : cette page n’est pas disponible sans Internet."), { status: 0, offline: true }); }
  else if (navigator.onLine && offline) setOffline(false);
  try { data = await res.json(); } catch { throw Object.assign(new Error("Le serveur ne répond pas correctement (" + res.status + ")."), { status: res.status || 500 }); }
  if (!res.ok) throw Object.assign(new Error(data.error || "Erreur " + res.status), { status: res.status });
  return data;
}
const cache = new Map(), rankC = new Map();
let meC = null;
const loadMe = async () => { if (meC && Date.now() - meC.t < 30000) return meC.d; const d = await rawApi("me").catch(() => null); meC = { t: Date.now(), d }; return d; };
const meText = m => m?.pos ? "#" + m.pos + " · " + fmtN(m.score) + " pts" : "Rejoins le classement";
async function api(path, method = "GET", body) {
  if (method === "GET" && path === "inbox") {
    const c = cache.get(path);
    if (c && Date.now() - c.t < 10000) return c.p;
    if (c && Date.now() - c.t < 60000) {
      c.t = Date.now();
      rawApi(path).then(d => { if (cache.get(path) === c) c.p = Promise.resolve(d); }).catch(() => { });
      return c.p;
    }
    const p = rawApi(path); cache.set(path, { t: Date.now(), p }); p.catch(() => cache.delete(path)); return p;
  }
  const d = await rawApi(path, method, body);
  if (method !== "GET") {
    cache.clear(); rankC.clear(); meC = null;
    if (/^(register|login|recover|logout|password|account)$/.test(path)) { cfg = null; pushFor = ""; navigator.serviceWorker?.controller?.postMessage("clear-api"); }
    else if (path.startsWith("msg/")) rawApi("config").then(c => { cfg = c; noteUnread(c); refreshNav(); }).catch(() => { });
  }
  return d;
}
const save = async o => { await api("settings", "POST", { words: cfg.user.words, open: cfg.user.open, ...o }); cfg = await api("config"); };

const myUrl = () => location.origin + "/@" + cfg.user.pseudo;
const copy = async url => { await navigator.clipboard.writeText(url); toast("Lien copié"); };
const dayIdx = t => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t * 1000).setHours(0, 0, 0, 0)) / 864e5);
const ago = t => {
  const s = Math.max(1, Math.floor(Date.now() / 1000 - t)), f = (n, u) => `il y a ${n} ${u}${n > 1 && u !== "mois" ? "s" : ""}`;
  return s < 60 ? f(s, "seconde") : s < 3600 ? f(Math.floor(s / 60), "minute") : s < 86400 ? f(Math.floor(s / 3600), "heure") : s < 604800 ? f(Math.floor(s / 86400), "jour")
    : new Date(t * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};
const fmtN = n => Number(n).toLocaleString("fr-FR");
function countUp(el, to) {
  if (reduced || to < 2) return void (el.textContent = fmtN(to));
  const t0 = performance.now(), d = 900;
  const step = t => { const k = Math.min(1, (t - t0) / d); el.textContent = fmtN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

const logoReady = new Promise(r => { const i = Object.assign(new Image(), { src: "/logo.png", onload: () => r(i), onerror: () => r(null) }); });

const enc = encodeURIComponent;
const SHARE_DEF = { fmt: "story", sty: "night", link: "1", mlink: "1", mode: "img" };
const shareOpt = k => store.get("s_" + k) ?? SHARE_DEF[k];
const setOpt = (k, v) => store.set("s_" + k, v);
const MESSAGES = ["Écris-moi anonymement", "Dis-moi ce que tu penses vraiment", "Pose-moi une question, je ne saurai pas qui c’est", "Un secret ? Une confession ? Je t’écoute"];
const shareMsg = () => store.get("s_msg") || MESSAGES[0];
const msgText = (withLink = true, m = shareMsg()) => m + (withLink ? "\n" + myUrl() : "");
const IMG_FORMATS = { story: { name: "Story 9:16", w: 1080, h: 1920 }, square: { name: "Carré 1:1", w: 1080, h: 1080 } };
const IMG_THEMES = {
  custom: { name: "Perso", bg: ["#1650d6"], pill: "rgba(0,0,0,.3)", ink: "#fff", foot: "#fff" },
  night: { name: "Nuit", bg: ["#050b1f"], pill: "#112150", ink: "#ffffff", foot: "#9fb4e0" },
  light: { name: "Clair", bg: ["#eaf2ff"], pill: "#ffffff", ink: "#0b1636", foot: "#566a96" },
  aurora: { name: "Dégradé", bg: ["#1650d6", "#2f7bff", "#8fc0ff"], pill: "rgba(255,255,255,.16)", ink: "#ffffff", foot: "rgba(255,255,255,.85)" },
  net: { name: "Blanc", bg: ["#ffffff"], pill: "#f0f0f0", ink: "#0a0a0a", foot: "#52525b" },
};

const MSG_WEB = {
  whatsapp: t => "https://wa.me/?text=" + enc(t),
  telegram: (t, u) => "https://t.me/share/url?url=" + enc(u) + "&text=" + enc(t.replace(u, "").trim()),
  x: (t, u) => "https://x.com/intent/post?text=" + enc(t.replace(u, "").trim()) + "&url=" + enc(u),
  messenger: (t, u) => "fb-messenger://share?link=" + enc(u),
  facebook: (t, u) => "https://www.facebook.com/sharer/sharer.php?u=" + enc(u),
  sms: t => "sms:?&body=" + enc(t),
  mail: t => "mailto:?subject=" + enc("MistDrop") + "&body=" + enc(t),
};
const EXTRA = {
  messenger: { name: "Messenger", pkg: "com.facebook.orca", brand: BRAND.messenger },
  sms: { name: "SMS", pkg: "", icon: ICONS.chat },
  mail: { name: "E-mail", pkg: "", icon: ICONS.mail },
  facebook: { name: "Facebook", pkg: "com.facebook.katana", brand: BRAND.facebook },
};
const chan = k => NET[k] || EXTRA[k];
const HINT = {
  snapchat: "Lien copié. Dans ton snap : touche le trombone, puis colle le lien.",
  instagram: "Lien copié. Dans ta story : sticker « Lien », puis colle-le.",
  tiktok: "Lien copié. Colle-le dans ta bio TikTok.",
};

function paintBg(x, W, H, T, color) {
  if (T.bg && T.bg.length === 1) { x.fillStyle = T.bg[0]; x.fillRect(0, 0, W, H); return; }
  if (T.bg) {
    const g = x.createLinearGradient(0, 0, W * .6, H); T.bg.forEach((c, i) => g.addColorStop(i / (T.bg.length - 1), c));
    x.fillStyle = g; x.fillRect(0, 0, W, H); return;
  }
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.6)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}

const storyBlob = async o => { const c = await storyCanvas(o); return new Promise(r => c.toBlob(r, "image/png")); };
async function storyCanvas({ scale = 1, head, body, color, url, fmt = shareOpt("fmt"), sty = shareOpt("sty"), link = shareOpt("link") === "1" }) {
  const [logo] = await Promise.all([logoReady, document.fonts.load('700 80px Urbanist'), document.fonts.load('500 40px Urbanist')]);
  const F = IMG_FORMATS[fmt] || IMG_FORMATS.story, T = IMG_THEMES[sty] || IMG_THEMES.night, sq = F === IMG_FORMATS.square, W = F.w, HH = F.h;
  const L = sq ? { x: 110, y: 100, w: 860, h: 600, band: 160, pill: 770, logo: 930, name: 1038, k: .85, ls: 72 }
    : { x: 80, y: 520, w: 920, h: 760, band: 210, pill: 1400, logo: 1640, name: 1820, k: 1, ls: 120 };
  const SANS = 'Urbanist, system-ui, sans-serif';
  const P = sty === "custom" ? custom() : null, mine = P && head === HEAD, rad = P ? P.radius : 56;
  const FONT = P ? (FONTS[P.font] || FONTS.sans)[1] : SANS;
  if (P && !sq) L.y += P.y;
  if (mine) { color = P.band; head = P.title.trim() || head; }
  const c = h("canvas", { width: W * scale, height: HH * scale }), x = c.getContext("2d");
  x.scale(scale, scale);
  if (P) await paintCustom(x, W, HH, P); else paintBg(x, W, HH, T, color);

  x.save(); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = 70 * scale; x.shadowOffsetY = 24 * scale;
  x.globalAlpha = P ? P.alpha / 100 : 1; x.fillStyle = P ? P.card : "#ffffff"; x.beginPath(); x.roundRect(L.x, L.y, L.w, L.h, rad); x.fill(); x.restore();
  x.save(); x.beginPath(); x.roundRect(L.x, L.y, L.w, L.h, rad); x.clip(); x.fillStyle = color; x.fillRect(L.x, L.y, L.w, L.band); x.restore();

  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = P ? P.headInk : "#0a0a0a";
  x.font = "500 " + Math.round(44 * L.k) + "px " + SANS; x.fillText(head, W / 2, L.y + L.band / 2, L.w - 120);
  x.fillStyle = P ? P.ink : "#0a0a0a";

  const size = Math.round((body.length > 90 ? 52 : body.length > 45 ? 64 : 80) * L.k * (P ? P.size / 100 : 1));
  x.font = `700 ${size}px ${FONT}`;
  const lines = []; let line = "";
  for (const w of body.split(/\s+/)) {
    const n = line ? line + " " + w : w;
    if (x.measureText(n).width > L.w - 140 && line) { lines.push(line); line = w; } else line = n;
  }
  lines.push(line);
  const shown = lines.slice(0, 6), lh = size * 1.12, mid = L.y + L.band + (L.h - L.band) / 2;
  if (lines.length > 6) shown[5] += "…";
  shown.forEach((l, i) => x.fillText(l, W / 2, mid + (i - (shown.length - 1) / 2) * lh, L.w - 120));

  if (link) {
    x.fillStyle = T.pill; x.beginPath(); x.roundRect((W - 800) / 2, L.pill, 800, 112, 56); x.fill();
    if (sty === "light") { x.strokeStyle = "rgba(0,0,0,.1)"; x.lineWidth = 2; x.stroke(); }
    x.fillStyle = P ? P.foot : T.ink; x.font = "500 40px " + SANS; x.fillText(url, W / 2, L.pill + 57, 740);
  }
  if (logo && (!P || P.logo)) { x.save(); x.beginPath(); x.roundRect((W - L.ls) / 2, L.logo, L.ls, L.ls, L.ls * .27); x.clip(); x.drawImage(logo, (W - L.ls) / 2, L.logo, L.ls, L.ls); x.restore(); }
  x.fillStyle = P ? P.foot : T.foot; x.font = "500 " + (sq ? 34 : 38) + "px " + SANS; x.fillText("MistDrop", W / 2, L.name);
  return c;
}

const CUSTOM_DEF = { bg1: "#1650d6", bg2: "#5ea6ff", angle: 160, pattern: "none", card: "#ffffff", band: "#e3eeff", headInk: "#0a0a0a", ink: "#0a0a0a", foot: "#ffffff", title: "", font: "sans", size: 100, radius: 56, alpha: 100, y: 0, logo: true, deco: "", decoColor: "#ffffff" };
const FONTS = { sans: ["Moderne", "Urbanist, system-ui, sans-serif"], serif: ["Élégante", "Georgia, serif"], fun: ["Fun", "'Comic Sans MS', 'Chalkboard SE', cursive"], mono: ["Machine", "'Courier New', monospace"], bold: ["Impact", "Impact, 'Arial Black', sans-serif"] };
const custom = () => { try { return { ...CUSTOM_DEF, ...JSON.parse(store.get("custom") || "{}") }; } catch { return { ...CUSTOM_DEF }; } };
const imgs = new Map();
const loadImg = src => {
  if (!imgs.has(src)) {
    if (imgs.size > 30) imgs.clear();
    imgs.set(src, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  }
  return imgs.get(src);
};
let photo = store.get("photo") || "";

async function paintCustom(x, W, H, P) {
  const a = P.angle * Math.PI / 180, dx = Math.sin(a) * W / 2, dy = -Math.cos(a) * H / 2;
  const g = x.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy); g.addColorStop(0, P.bg1); g.addColorStop(1, P.bg2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const img = photo && await loadImg(photo);
  if (img) { const k = Math.max(W / img.width, H / img.height); x.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); }
  x.fillStyle = x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 18;
  if (P.pattern === "dots") { x.beginPath(); for (let i = 40; i < W; i += 90) for (let j = 40; j < H; j += 90) { x.moveTo(i + 9, j); x.arc(i, j, 9, 0, 7); } x.fill(); }
  if (P.pattern === "lines") for (let i = -H; i < W; i += 90) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
  if (P.pattern === "rings") for (let r = 120; r < H; r += 140) { x.beginPath(); x.arc(W / 2, H / 2, r, 0, 7); x.stroke(); }
  if (ICONS[P.deco]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="${P.decoColor}" color="${P.decoColor}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[P.deco]}</svg>`;
    const i = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    if (i) [[.13, .09, 150, -.3], [.84, .16, 110, .25], [.5, .06, 80, 0], [.1, .77, 100, .3], [.89, .83, 160, -.2]].forEach(([px, py, s, r]) => { x.save(); x.translate(W * px, H * py); x.rotate(r); x.drawImage(i, -s / 2, -s / 2, s, s); x.restore(); });
  }
}

const shrink = async file => {
  const url = URL.createObjectURL(file), i = await loadImg(url); URL.revokeObjectURL(url);
  if (!i) throw new Error("Image illisible.");
  const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = h("canvas", { width: i.width * k, height: i.height * k });
  c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .82);
};

const PRESETS = [["Bleu nuit", "#050b1f", "#1650d6", "#e3eeff"], ["Blanc", "#ffffff", "#d4d4d8", "#f4f4f5"], ["Aurore", "#2a1752", "#ff7a3d", "#d8c9ff"], ["Violet", "#12051f", "#a21caf", "#f0abfc"], ["Océan", "#03254c", "#2ec4e6", "#bfe3ff"], ["Bonbon", "#ff5c93", "#ffc4d9", "#ffe2a8"], ["Forêt", "#0b3d2e", "#7bd88f", "#c0f0d8"], ["Nuit", "#050507", "#2b2742", "#2f8cf0"], ["Feu", "#7a0c0c", "#ffb000", "#ffe2a8"], ["Mono", "#000000", "#555560", "#ffffff"]];

function studio() {
  let P = custom(), tab = "presets", mine = [], busy = false, dirty = false, saveT;
  const view = h("canvas", { className: "s2-view", ariaLabel: "Aperçu de ta story" }), panel = h("div", { className: "s2-panel card" }), tabs = h("div", { className: "s2-tabs", role: "tablist" });
  const data = () => ({ head: HEAD, body: qText(), color: P.band });
  const opts = () => ({ ...data(), url: myUrl().replace(/^https?:\/\//, ""), sty: "custom" });
  const paint = async () => {
    if (busy) { dirty = true; return; }
    busy = true;
    try {
      do { dirty = false; const c = await storyCanvas({ ...opts(), scale: .4 }); view.width = c.width; view.height = c.height; view.getContext("2d").drawImage(c, 0, 0); } while (dirty);
    } finally { busy = false; }
  };
  const keep = () => { store.set("custom", JSON.stringify(P)); setOpt("sty", "custom"); };
  const set = o => {
    Object.assign(P, o); keep(); store.set("customAt", String(Date.now())); requestAnimationFrame(paint);
    clearTimeout(saveT); saveT = setTimeout(() => rawApi("styles", "POST", { name: "", data: P }).catch(() => { }), 1200);
  };
  const color = (k, label) => h("label", { className: "s2-color" }, h("input", { type: "color", value: P[k], oninput: e => set({ [k]: e.target.value }) }), label);
  const range = (k, label, min, max) => h("label", { className: "s2-range" }, label, h("input", { type: "range", min, max, value: P[k], oninput: e => set({ [k]: +e.target.value }) }));
  const chip = (label, on, fn, icon) => h("button", { type: "button", className: "chip" + (on ? " on" : ""), onclick: act(fn) }, icon ? ico(ICONS[icon]) : null, label);
  const chips = (k, list) => h("div", { className: "chips wrap" }, ...list.map(([v, l, icon]) => chip(l, P[k] === v, () => { set({ [k]: v }); draw(); }, icon)));
  const swatch = (name, o, del) => {
    const dot = h("i"); dot.style.background = `linear-gradient(160deg, ${o.bg1}, ${o.bg2})`;
    const band = h("b"); band.style.background = o.band; dot.append(band);
    return h("div", { className: "s2-pre" }, h("button", { type: "button", onclick: () => { set({ ...o }); draw(); } }, dot, h("span", {}, name)),
      del ? h("button", { type: "button", className: "s2-del", ariaLabel: "Supprimer " + name, onclick: act(del) }, ico(ICONS.x)) : null);
  };
  const reload = async () => { mine = (await rawApi("styles")).filter(s => s.name); draw(); };
  const PANES = {
    presets: () => {
      const name = h("input", { maxLength: 30, placeholder: "Nom de ton preset", ariaLabel: "Nom du preset" });
      return [h("h3", {}, "Mes presets"), mine.length ? h("div", { className: "s2-grid" }, ...mine.map(s => swatch(s.name, s.data, async () => { await api("styles", "DELETE", { name: s.name }); await reload(); }))) : h("p", { className: "muted" }, "Règle ta story, donne-lui un nom et enregistre-la."),
        h("div", { className: "s2-save" }, name, pbtn("Enregistrer", async () => { const n = name.value.trim(); if (!n) throw new Error("Donne un nom au preset."); await api("styles", "POST", { name: n, data: P }); toast("Preset enregistré"); await reload(); }, "pri", ICONS.check)),
        h("h3", {}, "Modèles"), h("div", { className: "s2-grid" }, ...PRESETS.map(([n, bg1, bg2, band]) => swatch(n, { ...CUSTOM_DEF, bg1, bg2, band })))];
    },
    colors: () => [h("div", { className: "s2-colors" }, color("bg1", "Fond 1"), color("bg2", "Fond 2"), color("band", "Bandeau"), color("headInk", "Titre"), color("card", "Carte"), color("ink", "Question"), color("foot", "Bas"), color("decoColor", "Icônes"))],
    bg: () => {
      const file = h("input", { type: "file", accept: "image/*", hidden: true, onchange: act(async e => { if (!e.target.files[0]) return; photo = await shrink(e.target.files[0]); store.set("photo", photo); set({}); draw(); }) });
      return [range("angle", "Angle du dégradé", 0, 360), chips("pattern", [["none", "Uni"], ["dots", "Points"], ["lines", "Rayures"], ["rings", "Cercles"]]), file,
        pbtn("Mettre ma photo", () => file.click(), "soft", ICONS.image),
        photo ? pbtn("Retirer la photo", () => { photo = ""; store.set("photo", ""); set({}); draw(); }, "soft", ICONS.trash) : null,
        h("p", { className: "muted" }, "La photo reste sur cet appareil.")];
    },
    text: () => [h("input", { maxLength: 40, value: P.title, placeholder: "Titre : " + HEAD, ariaLabel: "Titre du bandeau", oninput: e => set({ title: e.target.value }) }), chips("font", Object.entries(FONTS).map(([k, v]) => [k, v[0]])), range("size", "Taille de la question", 60, 150)],
    shape: () => [range("radius", "Arrondi", 0, 100), range("alpha", "Opacité de la carte", 30, 100), range("y", "Hauteur de la carte (Story)", -300, 80), chips("logo", [[true, "Avec logo"], [false, "Sans logo"]]),
      h("div", { className: "chips wrap" }, ...Object.entries(IMG_FORMATS).map(([k, v]) => chip(v.name, shareOpt("fmt") === k, () => { setOpt("fmt", k); set({}); draw(); })))],
    icons: () => [chips("deco", [["", "Aucune"], ["heart", "Cœurs", "heart"], ["star", "Étoiles", "star"], ["flame", "Flammes", "flame"], ["chat", "Bulles", "chat"], ["mail", "Lettres", "mail"], ["lock", "Secrets", "lock"]])],
  };
  const TABS = [["presets", "Presets", "star"], ["colors", "Couleurs", "palette"], ["bg", "Fond", "image"], ["text", "Texte", "text"], ["shape", "Carte", "set"], ["icons", "Icônes", "heart"]];
  function draw() {
    tabs.replaceChildren(...TABS.map(([k, l, i]) => h("button", { type: "button", role: "tab", ariaSelected: String(tab === k), className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); } }, ico(ICONS[i]), l)));
    panel.replaceChildren(...PANES[tab]().filter(Boolean));
  }
  keep(); draw(); requestAnimationFrame(paint);
  rawApi("styles").then(list => {
    mine = list.filter(s => s.name);
    const cur = list.find(s => !s.name);
    if (cur && cur.at * 1000 > +(store.get("customAt") || 0)) { P = { ...CUSTOM_DEF, ...cur.data }; keep(); paint(); }
    draw();
  }).catch(() => { });
  const side = h("div", { className: "s2-side" }, view, h("div", { className: "s2-actions" },
    pbtn("Partager", () => openShare(pf(), data()), "pri", ICONS.share),
    pbtn("Enregistrer l’image", async () => download(await storyBlob(opts())), "soft", ICONS.down)));
  return h("div", { className: "s2" }, side, h("div", { className: "s2-ctl" }, tabs, panel));
}

async function linkStickerBlob(url) {
  const [logo] = await Promise.all([logoReady, document.fonts.load('600 48px Urbanist')]);
  const c = h("canvas", { width: 960, height: 220 }), x = c.getContext("2d");
  x.save(); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24; x.shadowOffsetY = 8;
  x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(30, 20, 900, 160, 80); x.fill(); x.restore();
  if (logo) { x.save(); x.beginPath(); x.roundRect(62, 52, 96, 96, 28); x.clip(); x.drawImage(logo, 62, 52, 96, 96); x.restore(); }
  x.fillStyle = "#15151b"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = "600 48px Urbanist, system-ui, sans-serif"; x.fillText(url, 186, 102, 720);
  return new Promise(r => c.toBlob(r, "image/png"));
}
const toB64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.readAsDataURL(blob); });
const download = (blob, name = "mistdrop-story.png") => {
  if (native) return blob.type === "image/png" ? toB64(blob).then(b => native.shareImage(b, "")) : blob.text().then(t => native.shareText(name, t));
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const ownCard = () => ({ head: HEAD, body: qText(), color: COLORS[0] });
const markGoal = card => {
  if (card?.head === HEAD && store.get("sh") !== new Date().toDateString()) { store.set("sh", new Date().toDateString()); return true; }
  return false;
};

async function sendImage(net, card, o = {}) {
  const url = myUrl(), text = o.text ?? msgText(true, card.msg);
  const blob = await storyBlob({ ...card, url: url.replace(/^https?:\/\//, "") });
  navigator.clipboard?.writeText(url).catch(() => { });
  const tip = HINT[net] || "Lien copié";
  if (native) {
    const b64 = await toB64(blob), pkg = o.any ? "" : (chan(net)?.pkg || "");
    toast(tip);
    try { native.shareImage(b64, pkg, text); } catch { native.shareImage(b64, pkg); }
    return;
  }
  const file = new File([blob], "mistdrop-story.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text, title: "MistDrop" }); toast(tip); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  download(blob);
  let pasted = false;
  try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); pasted = true; } catch {  }
  const n = chan(net) || NET.instagram;
  toast(pasted ? `Image copiée et enregistrée. Colle-la dans ta story ${n.name}.` : `Image enregistrée, lien copié. Ajoute-la à ta story ${n.name}.`);
  if (o.any) return;
  if (touch && n.app) setTimeout(() => { location.href = n.app; }, 1000);
  else if (n.web) setTimeout(() => open(n.web(url), "_blank", "noopener"), 1000);
}

let sheetEl = null, sheetGuard = false;
function closeSheet(viaPop) {
  if (!sheetEl) return false;
  sheetEl.remove(); sheetEl = null; document.body.classList.remove("lock");
  if (!viaPop && history.state?.sheet) { sheetGuard = true; history.back(); }
  if (upd && !upd.shown) setTimeout(showUpdate, 400);
  return true;
}
function sheet(id, title, kids, { closable = true, foot } = {}) {
  const fresh = !sheetEl; sheetEl?.remove();
  const back = h("div", { id: "sheet-" + id, className: "sheet-back", onclick: e => { if (e.target === back && closable) closeSheet(); } },
    h("div", { className: "sheet", role: "dialog", ariaModal: "true", ariaLabel: title },
      h("div", { className: "sh-head" }, h("b", {}, title), closable ? h("button", { type: "button", className: "ib", ariaLabel: "Fermer", onclick: () => closeSheet() }, ico(ICONS.x)) : null),
      h("div", { className: "sh-body" }, ...kids.flat().filter(Boolean)),
      foot ? h("div", { className: "sh-foot" }, ...foot.filter(Boolean)) : null));
  back._closable = closable; sheetEl = back;
  document.body.append(back); document.body.classList.add("lock");
  if (fresh) history.pushState({ sheet: 1 }, "", location.href);
  return back.querySelector(".sh-body");
}
window.mdBack = () => sheetEl ? (sheetEl._closable !== false && closeSheet(), true) : false;
addEventListener("keydown", e => { if (e.key === "Escape" && sheetEl && sheetEl._closable !== false) closeSheet(); });

const toggleRow = (icon, label, sub, on, fn) => {
  const i = h("input", { type: "checkbox", checked: on }); i.onchange = act(async () => { try { await fn(i.checked); } catch (x) { i.checked = !i.checked; throw x; } });
  return h("label", { className: "srow switch" }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), i, h("i", { className: "trk" }));
};
const srowBtn = (icon, label, sub, fn) => h("button", { type: "button", className: "srow", onclick: act(fn) }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)));
const sticker = (head, body, color = COLORS[0]) => {
  const e = h("div", { className: "stk" }, h("div", { className: "stk-top" }, head), h("div", { className: "stk-bot" }, body));
  e.style.setProperty("--c", color); return e;
};
const pills = (cur, pick) => {
  const box = h("div", { className: "pf", role: "group" });
  const draw = c => box.replaceChildren(...Object.entries(NET).map(([k, v]) =>
    h("button", { type: "button", className: k === c ? "on" : "", ariaPressed: String(k === c), onclick: () => { store.set("pf", k); pick(k); draw(k); } }, netIco(k), v.name)));
  draw(cur); return box;
};
const wheel = (items, idx, onchange, cls) => {
  const c = h("div", { className: "wheel " + cls, tabIndex: 0 }, h("div", { className: "wpad" }), ...items.map((t, i) => h("div", { className: "wi" + (i === idx ? " sel" : "") }, t)), h("div", { className: "wpad" }));
  let tm;
  c.onscroll = () => {
    const i = Math.max(0, Math.min(items.length - 1, Math.round(c.scrollTop / 44)));
    c.querySelectorAll(".wi").forEach((e, j) => e.classList.toggle("sel", j === i));
    clearTimeout(tm); tm = setTimeout(() => onchange(i), 50);
  };
  setTimeout(() => { c.scrollTop = idx * 44; }, 0);
  return c;
};
const pillInput = (name, ph, type = "text", prefix) => {
  const i = h("input", { name, placeholder: ph, type, ariaLabel: ph, autocomplete: type === "password" ? "current-password" : "off", autocapitalize: "none", spellcheck: false });
  return [h("label", { className: "pill" }, prefix && h("span", {}, prefix), i), i];
};
const nextBtn = label => h("button", { className: "white", disabled: true }, label);

const SI = icon => h("span", { className: "si" }, ico(icon));
const gt = t => h("h2", { className: "gt" }, t);
const lst = (...rows) => h("div", { className: "sgroup" }, ...rows.flat().filter(Boolean));
const blk = (title, ...kids) => h("section", { className: "blk" }, title && gt(title), ...kids.filter(Boolean));
const sval = t => h("span", { className: "sv" }, String(t));
const info = (icon, label, sub, right) => h("div", { className: "srow info" }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), right);
const lrow = (icon, label, sub, href, right, on) => h("a", { href, className: "srow", onclick: on }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), right, ico(ICONS.right, "chev"));
const prog = n => h("div", { className: "prog", ariaHidden: "true" }, ...[1, 2, 3, 4].map(i => h("i", { className: i <= n ? "on" : "" })));

let apkP; const apkOnce = () => apkP ||= apkInfo();
const iconLink = (icon, href, label, cls = "ib") => h("a", { href, className: cls, ariaLabel: label, title: label }, ico(icon));
const tabHead = (t, sub, right) => h("header", { className: "top" }, h("div", { className: "tt" }, h("h1", { className: "pgt" }, t), sub && h("p", { className: "cap" }, sub)), right);
const head = (t, sub) => h("header", { className: "top" }, cfg?.user ? iconLink(ICONS.left, "/reglages", "Retour") : null, h("div", { className: "tt" }, h("h1", { className: "pgt" }, t), sub && h("p", { className: "cap" }, sub)));

const av = (u, cls = "") => h("span", { className: "av " + cls }, (u.pseudo || "?")[0].toUpperCase());

const TABS = [["accueil", "/accueil", ICONS.home, "Accueil"], ["boite", "/boite", ICONS.inbox, "Boîte"], ["classement", "/classement", ICONS.trophy, "Classement"], ["reglages", "/reglages", ICONS.set, "Réglages"]];
const SUB = ["perso", "dons", "aide", "confidentialite", "credits", "telecharger", "autorisations"];
const navKey = () => { const s = location.pathname.split("/")[1]; return SUB.includes(s) ? "reglages" : s; };
const navEl = h("nav", { id: "dock-nav", className: "dock", ariaLabel: "Navigation principale", hidden: true });
const tabsEl = h("div", { className: "dtabs" });
const fab = h("button", { type: "button", className: "fab", ariaLabel: "Actions rapides", onclick: act(() => togglePlus()) }, ico(ICONS.plus), h("span", { className: "nl" }, "Partager mon lien"));
navEl.append(h("a", { href: "/accueil", className: "nbrand", ariaLabel: "MistDrop" }, mascot("sm"), h("span", {}, "MistDrop")), tabsEl, fab);
TABS.forEach(([k, href, ic, label]) => {
  const a = h("a", { href, className: "ni", ariaLabel: label, title: label, onclick: () => { if (k === "boite") tab = "all"; } }, ico(ic), h("span", { className: "nl" }, label));
  a.dataset.k = k; tabsEl.append(a);
});
document.body.append(navEl);
let plusEl = null;
function closePlus() {
  if (!plusEl) return;
  const el = plusEl; plusEl = null;
  fab.classList.remove("open"); fab.setAttribute("aria-expanded", "false"); el.classList.add("out");
  setTimeout(() => el.remove(), reduced ? 0 : 220);
}
function togglePlus() { if (plusEl) closePlus(); else openPlus(); }
function openPlus() {
  if (!cfg?.user) return;
  const run = fn => act(async () => { closePlus(); await fn(); });
  const item = (icon, label, fn) => h("button", { type: "button", role: "menuitem", className: "pm-i", onclick: run(fn) }, h("span", { className: "pm-ic" }, ico(icon)), h("span", {}, label));
  const grid = h("div", { className: "pm-grid", role: "menu" },
    item(ICONS.share, "Partager", () => openShare(pf())),
    item(ICONS.copy, "Copier mon lien", () => copy(myUrl())),
    item(ICONS.pin, "Épingler dans ma bio", () => openShare(pf(), null, { guide: "bio" })),
    item(ICONS.palette, "Ma story", () => go("/perso")),
    item(ICONS.edit, "Ma question", () => openQuestion()),
    item(ICONS.down, "Enregistrer l’image", async () => download(await storyBlob({ ...ownCard(), url: myUrl().replace(/^https?:\/\//, "") }))));
  [...grid.children].forEach((c, i) => c.style.setProperty("--i", i));
  plusEl = h("div", { className: "pm", onclick: e => { if (e.target === plusEl) closePlus(); } },
    h("div", { className: "pm-card" }, h("b", { className: "pm-t" }, "Actions rapides"), h("p", { className: "pm-u" }, myUrl().replace(/^https?:\/\//, "")), grid));
  document.body.append(plusEl); fab.classList.add("open"); fab.setAttribute("aria-expanded", "true");
}
addEventListener("keydown", e => { if (e.key === "Escape") closePlus(); });
const syncNav = (show = !navEl.hidden) => {
  navEl.hidden = !show; if (!show) closePlus();
  const cur = navKey(), unread = cfg?.user?.unread || 0;
  for (const a of tabsEl.children) {
    a.classList.toggle("on", a.dataset.k === cur);
    if (a.dataset.k === "boite") { a.querySelector(".nb")?.remove(); if (unread) a.append(h("i", { className: "nb" }, unread > 9 ? "9+" : String(unread))); }
  }
};
const refreshNav = () => syncNav();

const SHARE_IMG = ["instagram", "snapchat", "tiktok", "whatsapp", "x", "telegram", "messenger", "facebook"];
const GUIDE = {
  instagram: {
    bio: ["Ouvre ton profil, puis « Modifier le profil »", "Touche « Liens », puis « Ajouter un lien externe »", "Colle ton lien MistDrop et enregistre : il reste affiché sous ta bio"],
    story: ["Crée une story, puis touche le sticker « Lien »", "Colle ton lien (ou ajoute l’image de ta carte)", "Publie : tes amis touchent le lien pour t’écrire"] },
  snapchat: {
    bio: ["Snapchat n’a pas de lien cliquable dans le profil", "Colle plutôt ton lien dans une story, onglet « Story ou post »"],
    story: ["Prends un snap ou ajoute l’image de ta carte", "Touche le trombone, puis colle ton lien", "Envoie-le à ta story : tes amis glissent vers le haut pour écrire"] },
  tiktok: {
    bio: ["Ouvre ton profil, puis « Modifier le profil »", "Colle ton lien dans « Bio » (ou « Site web » si tu y as accès)", "Enregistre : le lien reste visible sur ton profil"],
    story: ["Enregistre l’image de ta carte", "Publie-la en photo ou en story TikTok", "Écris « lien en bio » pour que tes amis le trouvent"] },
  whatsapp: {
    bio: ["Ouvre « Réglages », puis ton profil", "Touche « Infos » et colle ton lien", "Enregistre : tes contacts le voient sur ton profil"],
    story: ["Ouvre l’onglet « Actus » ou « Statuts », puis le crayon", "Colle ton lien ou ajoute l’image de ta carte", "Publie : tes contacts peuvent toucher le lien"] },
  x: {
    bio: ["Ouvre ton profil, puis « Modifier le profil »", "Colle ton lien dans « Site web »", "Enregistre : il reste visible sous ton nom"],
    story: ["Publie un post avec ton lien", "Touche « ⋯ » sur ce post", "Choisis « Épingler sur votre profil » : il reste en haut"] },
  telegram: {
    bio: ["Ouvre « Paramètres », puis « Modifier »", "Colle ton lien dans « À propos »", "Enregistre : il s’affiche sur ton profil"],
    story: ["Touche « + » dans les stories", "Ajoute l’image de ta carte et colle ton lien en légende", "Publie : tes contacts peuvent le toucher"] },
};
const openNet = k => {
  const n = chan(k), url = myUrl();
  if (touch && n.app) location.href = n.app;
  else if (n.web) open(n.web(url), "_blank", "noopener");
  else toast("Ouvre " + n.name + " et colle ton lien");
};
function openShare(net0, card, o = {}) {
  const own = !card || card.head === HEAD; card ||= ownCard();
  let gnet = GUIDE[o.net || net0] ? (o.net || net0) : "instagram", gmode = o.guide === "story" ? "story" : "bio";
  const urlTxt = () => myUrl().replace(/^https?:\/\//, "");
  const build = () => storyBlob({ ...card, url: urlTxt() });
  const caption = () => msgText(true, card.msg || shareMsg());
  const body = sheet("share", "Partager mon lien", []);
  const guideBox = h("div", { className: "guide" });
  const paintGuide = () => {
    const n = chan(gnet);
    guideBox.replaceChildren(
      h("div", { className: "gtabs", role: "tablist", ariaLabel: "Choisis ton réseau" }, ...Object.keys(GUIDE).map(k =>
        h("button", { type: "button", role: "tab", className: "gt-n" + (k === gnet ? " on" : ""), ariaLabel: chan(k).name, ariaSelected: String(k === gnet), onclick: () => { gnet = k; paintGuide(); } }, netIco(k)))),
      h("div", { className: "seg" }, ...[["bio", "Épingler dans ma bio"], ["story", "Story ou post"]].map(([k, l]) =>
        h("button", { type: "button", className: k === gmode ? "on" : "", onclick: () => { gmode = k; paintGuide(); } }, l))),
      h("ol", { className: "steps" }, ...GUIDE[gnet][gmode].map(t => h("li", {}, t))),
      h("div", { className: "row2" }, pbtn("Copier le lien", () => copy(myUrl()), "soft", ICONS.copy), pbtn("Ouvrir " + n.name, () => openNet(gnet), "pri", ICONS.right)));
  };
  const draw = () => {
    const cell = (name, icon, fn) => h("button", { type: "button", className: "action", onclick: act(fn) }, h("span", { className: "action-i" }, icon), h("span", {}, name));
    const grid = h("div", { className: "sgrid", role: "group", ariaLabel: "Réseaux et applications" },
      ...SHARE_IMG.map(k => cell(chan(k).name, netIco(k), () => { if (NET[k]) store.set("pf", k); return sendImage(k, card, { text: caption() }); })),
      cell("Plus", ico(ICONS.more), () => sendImage(pf(), card, { text: caption(), any: true })));
    paintGuide();
    body.replaceChildren(...[
      own ? h("div", { className: "linkbox" }, h("span", { className: "lbl" }, "Ton lien"),
        h("button", { type: "button", className: "lk-url", ariaLabel: "Copier mon lien", onclick: act(() => copy(myUrl())) }, h("span", {}, urlTxt()), ico(ICONS.copy)),
        h("div", { className: "row2" }, pbtn("Copier le lien", () => copy(myUrl()), "pri", ICONS.copy),
          navigator.share ? pbtn("Envoyer", () => navigator.share({ title: "MistDrop", text: msgText(false), url: myUrl() }).catch(e => { if (e.name !== "AbortError") throw e; }), "soft", ICONS.share) : null)) : null,
      h("h3", { className: "sec" }, own ? "Poster ta carte en image" : "Envoyer l’image"), grid,
      own ? h("h3", { className: "sec" }, "Comment partager ton lien ?") : null, own ? guideBox : null,
      lst(srowBtn(ICONS.down, "Enregistrer l’image", null, async () => download(await build())), srowBtn(ICONS.palette, "Personnaliser ma story", "Couleurs, photo et polices", async () => { closeSheet(true); await go("/perso"); }))].filter(Boolean));
  };
  draw();
  if (o.guide && own) setTimeout(() => guideBox.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }), 180);
}

function openQuestion() {
  const u = cfg.user, cur = qText();
  const input = h("input", { maxLength: 80, value: u.prompt || "", placeholder: PROMPTS[0], ariaLabel: "Ta question" });
  const apply = async t => {
    t = t.trim().replace(/[\u0000-\u001f]/g, " "); if (t === PROMPTS[0]) t = "";
    await api("prompt", "POST", { prompt: t });
    u.prompt = t; closeSheet(); toast("Question mise à jour"); await start();
  };
  sheet("q", "Ta question", [input, h("span", { className: "lbl" }, "Ou choisis une idée"),
    h("div", { className: "chips wrap" }, ...PROMPTS.map(q => h("button", { type: "button", className: "chip" + (cur === q ? " on" : ""), onclick: act(() => apply(q)) }, q)))],
    { foot: [pbtn("Enregistrer", () => apply(input.value), "pri", ICONS.check), pbtn("Au hasard", () => apply(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]), "soft", ICONS.dice)] });
}

const views = {
  splash() {
    return screen("splash",
      h("div", { className: "hero3" }, heroArt("hs")),
      h("div", { className: "sp-copy" },
        h("h1", { className: "sp-h" }, "Reçois les messages anonymes de tes amis"),
        h("p", { className: "tag" }, "Partage ton lien en story ou dans ta bio. Ils t’écrivent sans se montrer, toi seul les lis."),
        h("div", { className: "bot" },
          h("button", { className: "white", onclick: () => go("/age") }, "Commencer"),
          link("J’ai déjà un compte", "/connexion", "ghost"),
          !inApp && link("Installer l’application", "/telecharger", "dlbtn"),
          h("p", { className: "legal" }, "En continuant, tu acceptes nos ", link("conditions", "/confidentialite", "u"), " et notre ", link("politique de confidentialité", "/confidentialite", "u"), "."))));
  },

  age() {
    const yr = new Date().getFullYear(), years = Array.from({ length: 90 }, (_, i) => yr - 10 - i), note = h("p", { className: "agetxt" }), next = nextBtn("Continuer");
    const calc = () => { const n = new Date(); return n.getFullYear() - ob.y - (n.getMonth() < ob.m ? 1 : 0); };
    const upd = () => { const a = calc(); note.textContent = a >= 15 ? a + " ans" : "Tu dois avoir 15 ans ou plus."; note.classList.toggle("bad", a < 15); next.disabled = a < 15; };
    next.onclick = () => { ob.ageOk = true; go("/plateforme"); };
    const wheels = h("div", { className: "wheels" }, wheel(MONTHS, ob.m, i => { ob.m = i; upd(); }, "wm"), wheel(years.map(String), years.indexOf(ob.y), i => { ob.y = years[i]; upd(); }, "wy"));
    upd();
    return screen("dark", back(), prog(1), h("h1", { className: "sh" }, "Quelle est ta date de naissance ?"), wheels, h("div", { className: "bot" }, note, next));
  },

  plat() {
    const box = h("div", { className: "opts" });
    const draw = () => box.replaceChildren(...Object.entries(NET).map(([k, v]) =>
      h("button", { type: "button", className: "opt" + (ob.plat === k ? " on" : ""), onclick: () => { ob.plat = k; draw(); } }, netIco(k, "pi"), v.name, h("i", { className: "rdot" }))));
    draw();
    const next = h("button", { className: "white", onclick: () => { store.set("pf", ob.plat); go("/pseudo"); } }, "Continuer");
    return screen("dark", back(), prog(2), h("h1", { className: "sh" }, "Où vas-tu partager ton lien ?"), box, h("div", { className: "bot" }, next));
  },

  pseudo() {
    const [lab, inp] = pillInput("pseudo", "pseudo", "text", "@"), b = nextBtn("Continuer"), ok = () => /^[a-z0-9_]{3,20}$/.test(inp.value);
    inp.value = ob.pseudo; b.disabled = !ok();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/\s/g, ""); b.disabled = !ok(); };
    const f = h("form", { className: "fs", onsubmit: act(() => { if (!ok()) throw new Error("3 à 20 caractères : lettres, chiffres et _."); ob.pseudo = inp.value; return go("/motdepasse"); }) },
      lab, b, h("p", { className: "hint" }, "3 à 20 caractères : lettres, chiffres et _."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), prog(3), h("h1", { className: "sh" }, "Choisis ton pseudo"), f);
  },

  pw() {
    const [lab, inp] = pillInput("password", "mot de passe", "password"), b = nextBtn("Créer mon compte"), hint = h("p", { className: "hint" }, "10 caractères minimum."), cap = captchaBox();
    inp.autocomplete = "new-password";
    inp.oninput = () => { const n = inp.value.length; b.disabled = n < 10; hint.textContent = n < 10 ? "Encore " + (10 - n) + " caractère" + (10 - n > 1 ? "s" : "") : "Parfait"; };
    const f = h("form", { className: "fs", onsubmit: act(async () => {
      if (inp.value.length < 10) throw new Error("10 caractères minimum.");
      const captcha = cap.token();
      let r;
      try { r = await api("register", "POST", { pseudo: ob.pseudo, password: inp.value, age: true, captcha }); }
      catch (e) { cap.reset(); if (/pseudo/i.test(e.message)) { toast(e.message); return go("/pseudo"); } throw e; }
      store.set("tuto:" + ob.pseudo, "todo"); ob.pseudo = ""; app.replaceChildren(recoveryScreen(r.recovery));
    }) }, lab, cap.box, b, hint);
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), prog(4), h("h1", { className: "sh" }, "Crée un mot de passe"), f);
  },

  login() {
    const [l1, i1] = pillInput("pseudo", "pseudo", "text", "@"), [l2, i2] = pillInput("password", "mot de passe", "password"), b = nextBtn("Me connecter"), cap = { box: "", token: () => "", reset() { } };
    const chk = () => { b.disabled = !(i1.value && i2.value); }; i1.oninput = chk; i2.oninput = chk;
    const f = h("form", { className: "fs", onsubmit: act(async () => { const captcha = cap.token(); try { await api("login", "POST", { pseudo: i1.value.trim(), password: i2.value, captcha }); } catch (e) { cap.reset(); throw e; } await go("/accueil"); }) }, l1, l2, cap.box, b, link("Créer un compte", "/age", "ghost"), h("p", { className: "hint" }, link("Mot de passe oublié ?", "/recuperation", "u")));
    setTimeout(() => i1.focus(), 50);
    return screen("dark ctr", back(), h("h1", { className: "sh" }, "Content de te revoir"), f);
  },

  recover() {
    const [l0, i0] = pillInput("pseudo", "pseudo", "text", "@"), [l1, i1] = pillInput("code", "code de récupération", "text"), [l2, i2] = pillInput("password", "nouveau mot de passe", "password");
    const b = nextBtn("Réinitialiser"), cap = { box: "", token: () => "", reset() { } };
    i1.autocomplete = "off"; i1.autocapitalize = "characters"; i1.spellcheck = false; i2.autocomplete = "new-password";
    const chk = () => { b.disabled = !(i0.value.trim().length >= 3 && i1.value.replace(/[^a-z0-9]/gi, "").length >= 16 && i2.value.length >= 10); };
    i0.oninput = () => { i0.value = i0.value.toLowerCase().replace(/\s/g, ""); chk(); }; i1.oninput = chk; i2.oninput = chk;
    const f = h("form", { className: "fs", onsubmit: act(async () => {
      const captcha = cap.token(); let r;
      try { r = await api("recover", "POST", { pseudo: i0.value.trim(), code: i1.value, password: i2.value, captcha }); } catch (e) { cap.reset(); throw e; }
      app.replaceChildren(recoveryScreen(r.recovery));
    }) }, l0, l1, l2, cap.box, b, h("p", { className: "hint" }, "Le code t’a été montré à la création du compte. Tu as perdu le code et le mot de passe ? Le compte ne peut pas être récupéré."));
    setTimeout(() => i0.focus(), 50);
    return screen("dark ctr", back(), h("h1", { className: "sh" }, "Mot de passe oublié"), f);
  },

  async accueil() {
    const u = cfg.user, list = await api("inbox");
    const total = Math.max(+u.total || 0, list.length), streak = touchStreak();
    const bins = Array(7).fill(0); for (const m of list) { const d = dayIdx(m.at); if (d >= 0 && d < 7) bins[6 - d]++; }
    const peak = Math.max(...bins, 1), today = bins[6];
    const num = h("span", { className: "tally-n" }, "0"); countUp(num, total);
    const spark = h("div", { className: "spark", ariaHidden: "true" }, ...bins.map((v, i) => { const e = h("i", { className: i === 6 ? "now" : "" }); e.style.setProperty("--h", Math.max(10, Math.round(v / peak * 100)) + "%"); return e; }));
    const rankSub = h("small", {}, meC ? meText(meC.d) : "\u00a0"); loadMe().then(m => { rankSub.textContent = meText(m); });
    const canAlert = pushOK() && !!cfg.vapid && Notification.permission === "default";
    const tile = (tag, icon, title, sub, props) => h(tag, { className: "tile", ...props }, h("span", { className: "si" }, ico(icon)), h("b", {}, title), sub);
    const left = [
      h("section", { className: "hcard" },
        h("div", { className: "hc-top" }, h("span", {}, "Messages reçus"), h("button", { type: "button", className: "hc-ref", ariaLabel: "Actualiser", onclick: act(start) }, ico(ICONS.refresh))),
        h("a", { href: "/boite", className: "hc-num", onclick: () => { tab = "all"; } }, num, u.unread ? h("em", { className: "pop" }, u.unread + " non lu" + (u.unread > 1 ? "s" : "")) : null),
        h("p", { className: "hc-sub" }, today ? "+" + fmtN(today) + " aujourd’hui" : "Rien de nouveau aujourd’hui"), spark),
      h("section", { className: "card linkcard" },
        h("div", { className: "lc-head" }, h("b", {}, "Ton lien"), h("span", { className: "chip-s" }, u.open ? "Boîte ouverte" : "Boîte fermée")),
        h("button", { type: "button", className: "lc-url", ariaLabel: "Copier mon lien", onclick: act(() => copy(myUrl())) }, h("span", {}, myUrl().replace(/^https?:\/\//, "")), ico(ICONS.copy)),
        h("div", { className: "row2" }, pbtn("Copier", () => copy(myUrl()), "soft", ICONS.copy), pbtn("Partager", () => openShare(pf()), "pri", ICONS.share)),
        h("div", { className: "lc-nets" }, h("span", {}, "Épingler"), ...["instagram", "snapchat", "tiktok", "whatsapp", "x"].map(k =>
          h("button", { type: "button", className: "netb", ariaLabel: "Épingler sur " + chan(k).name, title: chan(k).name, onclick: act(() => openShare(pf(), null, { guide: "bio", net: k })) }, netIco(k))))),
      h("div", { className: "duo" },
        tile("a", ICONS.trophy, "Classement", rankSub, { href: "/classement" }),
        tile("button", ICONS.flame, "Série", h("small", {}, streak + (streak > 1 ? " jours" : " jour")), { type: "button", onclick: act(showStreak) }))];
    const right = [
      PAGES.recent(list),
      h("button", { type: "button", className: "card rowcard ask-q", onclick: act(openQuestion) }, SI(ICONS.edit), h("span", { className: "sl" }, "Ta question", h("small", {}, qText())), ico(ICONS.right, "chev")),
      h("section", { className: "card promo" }, h("div", {}, h("b", {}, "Plus de messages, plus de points"), h("p", {}, "Épingle ton lien dans ta bio pour que tes amis puissent t’écrire à tout moment."),
        pbtn("Voir comment", () => openShare(pf(), null, { guide: "bio" }), "soft")), ico(ICONS.pin)),
      canAlert ? pbtn("Être prévenu quand quelqu’un m’écrit", async () => {
        store.set("alerts", "1"); await pushOn();
        pushFor = cfg.user.pseudo; toast("Alertes activées"); await start();
      }, "soft", ICONS.bell) : null];
    return [u.open ? null : h("a", { href: "/reglages", className: "warn" }, "Ta boîte est fermée. Touche ici pour la rouvrir."),
      h("div", { className: "home" }, h("div", { className: "hc" }, ...left), h("div", { className: "hc" }, ...right.filter(Boolean)))];
  },

  async inbox() {
    const list = await api("inbox"), unreadList = list.filter(m => !m.seen && !m.arch), unread = unreadList.length;
    let q = "";
    const box = h("div", { className: "stack" }), tabs = h("div", { className: "tabs", role: "tablist" });
    const search = h("input", { type: "search", placeholder: "Rechercher dans tes messages", ariaLabel: "Rechercher", autocomplete: "off" });
    search.oninput = () => { q = search.value.trim().toLowerCase(); draw(); };
    const dayLabel = t => { const d = dayIdx(t); return d === 0 ? "Aujourd’hui" : d === 1 ? "Hier" : new Date(t * 1000).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
    const row = m => h("a", { href: "/boite/" + m.id, className: "srow irow" + (m.seen ? " read" : "") }, SI(ICONS.mail),
      h("span", { className: "sl" }, h("b", {}, m.seen ? m.text : "Nouveau message"), h("small", {}, ago(m.at) + (m.fav ? " · favori" : ""))),
      m.seen ? ico(ICONS.right, "chev") : h("i", { className: "udot" }));
    const TABS_ = [["all", "Tous"], ["unread", "Non lus" + (unread ? " " + unread : "")], ["fav", "Favoris"], ["arch", "Archivés"]];
    const EMPTY = { all: "Aucun message pour l’instant", unread: "Tout est lu", fav: "Aucun favori", arch: "Aucun message archivé" };
    const draw = () => {
      tabs.replaceChildren(...TABS_.map(([k, l]) => h("button", { type: "button", role: "tab", ariaSelected: String(tab === k), className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); } }, l)));
      const base = tab === "arch" ? list.filter(m => m.arch) : tab === "fav" ? list.filter(m => m.fav && !m.arch) : tab === "unread" ? unreadList : list.filter(m => !m.arch);
      const items = q ? base.filter(m => m.seen && m.text.toLowerCase().includes(q)) : base, groups = [];
      items.forEach(m => { const l = dayLabel(m.at), g = groups.at(-1); if (g && g[0] === l) g[1].push(m); else groups.push([l, [m]]); });
      box.replaceChildren(...(groups.length
        ? groups.flatMap(([l, ms]) => [h("h3", { className: "grp" }, l), lst(...ms.map(row))])
        : [h("div", { className: "empty" }, mascot(), h("b", {}, q ? "Aucun résultat" : EMPTY[tab]), h("span", {}, q ? "Essaie un autre mot." : "Partage ton lien pour recevoir des messages anonymes."),
          !q && tab === "all" ? pbtn("Partager mon lien", () => openShare(pf()), "pri", ICONS.share) : null)]));
    };
    draw();
    const readAll = act(async () => {
      const todo = unreadList.slice(0, 60);
      for (let i = 0; i < todo.length; i += 10) await Promise.all(todo.slice(i, i + 10).map(m => rawApi("msg/" + m.id + "/seen", "POST")));
      cache.clear(); cfg = await api("config"); noteUnread(cfg); toast("Tout est marqué comme lu"); await start();
    });
    return [tabHead("Boîte", unread ? plural(unread, "message non lu", "messages non lus") : "Tout est lu",
      unread ? h("button", { type: "button", className: "ib", ariaLabel: "Tout marquer comme lu", title: "Tout marquer comme lu", onclick: readAll }, ico(ICONS.check)) : null),
      h("label", { className: "search" }, ico(ICONS.search), search), tabs, box];
  },

  async detail(id) {
    const m = (await api("inbox")).find(x => x.id == id);
    if (!m) return [h("header", { className: "top" }, backLink()), card("Message introuvable.")];
    if (!m.seen) { await api("msg/" + id + "/seen", "POST"); cfg = await api("config"); }
    let color = COLORS[0];
    const stk = sticker("Message anonyme", m.text, color);
    const swatches = COLORS.map((c, i) => {
      const b = h("button", { type: "button", className: "sw" + (i ? "" : " on"), ariaLabel: "Couleur " + (i + 1), onclick: () => { color = c; stk.style.setProperty("--c", c); swatches.forEach(s => s.classList.toggle("on", s === b)); } });
      b.style.background = c; return b;
    });
    const cardData = () => ({ head: "Message anonyme", body: m.text, color, msg: "Je réponds à vos messages anonymes" });
    const action = (icon, label, fn, on) => { const b = h("button", { type: "button", className: "act" + (on ? " on" : ""), onclick: act(() => fn(b)) }, h("span", { className: "act-i" }, ico(icon)), h("span", {}, label)); return b; };
    const fav = action(ICONS.star, "Favori", async b => { await api(`msg/${id}/fav`, "POST"); m.fav = 1 - m.fav; b.classList.toggle("on", !!m.fav); }, m.fav);
    const arch = action(ICONS.archive, m.arch ? "Désarchiver" : "Archiver", async b => { await api(`msg/${id}/arch`, "POST"); m.arch = 1 - m.arch; b.lastChild.textContent = m.arch ? "Désarchiver" : "Archiver"; });
    const copyT = action(ICONS.copy, "Copier", async () => { await navigator.clipboard.writeText(m.text); toast("Texte copié"); });
    const save_ = action(ICONS.down, "Image", async () => download(await storyBlob({ ...cardData(), url: myUrl().replace(/^https?:\/\//, "") })));
    return [h("header", { className: "top" }, backLink(), h("p", { className: "cap" }, "Message reçu · " + ago(m.at)), h("span", { className: "ib sp" })),
      h("div", { className: "stack" }, stk, h("div", { className: "sws" }, ...swatches),
        pbtn("Répondre en story", () => openShare(pf(), cardData()), "pri", ICONS.share),
        h("div", { className: "acts" }, fav, arch, copyT, save_),
        h("div", { className: "row2" },
          pbtn("Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); }, "soft danger", ICONS.trash),
          pbtn("Signaler", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et expéditeur bloqué"); await go("/boite"); }, "soft danger", ICONS.shield)))];
  },

  async classement() {
    const list = h("div", { className: "rk" }), tabs = h("div", { className: "chips" });
    let cur = "";
    const paint = d => list.replaceChildren(...(d.rows.length ? d.rows.map(r => h("a", { href: "/@" + r.pseudo, className: "rkrow p" + r.pos + (r.me ? " me" : "") },
      h("b", { className: "rkpos" }, String(r.pos)), av(r),
      h("span", { className: "rkwho" }, "@" + r.pseudo, h("small", {}, plural(r.msgs, "message", "messages") + ", " + plural(r.days, "jour actif", "jours actifs"))),
      h("strong", {}, fmtN(r.score) + " pts"))) : [h("div", { className: "empty" }, h("b", {}, "Personne n’est encore classé"), h("span", {}, "Sois le premier sur cette période."))]));
    const show = async key => {
      cur = key;
      for (const b of tabs.children) b.classList.toggle("on", b.dataset.k === key);
      const c = rankC.get(key);
      if (c) paint(c.d); else list.replaceChildren(h("div", { className: "empty" }, h("span", {}, "Chargement…")));
      if (c && Date.now() - c.t < 20000) return;
      let d;
      try { d = await rawApi("ranking/" + key); }
      catch (x) {
        if (cur === key && !c) list.replaceChildren(h("div", { className: "empty" }, h("b", {}, x.status === 0 ? "Classement indisponible hors connexion" : "Chargement impossible"), h("span", {}, x.message), pbtn("Réessayer", () => show(key), "soft")));
        return;
      }
      rankC.set(key, { t: Date.now(), d });
      if (cur === key) paint(d);
    };
    for (const [k, label] of [["week", "Semaine"], ["month", "Mois"], ["all", "Général"]]) {
      const b = h("button", { type: "button", className: "chip", onclick: act(() => show(k)) }, label); b.dataset.k = k; tabs.append(b);
    }
    show("week").catch(x => toast(x.message));
    return [tabHead("Classement", "Plus on t’écrit, plus tu montes"), tabs, list,
      lst(toggleRow(ICONS.trophy, "Apparaître dans le classement", "Les membres voient ton pseudo et tes points", !!cfg.user.ranked, async v => {
        await api("ranked", "POST", { ranked: v }); cfg = await api("config"); toast(v ? "Tu es dans le classement" : "Tu es retiré du classement"); await start();
      })),
      h("p", { className: "hint" }, "10 points par expéditeur différent chaque jour, plus 15 points par jour actif.")];
  },

  settings() {
    const u = cfg.user, sv = t => h("span", { className: "sv" }, t);
    const row = (icon, label, right, fn, cls = "") => h("button", { type: "button", className: "srow " + cls, onclick: act(fn) }, SI(icon), h("span", { className: "sl" }, label), right, ico(ICONS.right, "chev"));
    const open = (icon, label, right, panel, cls) => { panel.hidden = true; panel.classList.add("spanel"); return [row(icon, label, right, () => { panel.hidden = !panel.hidden; }, cls), panel]; };
    const field = (name, ph, type = "password") => h("input", { name, placeholder: ph, type, ariaLabel: ph, autocomplete: "off", required: type === "password" });
    const mini = (fields, label, submit, cls = "pri") => h("form", { onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)))) }, ...fields, h("button", { className: "pillbtn " + cls }, label));

    const themeBox = themePicker();

    const words = field("words", "Mots à bloquer, séparés par des virgules", "text"); words.value = u.words;
    const nWords = u.words.split(",").filter(x => x.trim()).length;
    const wordsPanel = mini([words], "Enregistrer", async d => { await save({ words: d.words }); toast("Enregistré"); });
    const pwPanel = mini([field("old", "Ancien mot de passe"), field("password", "Nouveau mot de passe (10 caractères min.)")], "Changer le mot de passe", async d => { await api("password", "POST", d); await go("/connexion"); }, "soft");
    const recOut = h("div"), recPanel = h("div", {}, mini([h("p", { className: "muted" }, "Génère un nouveau code : l’ancien ne marchera plus."), field("password", "Mot de passe")], "Générer un code", async d => { const r = await api("recovery", "POST", d); recOut.replaceChildren(codeView(r.recovery)); }, "soft"), recOut);
    const delPanel = mini([h("p", { className: "muted" }, "Tous tes messages seront supprimés définitivement."), field("password", "Mot de passe")], "Supprimer mon compte", async d => { await api("account", "DELETE", d); await go("/"); }, "soft danger");

    return [tabHead("Réglages", "@" + u.pseudo),
      blk("Apparence", themeBox),
      blk("Ma boîte", lst(
        toggleRow(ICONS.mail, "Recevoir des messages", "Désactive pour fermer ta boîte", u.open, async v => { await save({ open: v }); toast(v ? "Boîte ouverte" : "Boîte fermée"); }),
        row(ICONS.send, "Ma question", sv(qText()), () => openQuestion()),
        open(ICONS.shield, "Mots bloqués", sv(nWords ? plural(nWords, "mot", "mots") : "Aucun"), wordsPanel),
        toggleRow(ICONS.bell, "Alertes", "Notification dès qu’on t’écrit, même app fermée", alertsOn(), async v => {
          if (native) { store.set("alerts", v ? "1" : "0"); return; }
          if (native) { native.setAlerts?.(v); store.set("alerts", v ? "1" : "0"); toast(v ? "Alertes activées" : "Alertes désactivées"); }
          else if (v) { await pushOn(); store.set("alerts", "1"); pushFor = cfg.user.pseudo; toast("Alertes activées"); }
          else { store.set("alerts", "0"); await pushOff(); toast("Alertes désactivées"); }
        }))),
      blk("Ma story", lst(lrow(ICONS.palette, "Personnaliser ma story", "Couleurs, photo et polices", "/perso"))),
      blk("Compte", lst(
        open(ICONS.lock, "Mot de passe", null, pwPanel),
        open(ICONS.shield, "Code de récupération", null, recPanel),
        row(ICONS.down, "Exporter mes données", null, async () => download(new Blob([JSON.stringify(await api("export"), null, 2)]), "mes-donnees.json")),
        row(ICONS.left, "Me déconnecter", null, async () => { await pushOff(); await api("logout", "POST"); await go("/"); }),
        open(ICONS.trash, "Supprimer mon compte", null, delPanel, "danger"))),
      blk("Application", lst(
        lrow(ICONS.shield, "Autorisations", "Notifications, appareil photo, photos…", "/autorisations"),
        row(ICONS.refresh, upd ? "Mettre à jour" : "Mises à jour", sv(upd ? plural(upd.n, "nouveauté", "nouveautés") : "À jour"), async () => {
          if (upd) return openUpdate();
          await checkUpdate();
          toast(upd ? plural(upd.n, "nouveauté", "nouveautés") + " : touche pour mettre à jour" : "Tu as la dernière version");
        }),
        info(ICONS.tag, "Version", null, sv(store.get("ver") || "—")))),
      blk("Plus", lst(
        lrow(ICONS.heart, "Soutenir MistDrop", null, "/dons"),
        !inApp && lrow(ICONS.down, "Installer l’application", null, "/telecharger"),
        lrow(ICONS.help, "Aide", null, "/aide"),
        lrow(ICONS.star, "Revoir le tutoriel", null, "/tutoriel"),
        lrow(ICONS.shield, "Confidentialité et règles", null, "/confidentialite"),
        lrow(ICONS.user, "Crédits Créateur", null, "/credits"))),
      h("p", { className: "hint" }, "MistDrop · Réseau 100 % français")];
  },

  async profile(pseudo) {
    let p;
    try { p = await api("user/" + encodeURIComponent(pseudo)); }
    catch (e) { return unavailableProfile(pseudo, e.status ?? 500); }
    if (!p?.pseudo) return unavailableProfile(pseudo, 404);
    const t0 = Date.now(), hp = h("input", { name: "website", tabIndex: -1, autocomplete: "off", className: "hp", ariaHidden: "true" });
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message…", ariaLabel: "Message" }), count = h("small", { className: "cnt" }, "0/300");
    const dk = "dr:" + p.pseudo; text.value = store.get(dk) || "";
    text.oninput = () => { count.textContent = text.value.length + "/300"; store.set(dk, text.value); }; text.oninput();
    const starters = ["Je trouve que tu es…", "J’ai une question : ", "Un secret : ", "Je te défie de…"];
    const ideas = h("div", { className: "chips" }, ...starters.map(s => h("button", { type: "button", className: "chip", onclick: () => { text.value = s; text.oninput(); text.focus(); } }, s.trim())));
    const box = h("div", { className: "send" });
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, ico(ICONS.check)), h("b", {}, "Message envoyé"), h("p", { className: "muted" }, "@" + p.pseudo + " ne saura pas que c’est toi."), btn("Envoyer un autre message", () => go(location.pathname), "pillbtn soft")));
    const f = h("form", { className: "sf", onsubmit: act(async e => { await api("drop/" + p.pseudo, "POST", { ...Object.fromEntries(new FormData(e.target)), t: Date.now() - t0 }); PAGES.logSent(p.pseudo, text.value); store.set(dk, ""); sent(); }) },
      sticker(HEAD, p.prompt || QUESTION), ideas, text, hp, count, h("button", { className: "pillbtn pri" }, ico(ICONS.send), "Envoyer"), h("p", { className: "note" }, ico(ICONS.lock), "Anonyme, sans inscription"));
    box.append(h("div", { className: "phead" }, av(p), h("div", {}, h("b", {}, "@" + p.pseudo), h("span", {}, "Reçoit tes messages anonymes"))), p.open ? f : h("p", { className: "pad muted" }, "Cette boîte est fermée."));
    return [box, blk("Toi aussi", lst(lrow(ICONS.right, "Voir son profil", null, "/@" + p.pseudo + "/profil"), lrow(ICONS.link, "Créer mon lien", "Gratuit, en 30 secondes", "/age"), lrow(ICONS.shield, "Règles et confidentialité", null, "/confidentialite")))];
  },

  tuto() {
    const u = cfg.user, mandatory = tutoTodo();
    let i = 0, copied = !mandatory;
    const stage = h("div", { className: "tstage" }), dots = h("div", { className: "tdots", ariaHidden: "true" }), hint = h("p", { className: "hint" });
    const next = h("button", { type: "button", className: "white" }), prev = h("button", { type: "button", className: "ghost" }, "Retour");
    const copyIt = async () => { copied = true; sync(); await copy(myUrl()); };
    const SL = [
      () => [heroArt("tu"), h("h1", {}, "Bienvenue, @" + u.pseudo), h("p", {}, "Voici comment MistDrop fonctionne, en quatre étapes rapides. Commence par choisir ton apparence."), themePicker()],
      () => [h("span", { className: "tart" }, ico(ICONS.link)), h("h1", {}, "Voici ton lien"),
        h("p", {}, "Chaque personne qui l’ouvre peut t’écrire sans donner son nom. Seul toi lis les messages."),
        h("div", { className: "linkbox" }, h("button", { type: "button", className: "lk-url", ariaLabel: "Copier mon lien", onclick: act(copyIt) }, h("span", {}, myUrl().replace(/^https?:\/\//, "")), ico(ICONS.copy)), pbtn("Copier mon lien", copyIt, "pri", ICONS.copy))],
      () => [h("span", { className: "tart" }, ico(ICONS.pin)), h("h1", {}, "Copie, colle, épingle"), h("p", {}, "Mets ton lien là où tes amis te suivent."),
        h("div", { className: "netrow" }, ...["instagram", "snapchat", "tiktok", "whatsapp", "x", "telegram"].map(k => h("span", { className: "netb", title: chan(k).name }, netIco(k)))),
        h("ol", { className: "steps" }, h("li", {}, "Copie ton lien avec le bouton « + » ou depuis l’accueil"), h("li", {}, "Colle-le dans ta bio, ou en sticker dans ta story"), h("li", {}, "Sur X, épingle le post pour qu’il reste en haut de ton profil")),
        pbtn("Voir le guide pas à pas", () => openShare(pf(), null, { guide: "bio" }), "soft", ICONS.help)],
      () => [h("span", { className: "tart" }, ico(ICONS.inbox)), h("h1", {}, "Lis, réponds, garde le contrôle"),
        h("p", {}, "Les messages arrivent dans ta Boîte. Réponds en story, bloque des mots ou signale un message quand tu veux."),
        pushOK() && cfg.vapid && Notification.permission === "default" ? pbtn("Être prévenu des nouveaux messages", async () => { store.set("alerts", "1"); await pushOn(); pushFor = u.pseudo; toast("Alertes activées"); }, "soft", ICONS.bell) : null],
    ];
    function sync() {
      dots.replaceChildren(...SL.map((_, j) => h("i", { className: j === i ? "on" : "" })));
      prev.hidden = i === 0;
      next.textContent = i === SL.length - 1 ? "Commencer" : "Continuer";
      next.disabled = i === 1 && !copied;
      hint.textContent = next.disabled ? "Copie ton lien pour continuer." : "";
    }
    const paint = () => { stage.replaceChildren(...SL[i]().filter(Boolean)); stage.style.animation = "none"; void stage.offsetWidth; stage.style.animation = ""; sync(); };
    next.onclick = act(async () => {
      if (i < SL.length - 1) { i++; paint(); return; }
      store.set("tuto:" + u.pseudo, "done"); toast("C’est parti !"); await go("/accueil");
    });
    prev.onclick = () => { if (i) { i--; paint(); } };
    paint();
    return screen("tuto", h("div", { className: "thead" }, mandatory ? null : back(), dots), stage, h("div", { className: "bot" }, hint, next, prev));
  },

  perso() { return [head("Ma story", "Crée ta story avec les couleurs que tu veux"), studio()]; },

  async getapp() {
    const apk = await apkOnce();
    const mb = apk?.size ? (apk.size / 1048576).toFixed(1).replace(".", ",") + " Mo" : "";
    const ua = navigator.userAgent;
    const mine = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /Android/i.test(ua) ? "android" : "pc";
    const step = (n, t, sub) => h("div", { className: "srow info" }, h("i", { className: "stepn" }, String(n)), h("span", { className: "sl" }, t, sub && h("small", {}, sub)));
    const install = label => pbtn(label, async () => {
      if (!installEvt) throw new Error("Ouvre le menu du navigateur, puis « Installer MistDrop ».");
      installEvt.prompt(); installEvt = null;
    }, "pri dlbig", ICONS.down);
    const PANES = {
      android: () => [
        apk ? h("a", { href: "/mistdrop.apk", className: "pillbtn pri dlbig", download: "MistDrop.apk" }, ico(ICONS.down), "Télécharger l’APK", mb && h("small", {}, mb))
          : h("p", { className: "muted" }, "L’APK n’est pas encore publié sur ce site."),
        blk("En 3 étapes", lst(step(1, "Télécharge le fichier"), step(2, "Ouvre-le", "Autorise « Installer des applis inconnues » si Android le demande"), step(3, "Connecte-toi et accepte les notifications"))),
        apk?.sha && blk("Vérifier le fichier", h("div", { className: "card sha" }, h("span", { className: "lbl" }, "Somme SHA-256"), h("code", {}, apk.sha)))],
      ios: () => [
        h("p", { className: "dlwarn" }, "Sur iPhone, rien à télécharger. Le fichier APK ne fonctionne que sur Android."),
        blk("Installer sur iPhone ou iPad", lst(step(1, "Ouvre ce site dans Safari", "Pas depuis Snapchat ou Instagram"), step(2, "Touche le bouton Partager", "Le carré avec une flèche vers le haut"), step(3, "Choisis « Sur l’écran d’accueil »"), step(4, "Ouvre MistDrop depuis la nouvelle icône", "Connecte-toi et active les notifications"))),
        pbtn("Copier l’adresse du site", async () => { await copy(location.origin); toast("Adresse copiée, colle-la dans Safari"); }, "soft", ICONS.copy)],
      pc: () => [
        install("Installer sur cet ordinateur"),
        blk("Avec Chrome ou Edge", lst(step(1, "Clique sur le bouton d’installation"), step(2, "Ouvre MistDrop et active les notifications")))],
    };
    const NAMES = { android: ["Android", "Application APK"], ios: ["iPhone / iPad", "Sans téléchargement"], pc: ["Ordinateur", "Windows, Mac"] };
    const menu = h("div", { className: "dlmenu", role: "group", ariaLabel: "Choisis ton appareil" }), pane = h("div", { className: "dlpane" });
    const show = k => {
      menu.replaceChildren(...Object.entries(NAMES).map(([id, [name, sub]]) => h("button", { type: "button", className: "dlopt" + (id === k ? " on" : ""), ariaPressed: String(id === k), onclick: () => show(id) },
        h("b", {}, name), h("small", {}, sub), id === mine ? h("em", {}, "Ton appareil") : null)));
      pane.replaceChildren(...PANES[k]().filter(Boolean));
    };
    show(mine);
    return [
      h("section", { className: "dlhero" }, mascot("big"), h("h1", { className: "pgt" }, "Installer MistDrop"), h("p", { className: "muted" }, "Choisis ton appareil.")),
      menu, pane,
      blk("", lst(lrow(ICONS.shield, "Confidentialité et règles", "Aucune pub, aucun traceur", "/confidentialite")))];
  },

  donate() {
    const PP = "https://www.paypal.me/Nuxiroff", ext = a => Object.assign(a, { target: "_blank", rel: "noopener" });
    return [head("Soutenir MistDrop", "100 % gratuit, sans pub, sans abonnement"),
      h("div", { className: "card centered" }, h("div", { className: "heartbig" }, ico(ICONS.heart)), h("h3", {}, "Un petit don, un grand coup de main"),
        h("p", {}, "Pas de pub, pas d’abonnement, aucun bot. Si tu aimes l’app, un don nous aide à payer l’hébergement et à continuer."),
        h("div", { className: "chips wrap" }, ...[2, 5, 10].map(n => ext(link(n + " €", PP + "/" + n, "chip")))),
        ext(link("Faire un don sur PayPal", PP, "pillbtn pri"))),
      blk("Ce que ça finance", lst(
        info(ICONS.home, "Hébergement", "Pour que MistDrop reste rapide"),
        info(ICONS.inbox, "Base de données", "Tes messages, stockés en sécurité"),
        info(ICONS.shield, "Protection anti-spam", "CAPTCHA et modération"))),
      h("p", { className: "hint" }, "Les dons sont facultatifs : tout reste gratuit pour tout le monde. Merci")];
  },

  credits() {
    return [h("div", { className: "stack" },
      head("Crédits Créateur", "La personne derrière MistDrop"),
      h("div", { className: "card centered" }, mascot("big"), h("h3", {}, "Yony"), h("p", {}, "Créateur de MistDrop. J’ai tout fait tout seul\u00a0!")),
      blk("Fait par Yony", lst(
        info(ICONS.star, "Idée et design", "Yony"),
        info(ICONS.phone, "Site et application", "Yony"),
        info(ICONS.shield, "Serveur, base de données et sécurité", "Yony"))))];
  },

  help() {
    const q = (a, b) => h("details", { className: "faq" }, h("summary", {}, a), h("p", {}, b));
    const tel = (n, sub) => h("a", { href: "tel:" + n, className: "srow" }, SI(ICONS.phone), h("span", { className: "sl" }, n, h("small", {}, sub)), ico(ICONS.right, "chev"));
    return [head("Aide", "Les réponses à tes questions"),
      blk("Questions fréquentes", lst(
        q("Comment recevoir des messages ?", "Copie ton lien depuis l’accueil ou le bouton « + », puis colle-le dans ta bio ou ta story. Tu peux aussi envoyer l’image de ta carte directement."),
        q("Comment épingler mon lien ?", "Touche « + », puis « Épingler dans ma bio » : un guide pas à pas t’explique quoi faire sur Instagram, TikTok, WhatsApp, X, Snapchat et Telegram."),
        q("Mes amis voient-ils qui je suis ?", "Oui pour ton pseudo, c’est ton lien. En revanche, l’expéditeur reste anonyme envers toi."),
        q("Comment changer ma question ?", "Accueil, carte « Ta question » : écris la tienne ou choisis une idée."),
        q("Comment revoir le tutoriel ?", "Réglages, section « Plus » : « Revoir le tutoriel »."),
        q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta boîte puis « Signaler et bloquer l’expéditeur »."),
        q("Pourquoi un ami ne peut pas m’écrire ?", "Ta boîte est peut-être fermée, le message contient un mot bloqué, ou il a envoyé trop de messages d’un coup (5 par tranche de 5 minutes)."),
        q("Combien de temps sont gardés mes messages ?", "1 an maximum. Tu peux aussi les supprimer ou exporter tes données dans les réglages."),
        q("Comment changer le thème ?", "Touche le soleil ou la lune en haut de l’écran, ou va dans Réglages, section « Apparence » : Clair, Sombre ou Auto."),
        q("Comment supprimer mon compte ?", "Réglages, section « Compte » : « Supprimer mon compte »."))),
      blk("En cas de danger", lst(tel("17", "Police secours"), tel("112", "Urgence européenne"), tel("3018", "Harcèlement en ligne"))),
      blk(null, lst(lrow(ICONS.shield, "Confidentialité et règles", null, "/confidentialite")))];
  },

  privacy() {
    return [head("Règles et confidentialité"),
      blk("Règles", lst(
        info(ICONS.shield, "Interdit", "Harcèlement, menaces, haine, contenu sexuel"),
        info(ICONS.lock, "Modération", "Mots bloqués, signalement et blocage de l’expéditeur"),
        info(ICONS.phone, "En cas de danger", "Appelle le 17 ou le 112. Harcèlement en ligne : 3018"))),
      blk("Données conservées", lst(
        info(ICONS.tag, "Compte", "Pseudo, mot de passe haché et réglages"),
        info(ICONS.mail, "Messages", "1 an maximum"),
        info(ICONS.shield, "Expéditeurs", "Une empreinte (hachée) de l’adresse IP, pour le blocage"))),
      blk("Anonymat", card(h("p", {}, "L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités."))),
      blk("Hébergement", lst(info(ICONS.home, "Vercel", "Hébergement du site"), info(ICONS.inbox, "Neon", "Base de données"), info(ICONS.check, "Cloudflare", "CAPTCHA"))),
      blk("Tes droits", lst(lrow(ICONS.down, "Exporter mes données", "Dans les réglages", "/reglages"), lrow(ICONS.trash, "Supprimer mon compte", "Dans les réglages", "/reglages")))];
  },
};

async function apkInfo() {
  try {
    const [head, sha] = await Promise.all([fetch("/mistdrop.apk", { method: "HEAD" }), fetch("/mistdrop.apk.sha256")]);
    if (!head.ok || (head.headers.get("content-type") || "").includes("text/html")) return null;
    const txt = (await sha.text()).trim();
    return { size: +head.headers.get("content-length") || 0, sha: /^[a-f0-9]{64}$/.test(txt) ? txt : "" };
  } catch { return null; }
}

function gate() {
  const box = h("div", { className: "cf" }), msg = h("p", { className: "hint", role: "alert" });
  app.className = ""; document.body.classList.remove("app"); navEl.hidden = true;
  app.replaceChildren(screen("dark", h("div", { className: "mid" }, mascot("big"), h("h1", { className: "sh" }, "Une seconde, es-tu humain ?"), box, msg)));
  let tries = 0, id;
  const wait = () => {
    if (!window.turnstile) return ++tries > 100 ? (msg.textContent = "Le CAPTCHA n’a pas pu se charger (bloqueur de pub ?). Recharge la page.") : setTimeout(wait, 100);
    id = turnstile.render(box, {
      sitekey: cfg.siteKey, theme: "dark", size: "flexible",
      callback: async token => {
        try {
          msg.textContent = "Vérification…";
          await api("gate", "POST", { token }); cfg = await api("config");
          if (!cfg.human) throw new Error("Cookies bloqués : autorise-les pour ce site puis recharge.");
          await start();
        } catch (x) { msg.textContent = x.message; turnstile.reset(id); }
      },
      "error-callback": code => { msg.textContent = "Erreur du CAPTCHA (code " + code + ") sur " + location.hostname + ". Recharge la page."; },
      "timeout-callback": () => turnstile.reset(id),
    });
  };
  wait();
}

function captchaBox() {
  const box = h("div", { className: "cf" }); let id, tries = 0;
  const wait = () => {
    if (id !== undefined) return;
    if (!window.turnstile || !box.isConnected) return ++tries > 150 ? (box.textContent = "Le CAPTCHA n’a pas pu se charger (bloqueur de pub ?). Recharge la page.") : setTimeout(wait, 100);
    id = turnstile.render(box, { sitekey: cfg.siteKey, theme: "dark", size: "flexible", "timeout-callback": () => turnstile.reset(id), "expired-callback": () => turnstile.reset(id) });
  };
  setTimeout(wait, 50);
  return {
    box,
    token() { const t = id !== undefined ? turnstile.getResponse(id) : ""; if (!t) throw new Error("Valide le CAPTCHA avant de continuer."); return t; },
    reset() { if (id !== undefined) turnstile.reset(id); },
  };
}

const codeView = code => h("div", { className: "rbox" },
  h("div", { className: "rcode" }, code),
  h("p", { className: "hint" }, "Note-le ou fais une capture d’écran. Il sert à retrouver ton compte si tu oublies ton mot de passe, et ne sera plus affiché."),
  btn("Copier le code", async () => { await navigator.clipboard.writeText(code); toast("Code copié"); }, "pillbtn soft"));
function recoveryScreen(code) {
  const ck = h("input", { type: "checkbox", id: "rk" }), next = h("button", { className: "white", disabled: true }, "Continuer");
  ck.onchange = () => { next.disabled = !ck.checked; };
  next.onclick = act(() => go("/accueil"));
  return screen("dark", h("div", { className: "mid" }, ico(ICONS.shield, "rbig"), h("h1", { className: "sh" }, "Ton code de récupération"), codeView(code)),
    h("div", { className: "bot" }, h("label", { className: "rck", htmlFor: "rk" }, ck, "J’ai noté mon code"), next));
}

function unavailableProfile(pseudo, status) {
  const gone = status === 404;
  return screen("unavail",
    h("div", { className: "mid" },
      mascot("big"),
      h("h1", { className: "sh" }, "Profil indisponible"),
      h("p", { className: "muted" }, gone ? "@" + pseudo + " n’existe pas ou a été supprimé." : "@" + pseudo + " ne peut pas s’afficher pour le moment."),
      h("p", { className: "why" }, gone
        ? "Soit le compte a été supprimé par son propriétaire, soit le lien est mal écrit."
        : status === 0 ? "Ta connexion semble coupée. Vérifie ton réseau puis réessaie."
        : "Un problème technique (base de données) empêche de charger ce profil. Ce n’est pas ta faute : réessaie dans quelques minutes.")),
    h("div", { className: "bot" },
      h("button", { className: "white", onclick: () => go("/age") }, "Créer mon lien"),
      !gone && h("button", { className: "ghost", onclick: () => start() }, "Réessayer"),
      cfg?.user ? link("Retour à l’accueil", "/accueil", "ghost") : link("J’ai déjà un compte", "/connexion", "ghost")));
}

const FLAME = '<svg viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".55" stop-color="#5ea6ff"/><stop offset="1" stop-color="#1650d6"/></linearGradient></defs><path fill="url(#fg)" d="M58 4c6 26 46 46 46 84 0 28-20 48-45 48S14 117 14 90c0-18 9-32 20-42 1 13 7 20 14 22C40 44 46 22 58 4z"/><path fill="#ffffff" opacity=".85" d="M60 68c4 16 22 24 22 44 0 13-10 21-22 21s-22-8-22-21c0-12 8-18 12-27 2 7 5 10 9 11-3-10-2-19 1-28z"/></svg>';
const ERR_ICON = '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>';
const NET_ICON = '<path d="M2.5 9a15 15 0 0 1 5-3M21.5 9a15 15 0 0 0-9.5-3.7M5.500 12.700a10 10 0 0 1 3.500-2.200M18.500 12.700a10 10 0 0 0-3-2M8.800 16.200a5 5 0 0 1 6.400 0M12 20h.01M3 3l18 18"/>';
function errorView(e, retry = start) {
  const net = e?.status === 0 || e?.offline, st = e?.status;
  const [t, m] = net ? ["Pas de connexion", "Cette page a besoin d’Internet. Vérifie ton réseau puis réessaie. Les pages déjà ouvertes restent disponibles."]
    : st === 404 ? ["Introuvable", "Cette page ou ce profil n’existe pas, ou a été supprimé."]
    : st === 401 ? ["Session expirée", "Reconnecte-toi pour continuer."]
    : st === 429 ? ["Trop de tentatives", "Attends quelques instants avant de réessayer."]
    : st >= 500 ? ["Problème de serveur", "Ce n’est pas ta faute. Réessaie dans un instant."]
    : ["Chargement impossible", e?.message || "Une erreur est survenue. Réessaie."];
  return h("div", { className: "errview", role: "alert" }, h("span", { className: "eico" + (net ? " net" : "") }, ico(net ? NET_ICON : ERR_ICON)),
    h("h2", {}, t), h("p", {}, m),
    h("div", { className: "erow" }, pbtn("Réessayer", retry, "pri", ICONS.refresh), st === 401 ? link("Me connecter", "/connexion", "pillbtn") : cfg?.user ? link("Retour à l’accueil", "/accueil", "pillbtn") : link("Accueil", "/", "pillbtn")));
}

function showStreak() {
  const n = touchStreak(), done = (n - 1) % 7 + 1, first = n - done;
  store.set("seenStreak", new Date().toDateString());
  const close = () => { box.remove(); document.body.classList.remove("lock"); };
  const box = h("div", { className: "streak", role: "dialog", ariaModal: "true", ariaLabel: "Série de jours" },
    h("div", { className: "stk-in" },
      h("div", { className: "stk-fire", innerHTML: FLAME }, h("i"), h("i"), h("i"), h("i"), h("i")),
      h("div", { className: "stk-num" }, String(n)),
      h("h2", {}, n > 1 ? "Jours d’affilée" : "Jour d’affilée"),
      h("p", {}, "Reviens chaque jour pour garder ta flamme allumée."),
      h("div", { className: "stk-days" }, ...Array.from({ length: 7 }, (_, i) => h("span", { className: i < done ? "on" : "" }, h("i", {}, i < done ? ico(ICONS.check) : null), h("small", {}, "J" + (first + i + 1))))),
      btn("Continuer", close, "stk-go")));
  document.body.append(box); document.body.classList.add("lock");
}

const swap = fn => {
  fn();
  if (!reduced) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
};
let navTok = 0;
const go = async path => { history.pushState(null, "", path); await start(); };
const AUTHED = ["accueil", "boite", "classement", "reglages", "perso", "moi", "autorisations"], LEGACY = ["jouer", "messages", "amis", "groupes", "groupe", "profil"];

let shownPath = "";
async function start() {
  try {
    if (!cfg) cfg = await api("config");
    noteUnread(cfg); if (cfg.user) { liveInit(); setTimeout(askAlerts, 900); api("inbox").catch(() => { }); if (pushFor !== cfg.user.pseudo) { pushFor = cfg.user.pseudo; pushSync(); } }
    const first = !launched; launched = true;
    store.set("ob", cfg.user ? "" : JSON.stringify({ m: ob.m, y: ob.y, ageOk: ob.ageOk, plat: ob.plat, pseudo: ob.pseudo }));
    if (location.pathname === "/" && cfg.user) {
      let st = null; try { st = JSON.parse(store.get("st") || "null"); } catch {  }
      if (first && st && RESUME.test(st.p) && Date.now() - st.at < 7 * 864e5) { tab = st.t || tab; restoreY = st.y || 0; history.replaceState(null, "", st.p); }
      else history.replaceState(null, "", "/accueil");
    }
    const p = location.pathname, seg = p.split("/").filter(Boolean), s0 = seg[0] || "";
    if (LEGACY.includes(s0)) { history.replaceState(null, "", cfg.user ? (s0 === "profil" ? "/reglages" : "/accueil") : "/"); return start(); }
    const authed = AUTHED.includes(s0), steps = ["age", "plateforme", "pseudo", "motdepasse", "connexion", "inscription", "recuperation"].includes(s0);
    const subShell = !!cfg.user && ["credits", "dons", "aide", "confidentialite", "telecharger"].includes(s0);
    if (authed && !cfg.user) return go("/connexion");
    if (s0 === "tutoriel" && !cfg.user) return go("/connexion");
    if (cfg.user && s0 !== "tutoriel" && tutoTodo() && (authed || s0 === "")) return go("/tutoriel");
    if (cfg.user && steps) return go("/accueil");
    if (s0 === "inscription") return go("/age");
    if (inApp && s0 === "telecharger") return go("/accueil");
    if ((s0 === "plateforme" || s0 === "pseudo") && !ob.ageOk) return go("/age");
    if (s0 === "motdepasse" && !/^[a-z0-9_]{3,20}$/.test(ob.pseudo)) return go("/pseudo");

    const V = p.startsWith("/@") && seg[1] === "profil" ? () => PAGES.membre(seg[0].slice(1)) : p.startsWith("/@") ? () => views.profile(decodeURIComponent(p.slice(2)))
      : { "": views.splash, age: views.age, plateforme: views.plat, pseudo: views.pseudo, motdepasse: views.pw, connexion: views.login, recuperation: views.recover, moi: PAGES.moi, autorisations: PAGES.perms, accueil: views.accueil, boite: () => seg[1] ? views.detail(seg[1]) : views.inbox(), classement: views.classement, reglages: views.settings, perso: views.perso, telecharger: views.getapp, dons: views.donate, aide: views.help, confidentialite: views.privacy, credits: views.credits, tutoriel: views.tuto }[s0] || views.splash;
    const tok = ++navTok, slow = setTimeout(() => app.classList.add("loading"), 140);
    let view; try { view = await V(); } finally { clearTimeout(slow); app.classList.remove("loading"); }
    if (tok !== navTok) return;
    const list = (Array.isArray(view) ? view : [view]).filter(Boolean);
    const same = shownPath === p, y = scrollY; shownPath = p;
    (same ? fn => fn() : swap)(() => {
      closePlus(); const shell = authed || subShell;
      syncNav(shell && !(s0 === "boite" && seg[1]));
      document.body.classList.toggle("app", shell); document.body.classList.toggle("step", steps || s0 === "tutoriel");
      $("#nav").replaceChildren(themeBtn(), ...(cfg.user || steps ? [] : [link("Connexion", "/connexion", "btn")])); document.body.classList.toggle("splash", s0 === "");
      PAGES.top(shell, p.startsWith("/@") ? "membre" : s0);
      app.className = shell ? "appmain" : p.startsWith("/@") ? "narrow" : "page"; app.dataset.v = p.startsWith("/@") ? "profile" : s0 || "splash";
      app.replaceChildren(...list); scrollTo({ top: restoreY ?? (same ? y : 0), behavior: "instant" }); restoreY = null; saveState();
      if (s0 === "accueil" && !$(".streak") && store.get("seenStreak") !== new Date().toDateString()) showStreak();
    });
  } catch (e) {
    if (!cfg?.user) cfg = null;
    swap(() => { navEl.hidden = true; app.className = "page"; document.body.classList.remove("app", "step", "splash"); app.replaceChildren(errorView(e, start)); });
  }
}

onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = () => {
  if (sheetGuard) { sheetGuard = false; return; }
  if (sheetEl) { if (sheetEl._closable === false) history.pushState({ sheet: 1 }, "", location.href); else closeSheet(true); return; }
  start();
};
addEventListener("offline", () => setOffline(true));
addEventListener("online", () => { setOffline(false); toast("De nouveau en ligne", ICONS.check); if (stale) { stale = false; cfg = null; start(); } });
if (offline) document.body.classList.add("offline");
navigator.serviceWorker?.register("/sw.js");
start();
