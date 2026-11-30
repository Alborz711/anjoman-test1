/* حکم — انجمن ایرانیان سوندبی‌بری
   بازی با رایانه روی یک دستگاه، یا آنلاین تا چهار هموند (PeerJS فقط برای آشنا کردن دستگاه‌ها).
   جای‌ها: ۰ پایین، ۱ راست، ۲ بالا، ۳ چپ — نوبت پادساعتگرد (به راست). یارها: ۰ و ۲، ۱ و ۳. */
(function () {
"use strict";
var $app = document.getElementById("app"), $toast = document.getElementById("toast");
var SV = false; try { SV = localStorage.getItem("lang") === "sv"; } catch (e) {}
function T(a, b) { return SV ? b : a; }
var FA = "۰۱۲۳۴۵۶۷۸۹";
function fa(n) { return SV ? String(n) : String(n).replace(/\d/g, function (d) { return FA[d]; }); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function toast(t, ms) { $toast.textContent = t; $toast.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function () { $toast.classList.remove("on"); }, ms || 2600); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

/* ---------------- cards ---------------- */
var SUITS = ["h", "d", "c", "s"];
var SUIT_FA = SV ? { h: "hjärter", d: "ruter", c: "klöver", s: "spader" } : { h: "دل", d: "خشت", c: "گشنیز", s: "پیک" };
var RANK_TXT = { 11: "J", 12: "Q", 13: "K", 14: "A" };
var SVG = {
  h: '<path d="M50 90C20 66 4 49 4 30 4 15 16 5 30 5c10 0 17 6 20 13C53 11 60 5 70 5c14 0 26 10 26 25 0 19-16 36-46 60z"/>',
  d: '<path d="M50 3l38 47-38 47-38-47z"/>',
  s: '<path d="M50 3C40 22 7 40 7 61c0 14 11 22 23 22 8 0 14-4 17-10-1 10-5 18-13 24h32c-8-6-12-14-13-24 3 6 9 10 17 10 12 0 23-8 23-22C93 40 60 22 50 3z"/>',
  c: '<circle cx="50" cy="27" r="19"/><circle cx="27" cy="57" r="19"/><circle cx="73" cy="57" r="19"/><path d="M46 52h8c0 22 4 34 14 45H32c10-11 14-23 14-45z"/>'
};
function suitSvg(s) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + SVG[s] + "</svg>"; }
function rk(c) { return +c.slice(0, -1); }
function st(c) { return c.slice(-1); }
function rankTxt(r) { return RANK_TXT[r] || String(r); }
function cardName(c) { var r = rk(c), n = (SV ? { 11: "knekt", 12: "dam", 13: "kung", 14: "ess" } : { 11: "سرباز", 12: "بی‌بی", 13: "شاه", 14: "آس" })[r] || fa(r); return SV ? SUIT_FA[st(c)] + " " + n : n + " " + SUIT_FA[st(c)]; }
var PIPS = {
  2: [[50, 26], [50, 74, 1]],
  3: [[50, 26], [50, 50], [50, 74, 1]],
  4: [[33, 26], [67, 26], [33, 74, 1], [67, 74, 1]],
  5: [[33, 26], [67, 26], [50, 50], [33, 74, 1], [67, 74, 1]],
  6: [[33, 26], [67, 26], [33, 50], [67, 50], [33, 74, 1], [67, 74, 1]],
  7: [[33, 26], [67, 26], [50, 38], [33, 50], [67, 50], [33, 74, 1], [67, 74, 1]],
  8: [[33, 26], [67, 26], [50, 38], [33, 50], [67, 50], [50, 62, 1], [33, 74, 1], [67, 74, 1]],
  9: [[33, 24], [67, 24], [33, 41], [67, 41], [50, 50], [33, 59, 1], [67, 59, 1], [33, 76, 1], [67, 76, 1]],
  10: [[33, 24], [67, 24], [50, 33], [33, 41], [67, 41], [33, 59, 1], [67, 59, 1], [50, 67, 1], [33, 76, 1], [67, 76, 1]]
};
function cardHTML(c, cls, attrs) {
  if (!c) return '<div class="card back ' + (cls || "") + '"></div>';
  var r = rk(c), s = st(c), col = (s === "h" || s === "d") ? "r" : "k", ix = rankTxt(r) + suitSvg(s), h = "";
  h += '<span class="ix">' + ix + '</span><span class="ix b">' + ix + "</span>";
  if (r >= 11 && r <= 13) return '<div class="card ' + col + " " + (cls || "") + '" style="background-image:url(cards/' + RANK_TXT[r] + s + '.webp)" ' + (attrs || "") + ' aria-label="' + cardName(c) + '">' + h + "</div>";
  if (r === 14) h += '<span class="pip big" style="left:50%;top:50%">' + suitSvg(s) + "</span>";
  else PIPS[r].forEach(function (p) { h += '<span class="pip' + (p[2] ? " f" : "") + '" style="left:' + p[0] + "%;top:" + p[1] + '%">' + suitSvg(s) + "</span>"; });
  return '<div class="card num ' + col + " " + (cls || "") + '" ' + (attrs || "") + ' aria-label="' + cardName(c) + '">' + h + "</div>";
}
function newDeck() { var d = []; SUITS.forEach(function (s) { for (var r = 2; r <= 14; r++) d.push(r + s); }); for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
function sortHand(h, trump) {
  var order = trump ? [trump].concat(SUITS.filter(function (s) { return s !== trump; })) : SUITS;
  return h.slice().sort(function (a, b) { var d = order.indexOf(st(a)) - order.indexOf(st(b)); return d || rk(b) - rk(a); });
}

/* ---------------- engine (runs on the host / offline device) ---------------- */
var G = null;              // game state (host only)
var MODE = null;           // "solo" | "host" | "guest"
var MYSEAT = 0;
var AI_NAMES = SV ? ["Kourosh", "Shirin", "Arash"] : ["کوروش", "شیرین", "آرش"];
function team(p) { return p % 2; }
function legal(hand, trick) {
  if (!trick.length) return hand.slice();
  var led = st(trick[0].c), same = hand.filter(function (c) { return st(c) === led; });
  return same.length ? same : hand.slice();
}
function trickWinner(trick, trump) {
  var led = st(trick[0].c), best = trick[0];
  trick.forEach(function (t) {
    var a = t.c, b = best.c;
    if (st(a) === st(b)) { if (rk(a) > rk(b)) best = t; }
    else if (st(a) === trump) best = t;
  });
  return best.p;
}
function newGame(names, types) {
  G = { names: names, types: types, score: [0, 0], hakem: -1, trump: null, hands: [[], [], [], []], trick: [], turn: -1,
        tricks: [0, 0], phase: "init", played: [], deck: [], last: null, msg: "", handNo: 0, gameWin: -1 };
  // تعیین حاکم: ورق یکی‌یکی پخش می‌شود تا آس به کسی برسد
  var d = newDeck(), p = Math.floor(Math.random() * 4);
  for (var i = 0; i < 52; i++) { if (rk(d[i]) === 14) break; p = (p + 1) % 4; }
  G.hakem = p;
  G.msg = T("آس به " + G.names[p] + " رسید؛ حاکم است.", G.names[p] + " fick ett ess och blir hakem.");
  startHand();
}
function startHand() {
  G.handNo++; G.deck = newDeck(); G.hands = [[], [], [], []]; G.trick = []; G.tricks = [0, 0]; G.trump = null; G.played = []; G.last = null;
  for (var k = 0; k < 4; k++) { var p = (G.hakem + k) % 4; G.hands[p] = G.deck.splice(0, 5); }
  G.phase = "choose"; G.turn = G.hakem;
  push(); schedule();
}
function chooseTrump(p, s) {
  if (!G || G.phase !== "choose" || p !== G.hakem || SUITS.indexOf(s) < 0) return;
  G.trump = s;
  for (var round = 0; round < 2; round++) for (var k = 0; k < 4; k++) { var q = (G.hakem + k) % 4; G.hands[q] = G.hands[q].concat(G.deck.splice(0, 4)); }
  G.phase = "play"; G.turn = G.hakem; G.msg = T(G.names[p] + " حکم را «" + SUIT_FA[s] + "» کرد.", G.names[p] + " valde " + SUIT_FA[s] + " som trumf.");
  push(); schedule();
}
function playCard(p, c) {
  if (!G || G.phase !== "play" || p !== G.turn) return false;
  var h = G.hands[p], i = h.indexOf(c);
  if (i < 0 || legal(h, G.trick).indexOf(c) < 0) return false;
  h.splice(i, 1); G.trick.push({ p: p, c: c }); G.played.push(c); G.msg = "";
  if (G.trick.length < 4) { G.turn = (p + 1) % 4; push(); schedule(); return true; }
  var w = trickWinner(G.trick, G.trump); G.tricks[team(w)]++; G.phase = "trick"; G.turn = -1; G.last = w;
  push();
  setTimeout(function () {
    if (!G) return;
    G.trick = [];
    if (G.tricks[team(w)] >= 7) return endHand(team(w));
    G.phase = "play"; G.turn = w; push(); schedule();
  }, 1300);
  return true;
}
function endHand(win) {
  var lose = 1 - win, hk = team(G.hakem), pts = 1, kot = "";
  if (G.tricks[lose] === 0) { pts = lose === hk ? 3 : 2; kot = lose === hk ? T("کُتِ حاکم!", "Kot mot hakem!") : T("کُت!", "Kot!"); }
  G.score[win] += pts;
  var names = win === 0 ? G.names[0] + T(" و ", " och ") + G.names[2] : G.names[1] + T(" و ", " och ") + G.names[3];
  G.msg = (kot ? kot + " " : "") + names + T(" این دست را بردند (" + fa(pts) + " امتیاز).", " vann given (" + pts + (pts === 1 ? " poäng)." : " poäng)."));
  if (win !== hk) G.hakem = (G.hakem + 1) % 4;
  G.phase = G.score[win] >= 7 ? "over" : "hand";
  if (G.phase === "over") G.gameWin = win;
  push();
  if (G.phase === "hand") setTimeout(function () { if (G && G.phase === "hand") startHand(); }, 3800);
}

/* ---------------- computer player ---------------- */
function aiTrump(hand) {
  var best = null, bs = -1;
  SUITS.forEach(function (s) {
    var cs = hand.filter(function (c) { return st(c) === s; }), sc = cs.length * 10;
    cs.forEach(function (c) { sc += Math.max(0, rk(c) - 9); });
    if (sc > bs) { bs = sc; best = s; }
  });
  return best;
}
function isBoss(c, hand) {
  var s = st(c);
  for (var r = rk(c) + 1; r <= 14; r++) { var x = r + s; if (G.played.indexOf(x) < 0 && hand.indexOf(x) < 0) return false; }
  return true;
}
function lowest(cs) { return cs.slice().sort(function (a, b) { return rk(a) - rk(b); })[0]; }
function aiPlay(p) {
  var hand = G.hands[p], L = legal(hand, G.trick), T = G.trump, tr = G.trick;
  var nonT = L.filter(function (c) { return st(c) !== T; });
  if (!tr.length) {
    var boss = nonT.filter(function (c) { return isBoss(c, hand); });
    if (boss.length) return boss.sort(function (a, b) { return rk(b) - rk(a); })[0];
    var trumps = L.filter(function (c) { return st(c) === T; });
    if (trumps.length >= 4 && isBoss(trumps.sort(function (a, b) { return rk(b) - rk(a); })[0], hand)) return trumps[0];
    if (nonT.length) {
      // از بلندترین خال غیرحکم، کوچک‌ترین ورق
      var by = {}; nonT.forEach(function (c) { (by[st(c)] = by[st(c)] || []).push(c); });
      var ks = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length; });
      return lowest(by[ks[0]]);
    }
    return lowest(L);
  }
  var led = st(tr[0].c), w = trickWinner(tr, T), wc = tr.filter(function (t) { return t.p === w; })[0].c;
  var partnerWin = team(w) === team(p), last = tr.length === 3;
  var partnerSafe = partnerWin && (last || isBoss(wc, hand) || (st(wc) === T && led !== T));
  function beats(c) { if (st(c) === st(wc)) return rk(c) > rk(wc); return st(c) === T; }
  if (st(L[0]) === led) {                       // می‌تواند خال را بیاید
    if (partnerSafe) return lowest(L);
    var win = L.filter(beats);
    if (!win.length) return lowest(L);
    if (last) return lowest(win);
    var bw = win.filter(function (c) { return isBoss(c, hand); });
    if (bw.length) return lowest(bw);
    return partnerWin ? lowest(L) : lowest(L);
  }
  // خال را ندارد
  if (partnerSafe || (partnerWin && tr.length === 2 && isBoss(wc, hand))) return nonT.length ? lowest(nonT) : lowest(L);
  var tw = L.filter(function (c) { return st(c) === T && beats(c); });
  if (tw.length) return lowest(tw);
  return nonT.length ? lowest(nonT) : lowest(L);
}
var aiTimer = null;
function schedule() {
  clearTimeout(aiTimer);
  if (!G) return;
  var p = G.turn; if (p < 0 || G.types[p] !== "ai") return;
  aiTimer = setTimeout(function () {
    if (!G || G.turn !== p || G.types[p] !== "ai") return;
    if (G.phase === "choose") chooseTrump(p, aiTrump(G.hands[p]));
    else if (G.phase === "play") playCard(p, aiPlay(p));
  }, G.phase === "choose" ? 1100 : 750);
}

/* ---------------- views ---------------- */
function viewFor(seat) {
  return { me: seat, names: G.names, types: G.types, score: G.score, hakem: G.hakem, trump: G.trump, phase: G.phase,
    turn: G.turn, tricks: G.tricks, trick: G.trick, last: G.last, msg: G.msg, gameWin: G.gameWin,
    hand: sortHand(G.hands[seat], G.trump), counts: G.hands.map(function (h) { return h.length; }), mode: MODE };
}
var conns = {};   // seat -> DataConnection (host)
function push() {
  if (MODE === "host") Object.keys(conns).forEach(function (s) { try { conns[s].send({ t: "v", v: viewFor(+s) }); } catch (e) {} });
  render(viewFor(MYSEAT));
}

/* ---------------- rendering ---------------- */
var V = null, lastTrickKey = "";
function rel(p, me) { return (p - me + 4) % 4; }
var POS = ["s-bottom", "s-right", "s-top", "s-left"];
function render(v) {
  V = v; var me = v.me;
  var myTeam = team(me), us = v.tricks[myTeam], them = v.tricks[1 - myTeam];
  var h = '<div class="hud"><span class="pill">' + T("امتیاز: <b>ما ", "Poäng: <b>Vi ") + fa(v.score[myTeam]) + "</b> · " + T("آن‌ها ", "De ") + fa(v.score[1 - myTeam]) + " <small>" + T("(تا ۷)", "(till 7)") + "</small></span>";
  h += '<span class="pill trumpb">' + T("حکم: ", "Trumf: ") + (v.trump ? '<span class="' + (v.trump === "h" || v.trump === "d" ? "r" : "k") + '" style="color:' + (v.trump === "h" || v.trump === "d" ? "#ff6b6b" : "#fff") + '">' + suitSvg(v.trump) + "</span> <b>" + SUIT_FA[v.trump] + "</b>" : "<b>—</b>") + "</span>";
  h += '<span class="pill">' + T("دست: <b>ما ", "Stick: <b>Vi ") + fa(us) + "</b> · " + T("آن‌ها ", "De ") + fa(them) + "</span></div>";
  h += '<div class="table">';
  for (var p = 0; p < 4; p++) {
    var r = rel(p, me), cls = "seat " + POS[r] + (v.turn === p ? " turn" : "");
    var who = p === me ? T("شما", "Du") : esc(v.names[p]) + (team(p) === myTeam ? T(" (یار)", " (partner)") : "");
    h += '<div class="' + cls + '">' + (v.hakem === p ? '<span class="crown" title="' + T("حاکم", "Hakem") + '">👑</span>' : "") + '<span class="nm">' + who + "</span>";
    if (p !== me) { h += '<div class="mini">'; for (var k = 0; k < Math.min(v.counts[p], 7); k++) h += cardHTML(null); h += '</div><span class="cnt">' + fa(v.counts[p]) + T(" ورق", " kort") + "</span>"; }
    h += "</div>";
  }
  var key = v.trick.map(function (t) { return t.c; }).join(",");
  h += '<div class="trick">';
  v.trick.forEach(function (t, i) {
    var isNew = lastTrickKey.split(",").indexOf(t.c) < 0;
    var win = v.phase === "trick" && v.last === t.p;
    h += cardHTML(t.c, "p" + rel(t.p, me) + (isNew ? " in" : "") + (win ? " win" : ""));
  });
  h += "</div>";
  lastTrickKey = key;
  // center messages
  if (v.phase === "choose" && v.hakem === me) {
    h += '<div class="center-msg"><h3>' + T("شما حاکمید", "Du är hakem") + '</h3><p>' + T("با نگاه به پنج ورق‌تان، حکم را برگزینید:", "Titta på dina fem kort och välj trumf:") + '</p><div class="suits">' +
      SUITS.map(function (s) { return '<button type="button" data-suit="' + s + '" style="color:' + (s === "h" || s === "d" ? "#b3121b" : "#1d1d1d") + '">' + suitSvg(s) + "<span>" + SUIT_FA[s] + "</span></button>"; }).join("") + "</div></div>";
  } else if (v.phase === "choose") {
    h += '<div class="center-msg"><p>' + esc(v.names[v.hakem]) + T(" دارد حکم را برمی‌گزیند…", " väljer trumf …") + "</p>" + (v.msg ? "<p>" + esc(v.msg) + "</p>" : "") + "</div>";
  } else if (v.phase === "hand") {
    h += '<div class="center-msg"><h3>' + T("پایان دست", "Given är slut") + '</h3><p>' + esc(v.msg) + "</p><p>" + T("امتیاز: ما ", "Poäng: Vi ") + fa(v.score[myTeam]) + " · " + T("آن‌ها ", "De ") + fa(v.score[1 - myTeam]) + "</p></div>";
  } else if (v.phase === "over") {
    var won = v.gameWin === myTeam;
    h += '<div class="center-msg"><h3>' + (won ? T("🎉 بردید!", "🎉 Ni vann!") : T("این بار باختید", "Ni förlorade den här gången")) + "</h3><p>" + esc(v.msg) + "</p><p>" + T("امتیاز پایانی: ما ", "Slutpoäng: Vi ") + fa(v.score[myTeam]) + " · " + T("آن‌ها ", "De ") + fa(v.score[1 - myTeam]) + "</p>" +
      (MODE !== "guest" ? '<button class="btn" id="again">' + T("بازی دوباره", "Spela igen") + '</button>' : "<p>" + T("منتظر میزبان برای بازی دوباره…", "Väntar på att värden startar ett nytt spel …") + "</p>") +
      '<button class="btn ghost" id="quit">' + T("بازگشت به آغاز", "Tillbaka till start") + '</button></div>';
  }
  h += "</div>";
  // hand
  var myTurn = v.phase === "play" && v.turn === me, L = myTurn ? legal(v.hand, v.trick) : [];
  h += '<div class="hand' + (myTurn ? " myturn" : "") + '">';
  v.hand.forEach(function (c) {
    var ok = L.indexOf(c) >= 0;
    h += cardHTML(c, myTurn ? (ok ? "ok" : "no") : "", 'data-c="' + c + '"' + (ok ? ' tabindex="0" role="button"' : ""));
  });
  h += "</div>";
  var hint = "";
  if (myTurn) hint = v.trick.length ? T("نوبت شماست — اگر خالِ زمین را دارید باید همان را بازی کنید.", "Din tur – har du den utspelade färgen måste du bekänna.") : T("نوبت شماست — ورقی را برای شروع این دست بازی کنید.", "Din tur – spela ut ett kort för att starta sticket.");
  else if (v.phase === "play" && v.turn >= 0) hint = T("نوبت " + esc(v.names[v.turn]) + " است…", esc(v.names[v.turn]) + "s tur …");
  else if (v.msg && v.phase !== "hand" && v.phase !== "over") hint = esc(v.msg);
  h += '<p class="hint">' + hint + "</p>";
  if (MODE !== "solo") h += '<p class="hint" style="opacity:.6">' + (MODE === "host" ? T("شما میزبان این میز هستید.", "Du är värd för det här bordet.") : T("بازی آنلاین", "Onlinespel")) + "</p>";
  $app.innerHTML = h;
  // events
  $app.querySelectorAll(".suits button").forEach(function (b) { b.onclick = function () { act({ a: "trump", s: b.getAttribute("data-suit") }); }; });
  $app.querySelectorAll(".hand .card.ok").forEach(function (el) {
    el.onclick = function () { act({ a: "play", c: el.getAttribute("data-c") }); };
    el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.click(); } };
  });
  var ag = document.getElementById("again"); if (ag) ag.onclick = function () { newGame(G.names, G.types); };
  var qt = document.getElementById("quit"); if (qt) qt.onclick = function () { leave(); };
}
function act(a) {
  if (MODE === "guest") { if (hostConn) hostConn.send({ t: "act", a: a }); return; }
  if (a.a === "trump") chooseTrump(MYSEAT, a.s);
  else if (a.a === "play") playCard(MYSEAT, a.c);
}

