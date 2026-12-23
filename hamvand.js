/* hamvand.js — زیرنویس ریز برای واژه‌های «هموندی» (عضویت) و «هموند» (عضو) در همهٔ صفحه‌ها.
   کاربرد:  <script src="../hamvand.js"></script>  پس از sv.js (اگر صفحه آن را دارد).
   «هموندی که…» و «هموندی را که…» یعنی «یک هموند»، پس زیرش «عضو» می‌آید، نه «عضویت». */
(function () {
  "use strict";
  if (window.__hamvand) return; window.__hamvand = 1;
  /* صفحه‌هایی که sv.js آن‌ها را به سوئدی برمی‌گرداند، زیرنویس نمی‌خواهند */
  if (window.SV_TR) return;
  var W = "هموند",
      /* ۱: چسبیده پیش از واژه (غیرهموند)، ۲: خود واژه، ۳: چسبیده پس از آن (هموندان، هموندتان) */
      RE = /([\u0622-\u063A\u0641-\u064A\u0671-\u06D3\u200c]*)(هموند(?:ی(?![\u0622-\u063A\u0641-\u064A\u0671-\u06D3])(?!\s+(?:که|را\s+که|را\s+از\s+هر\s+جا)(?![\u0622-\u063A\u0641-\u064A\u0671-\u06D3]))[\u064B-\u0652]*)?)([\u0622-\u063A\u0641-\u064A\u0671-\u06D3\u064B-\u0652\u200c]*)/g,
      SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, RUBY: 1, RT: 1, NOSCRIPT: 1, SELECT: 1, INPUT: 1 };
  var st = document.createElement("style");
  st.textContent = ".hm-w{white-space:nowrap}ruby.hm-gloss{ruby-position:under;ruby-align:center}" +
    "ruby.hm-gloss rt{font-size:clamp(8px,.42em,11px);line-height:1.1;font-weight:400;opacity:.9;letter-spacing:0;text-transform:none;text-align:center;-webkit-user-select:none;user-select:none}";
  document.head.appendChild(st);
  function bad(n) {
    for (var p = n.parentNode; p && p.nodeType === 1; p = p.parentNode)
      if (SKIP[p.nodeName.toUpperCase()] || p.namespaceURI === "http://www.w3.org/2000/svg" || p.isContentEditable) return true;
    return false;
  }
  function fix(t) {
    var s = t.nodeValue, par = t.parentNode;
    if (!s || s.indexOf(W) < 0 || !par || bad(t)) return;
    var f = document.createDocumentFragment(), at = 0;
    s.replace(RE, function (m, pre, w, post, i) {
      if (i > at) f.appendChild(document.createTextNode(s.slice(at, i)));
      var box = document.createElement("span"), r = document.createElement("ruby"), rt = document.createElement("rt");
      r.className = "hm-gloss"; /* نیم‌فاصله نمی‌گذارد «ی» و «ت» پایانی به نوشتهٔ کناری بچسبند */
      r.appendChild(document.createTextNode(w === W ? w : w + "\u200c"));
      rt.textContent = "\u200c" + (w === W ? "عضو" : "عضویت") + "\u200c";
      r.appendChild(rt);
      box.className = "hm-w";
      if (pre) box.appendChild(document.createTextNode(pre));
      box.appendChild(r);
      if (post) box.appendChild(document.createTextNode(post));
      f.appendChild(box); at = i + m.length;
      return m;
    });
    if (at < s.length) f.appendChild(document.createTextNode(s.slice(at)));
    /* در جعبه‌های flex و grid، نوشته باید یک‌تکه بماند */
    if (par.nodeType === 1 && /flex|grid/.test(getComputedStyle(par).display)) {
      var sp = document.createElement("span"); sp.appendChild(f); f = sp;
    }
    par.replaceChild(f, t);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { fix(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), a = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(W) >= 0) a.push(n);
    a.forEach(fix);
  }
  function start() {
    scan(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") fix(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) scan(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
