/* sv.js — Swedish layer for pages that were built in Persian only.
   Usage in a page:  <script src="sv-dict.js"></script> <script src="../sv.js"></script>
   sv-dict.js sets  window.SV_PAGE = { title:"…", dict:{ "فارسی":"Svenska", … }, rules:[[/regex/g,"…"]], keepDir:false }
   The choice is shared with the main site through localStorage "lang" ("sv" / "fa"). */
(function () {
  "use strict";
  var SV = false;
  try { SV = localStorage.getItem("lang") === "sv"; } catch (e) {}
  var P = window.SV_PAGE || {};
  var COMMON = {
    "→ بازگشت به تارنمای انجمن": "← Tillbaka till föreningens webbplats",
    "بازگشت به سایت انجمن": "Tillbaka till föreningens webbplats",
    "بازگشت به تارنمای انجمن": "Tillbaka till föreningens webbplats",
    "انجمن ایرانیان سوندبی‌بری · ۲۰۲۶": "Iranska Föreningen i Sundbyberg · 2026",
    "انجمن ایرانیان سوندبی‌بری": "Iranska Föreningen i Sundbyberg",
    "برای بازی، جاوااسکریپت مرورگر را روشن کنید.": "Slå på JavaScript i webbläsaren för att spela."
  };
  var D = {}, k;
  for (k in COMMON) D[k] = COMMON[k];
  for (k in (P.dict || {})) D[k] = P.dict[k];

  /* ---- language button ---- */
  function addButton() {
    if (document.getElementById("sv-toggle")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "sv-toggle"; b.setAttribute("data-noi18n", "");
    b.textContent = SV ? "فارسی" : "Svenska";
    b.lang = SV ? "fa" : "sv";
    b.setAttribute("aria-label", SV ? "نمایش به فارسی" : "Visa på svenska");
    b.onclick = function () {
      try { localStorage.setItem("lang", SV ? "fa" : "sv"); } catch (e) {}
      location.reload();
    };
    var st = document.createElement("style");
    st.textContent = "#sv-toggle{position:fixed;z-index:9999;bottom:max(10px,env(safe-area-inset-bottom));left:10px;box-shadow:0 4px 14px rgba(0,0,0,.3);font:700 13px/1.2 Vazirmatn,Tahoma,sans-serif;padding:6px 14px;min-height:32px;border-radius:999px;border:2px solid #e2b04a;background:rgba(10,20,40,.78);color:#fff;cursor:pointer;backdrop-filter:blur(6px)}" +
      "#sv-toggle.inl{position:static;display:inline-block;vertical-align:middle;margin:4px 10px;box-shadow:none;width:auto}" +
      "#sv-toggle:hover{background:rgba(10,20,40,.92)}#sv-toggle:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}" +
      "";
    document.head.appendChild(st);
    var back = document.querySelector('a[href="../index.html"]');
    if (back && back.parentNode) { b.className = "inl"; back.insertAdjacentElement("afterend", b); }
    else document.body.appendChild(b);
  }

  if (!SV) {
    if (document.body) addButton(); else document.addEventListener("DOMContentLoaded", addButton);
    return;
  }

  /* ---- Swedish mode ---- */
  var root = document.documentElement;
  root.lang = "sv";
  if (!P.keepDir) root.dir = "ltr";
  if (P.title) document.title = P.title;

  var FA_LETTER = "[\\u0600-\\u06FF\\u200c]";
  var HAS_FA = /[؀-ۿ]/;
  var keys = Object.keys(D).sort(function (a, b) { return b.length - a.length; });
  var exact = {};
  keys.forEach(function (k) { exact[norm(k)] = D[k]; });
  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  /* phrases replaced inside longer strings — only where not glued to other Persian letters */
  var phrase = keys.filter(function (k) { return HAS_FA.test(k); }).map(function (k) {
    return [new RegExp("(^|[^\\u0600-\\u06FF\\u200c])" + escRe(norm(k)) + "(?=$|[^\\u0600-\\u06FF\\u200c])", "g"), D[k]];
  });
  var rules = P.rules || [];
  var DIG = "۰۱۲۳۴۵۶۷۸۹", DIG2 = "٠١٢٣٤٥٦٧٨٩";
  function latinDigits(s) {
    return s.replace(/[۰-۹]/g, function (d) { return DIG.indexOf(d); })
            .replace(/[٠-٩]/g, function (d) { return DIG2.indexOf(d); })
            .replace(/،/g, ",").replace(/؛/g, ";").replace(/؟/g, "?").replace(/٪/g, "%");
  }
  function tr(s) {
    if (!s || !HAS_FA.test(s) && !/[۰-۹٠-٩]/.test(s)) return s;
    var n = norm(s);
    if (exact.hasOwnProperty(n)) {
      var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], val = exact[n];
      if (/^[.,;:!?)]/.test(val)) lead = "";
      return lead + val + tail;
    }
    var out = s, i;
    for (i = 0; i < rules.length; i++) out = out.replace(rules[i][0], rules[i][1]);
    if (HAS_FA.test(out)) {
      var m = norm(out);
      if (exact.hasOwnProperty(m)) out = exact[m];
      else for (i = 0; i < phrase.length; i++) out = out.replace(phrase[i][0], function (all, pre) { return pre + phrase[i][1]; });
    }
    return latinDigits(out);
  }
  window.SV_TR = tr;

  var ATTRS = ["aria-label", "title", "placeholder", "alt"];
  function skip(el) { return el && el.closest && el.closest("[data-noi18n],script,style,textarea,[contenteditable=true]"); }
  function doText(t) {
    if (skip(t.parentElement)) return;
    var v = t.nodeValue, r = tr(v);
    if (r !== v) t.nodeValue = r;
  }
  function doEl(el) {
    if (skip(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute && el.getAttribute(ATTRS[i]);
      if (a) { var r = tr(a); if (r !== a) el.setAttribute(ATTRS[i], r); }
    }
    if (el.tagName === "INPUT" && (el.type === "button" || el.type === "submit") && el.value) {
      var rv = tr(el.value); if (rv !== el.value) el.value = rv;
    }
  }
  function walk(node) {
    if (node.nodeType === 3) { doText(node); return; }
    if (node.nodeType !== 1) return;
    doEl(node);
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  function start() {
    addButton();
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doEl(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(["value"]) });
    document.title = P.title || tr(document.title);
  }
  /* native dialogs */
  var _c = window.confirm, _a = window.alert, _p = window.prompt;
  window.confirm = function (m) { return _c.call(window, tr(String(m))); };
  window.alert = function (m) { return _a.call(window, tr(String(m))); };
  window.prompt = function (m, d) { return _p.call(window, tr(String(m)), d); };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