/* ---------------- online (PeerJS) ---------------- */
var peer = null, hostConn = null, lobbySeats = null;
var PFX = "anjoman-hokm-";
var JOIN_ORDER = [2, 1, 3];   // نفر اول یار میزبان می‌شود
function myName() { var n = (document.getElementById("nm") || {}).value; n = (n || store("hokm-name") || "").trim().slice(0, 20); if (n) store("hokm-name", n); return n || T("هموند", "Medlem"); }
function leave() {
  clearTimeout(aiTimer); G = null; MODE = null;
  try { if (peer) peer.destroy(); } catch (e) {}
  peer = null; hostConn = null; conns = {}; lobbySeats = null; menu();
}
function host() {
  if (!window.Peer) return toast(T("بخش آنلاین بار نشد؛ اتصال اینترنت را بررسی کنید.", "Onlinedelen kunde inte laddas – kontrollera internetanslutningen."));
  var code = String(Math.floor(1000 + Math.random() * 9000)), name = myName();
  MODE = "host"; MYSEAT = 0; lobbySeats = [{ name: name, type: "me" }, null, null, null];
  $app.innerHTML = '<div class="panel"><h2>' + T("در حال ساختن میز…", "Skapar bord …") + '</h2></div>';
  peer = new Peer(PFX + code);
  peer.on("open", function () { lobby(code); });
  peer.on("error", function (e) {
    if (e && e.type === "unavailable-id") { try { peer.destroy(); } catch (x) {} return host(); }
    toast(T("اتصال برقرار نشد (", "Anslutningen misslyckades (") + (e && e.type || "?") + ").");
  });
  peer.on("connection", function (c) {
    c.on("open", function () {
      if (G) { c.send({ t: "full", why: T("بازی شروع شده است.", "Spelet har redan börjat.") }); setTimeout(function () { c.close(); }, 300); return; }
      var seat = JOIN_ORDER.filter(function (s) { return !lobbySeats[s]; })[0];
      if (seat === undefined) { c.send({ t: "full", why: T("میز پر است.", "Bordet är fullt.") }); setTimeout(function () { c.close(); }, 300); return; }
      lobbySeats[seat] = { name: "…", type: "remote", conn: c }; conns[seat] = c; c._seat = seat;
      c.send({ t: "seat", seat: seat });
      lobby(code);
    });
    c.on("data", function (d) {
      var s = c._seat; if (s === undefined) return;
      if (d && d.t === "hi") { lobbySeats[s] && (lobbySeats[s].name = String(d.name || T("هموند", "Medlem")).slice(0, 20)); if (G) G.names[s] = lobbySeats[s].name; lobby(code); }
      if (d && d.t === "act" && G) { if (d.a.a === "trump") chooseTrump(s, d.a.s); else if (d.a.a === "play") playCard(s, d.a.c); }
    });
    c.on("close", function () {
      var s = c._seat; if (s === undefined) return;
      delete conns[s];
      if (G) { G.types[s] = "ai"; toast(G.names[s] + T(" از بازی بیرون رفت؛ رایانه جایش بازی می‌کند.", " lämnade spelet – datorn spelar i hens ställe.")); G.names[s] += T(" (رایانه)", " (dator)"); push(); schedule(); }
      else { lobbySeats[s] = null; lobby(code); }
    });
  });
}
function lobby(code) {
  if (G) return;
  var lab = SV ? ["Du (värd)", "Motståndare – höger", "Din partner – mittemot", "Motståndare – vänster"] : ["شما (میزبان)", "حریف — راست", "یار شما — روبه‌رو", "حریف — چپ"], h = '<div class="panel"><h2>' + T("میز آنلاین", "Onlinebord") + '</h2><p>' + T("این کد را به هموندان بدهید تا با «پیوستن به میز» وارد شوند:", "Ge den här koden till medlemmarna så att de kan ansluta med ”Gå med vid bord”:") + '</p><div class="code">' + fa(code) + '</div><ul class="seats">';
  for (var s = 0; s < 4; s++) h += "<li><span>" + lab[s] + "</span><b>" + (lobbySeats[s] ? esc(lobbySeats[s].name) : T("خالی — رایانه", "Ledig – datorn")) + "</b></li>";
  h += '</ul><p>' + T("جای خالی را رایانه بازی می‌کند. هر وقت آماده بودید، بازی را شروع کنید.", "Datorn spelar på lediga platser. Starta spelet när ni är redo.") + '</p><button class="btn" id="go">' + T("شروع بازی", "Starta spelet") + '</button><button class="btn ghost" id="back">' + T("لغو", "Avbryt") + '</button></div>';
  $app.innerHTML = h;
  document.getElementById("go").onclick = function () {
    var names = [], types = [], ai = 0;
    for (var s = 0; s < 4; s++) { var x = lobbySeats[s]; if (x) { names.push(x.name); types.push(x.type === "me" ? "me" : "remote"); } else { names.push(AI_NAMES[ai++] + T(" (رایانه)", " (dator)")); types.push("ai"); } }
    newGame(names, types);
  };
  document.getElementById("back").onclick = leave;
}
function join(code) {
  if (!window.Peer) return toast(T("بخش آنلاین بار نشد؛ اتصال اینترنت را بررسی کنید.", "Onlinedelen kunde inte laddas – kontrollera internetanslutningen."));
  code = String(code || "").replace(/[۰-۹]/g, function (d) { return FA.indexOf(d); }).replace(/\D/g, "");
  if (code.length !== 4) return toast(T("کد چهار رقمی میز را بنویسید.", "Skriv bordets fyrsiffriga kod."));
  var name = myName(); MODE = "guest";
  $app.innerHTML = '<div class="panel"><h2>' + T("در حال پیوستن…", "Ansluter …") + '</h2><p>' + T("کد میز: ", "Bordskod: ") + '<b>' + fa(code) + "</b></p></div>";
  peer = new Peer();
  peer.on("open", function () {
    hostConn = peer.connect(PFX + code, { reliable: true });
    var opened = false;
    var to = setTimeout(function () { if (!opened) { toast(T("میزی با این کد پیدا نشد.", "Inget bord med den koden hittades.")); leave(); } }, 12000);
    hostConn.on("open", function () { opened = true; clearTimeout(to); hostConn.send({ t: "hi", name: name }); $app.innerHTML = '<div class="panel"><h2>' + T("به میز پیوستید", "Du har anslutit till bordet") + '</h2><p>' + T("منتظر بمانید تا میزبان بازی را شروع کند…", "Vänta tills värden startar spelet …") + '</p><button class="btn ghost" id="back">' + T("بیرون رفتن", "Lämna") + '</button></div>'; document.getElementById("back").onclick = leave; });
    hostConn.on("data", function (d) {
      if (!d) return;
      if (d.t === "seat") MYSEAT = d.seat;
      if (d.t === "full") { toast(d.why); leave(); }
      if (d.t === "v") render(d.v);
    });
    hostConn.on("close", function () { if (MODE === "guest") { toast(T("ارتباط با میزبان قطع شد.", "Anslutningen till värden bröts.")); leave(); } });
  });
  peer.on("error", function (e) { if (MODE === "guest") { toast(e && e.type === "peer-unavailable" ? T("میزی با این کد پیدا نشد.", "Inget bord med den koden hittades.") : T("اتصال برقرار نشد.", "Anslutningen misslyckades.")); leave(); } });
}

/* ---------------- menu ---------------- */
function menu() {
  var n = store("hokm-name") || "";
  $app.innerHTML = '<div class="panel">' +
    '<div class="fan">' + ["14h", "13s", "12d", "11c", "14s"].map(function (c, i) { return cardHTML(c, "", 'style="transform:rotate(' + ((i - 2) * 10) + "deg) translateY(" + Math.abs(i - 2) * 6 + 'px)"'); }).join("") + "</div>" +
    (SV ? 
"<h2>Hokm</h2><p>Ett iranskt kortspel för fyra spelare i två lag. Du och din partner mittemot spelar mot två motståndare. Laget som först tar sju stick vinner given, och det första laget som når sju poäng vinner spelet.</p>" +
    '<label class="field"><span>Ditt namn</span><input id="nm" maxlength="20" value="' + esc(n) + '" placeholder="t.ex. Alborz" autocomplete="nickname"></label>' +
    '<button class="btn" id="solo">Spela mot datorn</button>' +
    '<div class="row"><button class="btn alt" id="mk">Skapa onlinebord</button><button class="btn alt" id="jn">Gå med vid bord</button></div>' +
    '<div id="jbox" hidden><label class="field"><span>Bordets fyrsiffriga kod</span><input id="code" inputmode="numeric" maxlength="4" dir="ltr"></label><button class="btn" id="jgo">Gå med</button></div>' +
    '<details class="rules"><summary>Spelregler</summary><ul>' +
    "<li>I början delas korten ut ett i taget, och den som får det första esset blir hakem (den som väljer trumf).</li>" +
    "<li>Varje spelare får först fem kort. Hakem tittar på dem och väljer ”hokm”, alltså trumffärg. Sedan delas resten ut tills alla har tretton kort.</li>" +
    "<li>Hakem spelar ut till första sticket och turen går åt höger. Har du den utspelade färgen måste du bekänna; annars får du spela vilket kort som helst, även trumf.</li>" +
    "<li>Högsta trumf tar sticket, eller om ingen trumf spelats, det högsta kortet i den utspelade färgen.</li>" +
    "<li>Laget som tar sju stick får en poäng. Har motståndarlaget inte tagit något stick alls blir det ”kot”: två poäng, och tre poäng om det förlorande laget är hakems lag.</li>" +
    "<li>Förlorar hakems lag går rollen som hakem till spelaren till höger. Det första laget som når sju poäng vinner.</li></ul></details></div>" : "<h2>حکم</h2><p>بازی ورق چهارنفره و دو تیمی ایرانی. شما و یارِ روبه‌رو در برابر دو حریف؛ هر تیمی که زودتر هفت دست ببرد، آن دست را برده است و اولین تیمی که به هفت امتیاز برسد، برندهٔ بازی است.</p>" +
    '<label class="field"><span>نام شما</span><input id="nm" maxlength="20" value="' + esc(n) + '" placeholder="مثلاً: البرز" autocomplete="nickname"></label>' +
    '<button class="btn" id="solo">بازی با رایانه</button>' +
    '<div class="row"><button class="btn alt" id="mk">ساختن میز آنلاین</button><button class="btn alt" id="jn">پیوستن به میز</button></div>' +
    '<div id="jbox" hidden><label class="field"><span>کد چهار رقمی میز</span><input id="code" inputmode="numeric" maxlength="4" dir="ltr"></label><button class="btn" id="jgo">پیوستن</button></div>' +
    '<details class="rules"><summary>قانون‌های بازی</summary><ul>' +
    "<li>در آغاز، ورق یکی‌یکی پخش می‌شود و آس به هر کس برسد، حاکم می‌شود.</li>" +
    "<li>به هر بازیکن پنج ورق می‌رسد؛ حاکم با دیدن آن‌ها «حکم» (خالِ برنده) را برمی‌گزیند. سپس بقیهٔ ورق‌ها پخش می‌شود تا هر کس سیزده ورق داشته باشد.</li>" +
    "<li>حاکم دست اول را شروع می‌کند و نوبت به سوی راست می‌چرخد. اگر خالِ زمین را دارید، باید همان را بازی کنید؛ وگرنه هر ورقی، حتی حکم، آزاد است.</li>" +
    "<li>بزرگ‌ترین حکم، یا اگر حکمی نیامده باشد بزرگ‌ترین ورقِ خالِ زمین، دست را می‌برد.</li>" +
    "<li>تیمی که هفت دست ببرد یک امتیاز می‌گیرد. اگر تیم دیگر هیچ دستی نبرده باشد «کُت» است: دو امتیاز، و اگر بازنده تیم حاکم باشد سه امتیاز.</li>" +
    "<li>اگر تیم حاکم ببازد، حاکمی به نفر سمت راست می‌رسد. نخستین تیم با هفت امتیاز برنده است.</li></ul></details></div>");
  document.getElementById("solo").onclick = function () { var nm = myName(); MODE = "solo"; MYSEAT = 0; newGame([nm, AI_NAMES[0], AI_NAMES[1], AI_NAMES[2]], ["me", "ai", "ai", "ai"]); };
  document.getElementById("mk").onclick = host;
  document.getElementById("jn").onclick = function () { var b = document.getElementById("jbox"); b.hidden = !b.hidden; if (!b.hidden) document.getElementById("code").focus(); };
  document.getElementById("jgo").onclick = function () { join(document.getElementById("code").value); };
  document.getElementById("code").onkeydown = function (e) { if (e.key === "Enter") join(this.value); };
}
window.addEventListener("beforeunload", function () { try { if (peer) peer.destroy(); } catch (e) {} });
menu();
/* برای آزمایش */
window.__hokm = { get G() { return G; }, schedule: function () { schedule(); }, newGame: function (n, t) { MODE = "solo"; newGame(n, t); } };
})();
