/* کتابخانهٔ در گردش: فایل ketabkhane.gs در پروژهٔ Apps Script سایت، پس از Kod.gs و omrostning.gs.
   توکن ربات فقط در Script Properties است، با نام KETAB_BOT_TOKEN. یک بار kbSetup را اجرا کنید. */
TABS.kb_books = ["id","title","author","lang","kid","note","owner","to","due","ext","claim","queue","readers","rem","at"];
TABS.kb_members = ["id","name","pin","keys","chat","username","link","at"];
TABS.kb_reviews = ["book","member","text","at"];
var KB_DAY = 864e5, KB_DAYS = 30, KB_MAX = 2, KB_URL = "https://alborz711.github.io/anjoman-test1/ketabkhane/", KB_BOT = "IranskaKetabBot";
function kbHash_(t) { return "h" + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "kb:" + t, Utilities.Charset.UTF_8).map(function (b) { return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join("").slice(0, 40); }
function kbRand_(n) { var s = ""; while (s.length < n) s += Utilities.getUuid().replace(/-/g, ""); return s.slice(0, n); }
function kbNorm_(s) { return String(s || "").replace(/[\u200c\s]+/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک").toLowerCase(); }
function kbIds_(s) { return String(s || "").split(",").filter(String); }
function kbMembers_() { return rows_("kb_members").filter(function (m) { return m.id; }); }
function kbFind_(l, id) { return l.filter(function (x) { return String(x.id) === String(id); })[0] || null; }
function kbMe_(o, M) { var k = String(o.key || ""); if (!/^[a-f0-9]{32}$/.test(k)) return null; k = kbHash_(k); return M.filter(function (m) { return kbIds_(m.keys).indexOf(k) >= 0; })[0] || null; }
function kbAdmin_(o) { var a = o.pass ? admin_(o.pass) : null; return a && (hpMay_(a, "lit") || a.sections.indexOf("ketab") >= 0) ? a : null; }
function kbDue_(b) { return Date.parse(b.due) || 0; }
function kbDate_(t) { var d = Utilities.formatDate(new Date(t), TZ, "d-M").split("-"), n = ["ژانویه","فوریه","مارس","آوریل","مه","ژوئن","ژوئیه","اوت","سپتامبر","اکتبر","نوامبر","دسامبر"]; return d[0].replace(/\d/g, function (x) { return "۰۱۲۳۴۵۶۷۸۹"[x]; }) + " " + n[d[1] - 1]; }
function kbList_(me, ad) {
  var M = kbMembers_(), R = rows_("kb_reviews"), nm = function (id) { var m = kbFind_(M, id); return m ? String(m.name) : "؟"; };
  var out = {ok:true, me:me ? String(me.name) : "", tg:me ? !!me.chat : false, on:M.filter(function (m) { return m.chat; }).map(function (m) { return String(m.name); }),
    books:rows_("kb_books").filter(function (b) { return b.id; }).reverse().map(function (b) { return {id:String(b.id), t:String(b.title), a:String(b.author), l:b.lang === "sv" ? "sv" : "fa", k:truthy_(b.kid) ? 1 : 0, nt:String(b.note), o:nm(b.owner), loan:b.to ? {to:nm(b.to), due:kbDue_(b), ext:truthy_(b.ext) ? 1 : 0} : null, claim:truthy_(b.claim) ? 1 : 0, q:kbIds_(b.queue).map(nm), rd:kbIds_(b.readers).map(nm), rv:R.filter(function (r) { return String(r.book) === String(b.id); }).map(function (r) { return [nm(r.member), String(r.text)]; })}; })};
  if (ad) out.members = M.map(function (m) { return {id:String(m.id), n:String(m.name), tg:!!m.chat}; });
  return out;
}
/* ---------- ربات تلگرام ---------- */
function kbEsc_(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function kbT_(b) { return "«\u2068" + kbEsc_(b.title) + "\u2069»"; }
function kbTg_(method, p) {
  var t = PropertiesService.getScriptProperties().getProperty("KETAB_BOT_TOKEN"); if (!t) return null;
  try { var r = UrlFetchApp.fetch("https://api.telegram.org/bot" + t.trim() + "/" + method, {method:"post", contentType:"application/json", payload:JSON.stringify(p || {}), muteHttpExceptions:true}); return JSON.parse(r.getContentText()); } catch (e) { return null; }
}
function kbSay_(m, text, btns) {
  if (!m || !m.chat) return;
  var r = kbTg_("sendMessage", {chat_id:String(m.chat).replace(/^c/, ""), text:text, parse_mode:"HTML", link_preview_options:{is_disabled:true}, reply_markup:{inline_keyboard:(btns || []).concat([{text:"باز کردن کتابخانه", url:KB_URL}]).map(function (x) { return [x]; })}});
  if (r && r.ok === false && r.error_code === 403) write_("kb_members", m._row, {chat:"", username:""});
}
function kbWho_(m) { var n = "<b>" + kbEsc_(m.name) + "</b>"; return m.chat && !m.username ? '<a href="tg://user?id=' + String(m.chat).replace(/^c/, "") + '">' + n + "</a>" : n; }
function kbTalk_(m, draft) { return m.chat && m.username ? [{text:"پیام به " + m.name, url:"https://t.me/" + m.username + "?text=" + encodeURIComponent(draft)}] : []; }
function kbAsk_(M, b) { var o = kbFind_(M, b.owner), f = kbFind_(M, kbIds_(b.queue)[0]); if (o && f) kbSay_(o, kbWho_(f) + " کتاب " + kbT_(b) + " را می‌خواهد." + (f.chat ? "\nزمان و جای دیدار را با هم هماهنگ کنید." : "\nاو تلگرامش را وصل نکرده است؛ در گروه انجمن پیدایش کنید."), kbTalk_(f, "درود " + f.name + "، کتاب «" + b.title + "» را می‌خواستی. کی و کجا همدیگر را ببینیم؟")); }
function kbPull_() {
  var P = PropertiesService.getScriptProperties(), r = kbTg_("getUpdates", {offset:Number(P.getProperty("KETAB_OFFSET") || 0), timeout:0, limit:50, allowed_updates:["message"]});
  if (!r || !r.ok || !r.result.length) return;
  P.setProperty("KETAB_OFFSET", String(r.result[r.result.length - 1].update_id + 1));
  r.result.forEach(function (u) {
    var g = u.message; if (!g || !g.chat || g.chat.type !== "private") return;
    var M = kbMembers_(), c = "c" + g.chat.id, x = /^\/start(?:\s+([a-f0-9]{16}))?/.exec(g.text || ""), m = x && x[1] ? M.filter(function (y) { return String(y.link) === "l" + x[1]; })[0] : null, was = M.filter(function (y) { return String(y.chat) === c; })[0];
    if (m) { if (was && was.id !== m.id) write_("kb_members", was._row, {chat:"", username:""}); write_("kb_members", m._row, {chat:c, username:(g.from && g.from.username) || "", link:""}); m.chat = c; kbSay_(m, "درود " + kbEsc_(m.name) + "، تلگرام شما به کتابخانهٔ انجمن وصل شد.\nهر وقت کسی کتابتان را بخواهد یا زمان برگرداندن کتابی برسد، همین‌جا خبر می‌دهم.\nبرای قطع کردن: /stop"); }
    else if (/^\/stop/.test(g.text || "")) { if (was) write_("kb_members", was._row, {chat:"", username:""}); kbTg_("sendMessage", {chat_id:g.chat.id, text:"قطع شد. دیگر پیامی نمی‌آید. هر وقت خواستید، از سایت دوباره وصل کنید."}); }
    else kbSay_({chat:c}, was ? "من فقط خبر می‌دهم و پیام‌ها را نمی‌خوانم. کارهای کتابخانه در سایت انجام می‌شود." : "درود! برای وصل شدن، در سایت وارد کتابخانه شوید و «وصل کردن تلگرام» را بزنید.");
  });
}
/* ---------- ورود و درخواست‌ها ---------- */
function kbLocked_(f) { var l = LockService.getUserLock(); l.waitLock(20000); try { return f(); } finally { SpreadsheetApp.flush(); l.releaseLock(); } }
H_.kblogin = function (o) { return kbLocked_(function () {
  if (hpDig_(o.code) !== hpCode_()) return hpErr_("code");
  var n = hpClean_(o.name, 40), p = hpDig_(o.pin), M = kbMembers_(), m, k = kbRand_(32), C = CacheService.getScriptCache(), ck, tries;
  if (kbNorm_(n).length < 2) return hpErr_("name"); if (!/^\d{4}$/.test(p)) return hpErr_("pin");
  m = M.filter(function (x) { return kbNorm_(x.name) === kbNorm_(n); })[0];
  if (!m) { if (!o.create) return hpErr_("new"); var id = "m" + kbRand_(8); append_("kb_members", {id:id, name:n, pin:kbHash_(id + p), keys:kbHash_(k), at:hpStamp_(Date.now())}); m = kbFind_(kbMembers_(), id); }
  else { ck = "kbpin" + m.id; tries = Number(C.get(ck) || 0); if (tries >= 6) return hpErr_("wait");
    if (m.pin && String(m.pin) !== kbHash_(m.id + p)) { C.put(ck, String(tries + 1), 900); return hpErr_("badpin"); }
    write_("kb_members", m._row, {pin:kbHash_(m.id + p), keys:[kbHash_(k)].concat(kbIds_(m.keys)).slice(0, 5).join(",")}); }
  var r = kbList_(m, null); r.key = k; return r;
}); };
H_.kb = function (o) { var a = kbAdmin_(o), me = kbMe_(o, kbMembers_()); if (o.pass && !a) return hpErr_("auth"); return me || a ? kbList_(me, a) : hpErr_("key"); };
H_.kbtg = function (o) { return kbLocked_(function () { kbPull_(); var me = kbMe_(o, kbMembers_()); if (!me) return hpErr_("key"); if (me.chat) return {ok:true, tg:true}; var c = String(me.link || ""); if (!c) { c = "l" + kbRand_(16); write_("kb_members", me._row, {link:c}); } return {ok:true, tg:false, url:"https://t.me/" + KB_BOT + "?start=" + c.slice(1)}; }); };
H_.kbadd = function (o) { return kbLocked_(function () { var me = kbMe_(o, kbMembers_()), t = hpClean_(o.t, 100), a = hpClean_(o.a, 80); if (!me) return hpErr_("key"); if (!t || !a) return hpErr_("book"); append_("kb_books", {id:"b" + kbRand_(10), title:t, author:a, lang:o.l === "sv" ? "sv" : "fa", kid:o.k ? "ja" : "", note:hpClean_(o.nt, 100), owner:me.id, at:hpStamp_(Date.now())}); return kbList_(me, null); }); };
/* هر کار: شرط اجازه را نگاه می‌کند، خانه‌های عوض‌شده را برمی‌گرداند، سپس پیام می‌فرستد */
var KB_ACT = {
  want:function (x) { if (x.mine || x.b.to === x.me.id || x.q.indexOf(x.me.id) >= 0) return null; if (x.B.filter(function (b) { return b.to === x.me.id || kbIds_(b.queue).indexOf(x.me.id) >= 0; }).length >= KB_MAX) return "max"; x.q.push(x.me.id); if (!x.b.to && x.q.length === 1) x.say = function () { kbAsk_(x.M, x.b); }; return {queue:x.q.join(",")}; },
  un:function (x) { var i = x.q.indexOf(x.me.id); if (i < 0) return null; x.q.splice(i, 1); if (!i && !x.b.to && x.q.length) x.say = function () { kbAsk_(x.M, x.b); }; return {queue:x.q.join(",")}; },
  lend:function (x) { return x.mine ? kbLend_(x) : null; },
  got:function (x) { return x.q[0] === x.me.id ? kbLend_(x) : null; },
  ext:function (x) { if (x.b.to !== x.me.id || x.q.length || truthy_(x.b.ext) || truthy_(x.b.claim) || kbDue_(x.b) < Date.now()) return null; return {due:hpStamp_(kbDue_(x.b) + KB_DAYS * KB_DAY), ext:"ja", rem:""}; },
  gave:function (x) { if (x.b.to !== x.me.id || truthy_(x.b.claim)) return null; x.say = function () { kbSay_(kbFind_(x.M, x.b.owner), kbWho_(x.me) + " می‌گوید " + kbT_(x.b) + " را پس داده است. رسید؟\nدر سایت تأیید کنید."); }; return {claim:"ja"}; },
  nope:function (x) { if (!x.mine || !truthy_(x.b.claim)) return null; x.say = function () { kbSay_(kbFind_(x.M, x.b.to), kbWho_(x.me) + " می‌گوید " + kbT_(x.b) + " هنوز به دستش نرسیده است. با هم هماهنگ کنید.", kbTalk_(x.me, "درود " + x.me.name + "، دربارهٔ کتاب «" + x.b.title + "»")); }; return {claim:""}; },
  back:function (x) { return x.mine && x.b.to ? kbBack_(x) : null; },
  free:function (x) { if (!x.ad) return null; return x.b.to ? kbBack_(x) : {queue:""}; },
  rev:function (x) { var t = hpClean_(x.o.x, 100); if (!t || kbIds_(x.b.readers).indexOf(x.me.id) < 0 || rows_("kb_reviews").some(function (r) { return r.book === x.b.id && r.member === x.me.id; })) return null; append_("kb_reviews", {book:x.b.id, member:x.me.id, text:t, at:hpStamp_(Date.now())}); return {}; }
};
function kbLend_(x) { if (x.b.to || !x.q.length) return null; var to = x.q.shift(), due = Date.now() + KB_DAYS * KB_DAY, rd = kbIds_(x.b.readers); if (rd.indexOf(to) < 0) rd.push(to); x.say = function () { kbSay_(kbFind_(x.M, to), kbT_(x.b) + " تا " + kbDate_(due) + " نزد شماست. خوش بخوانید."); }; return {to:to, due:hpStamp_(due), ext:"", claim:"", rem:"", queue:x.q.join(","), readers:rd.join(",")}; }
function kbBack_(x) { if (x.q.length) x.say = function () { kbSay_(kbFind_(x.M, x.q[0]), "نوبت شماست: " + kbT_(x.b) + " آزاد شد.", kbTalk_(kbFind_(x.M, x.b.owner) || {}, "درود، کتاب «" + x.b.title + "» را می‌خواهم. کی و کجا می‌توانم آن را بگیرم؟")); kbAsk_(x.M, x.b); }; return {to:"", due:"", ext:"", claim:"", rem:""}; }
H_.kbdo = function (o) { return kbLocked_(function () {
  var M = kbMembers_(), ad = kbAdmin_(o), me = kbMe_(o, M), B = rows_("kb_books"), b = kbFind_(B, o.id), f = KB_ACT[o.act];
  if (!me && !ad) return hpErr_("key"); if (!b) return hpErr_("gone");
  if (o.act === "del") { if (!(ad || (me && b.owner === me.id && !b.to))) return hpErr_("changed"); rows_("kb_reviews").filter(function (r) { return r.book === b.id; }).reverse().forEach(function (r) { sh_("kb_reviews").deleteRow(r._row); }); sh_("kb_books").deleteRow(b._row); return kbList_(me, ad); }
  if (!f || (!me && o.act !== "free")) return hpErr_("changed");
  var x = {o:o, M:M, B:B, b:b, me:me || {id:""}, ad:ad, mine:!!me && b.owner === me.id, q:kbIds_(b.queue)}, w = f(x);
  if (!w) return hpErr_("changed"); if (typeof w === "string") return hpErr_(w);
  if (Object.keys(w).length) { write_("kb_books", b._row, w); Object.keys(w).forEach(function (k) { b[k] = w[k]; }); }
  if (x.say) try { x.say(); } catch (e) {}
  return kbList_(me, ad);
}); };
H_.kbpin = function (o) { return kbLocked_(function () { var ad = kbAdmin_(o), m = kbFind_(kbMembers_(), o.id); if (!ad) return hpErr_("auth"); if (!m) return hpErr_("gone"); write_("kb_members", m._row, {pin:"", keys:""}); return kbList_(kbMe_(o, kbMembers_()), ad); }); };
/* ---------- زمان‌بندی ---------- */
function kbTick() { kbLocked_(kbPull_); }
function kbDaily() { kbLocked_(function () { var M = kbMembers_(); rows_("kb_books").forEach(function (b) {
  if (!b.to || truthy_(b.claim)) return; var d = (kbDue_(b) - Date.now()) / KB_DAY, s = d < 0 ? "late" + Math.floor(-d / 7) : d <= 3 ? "soon" : "", m = kbFind_(M, b.to), o = kbFind_(M, b.owner); if (!s || s === String(b.rem)) return;
  kbSay_(m, d < 0 ? "زمان برگرداندن " + kbT_(b) + " " + kbDate_(kbDue_(b)) + " بود. اگر آن را پس داده‌اید، در سایت «پس دادم» را بزنید." : "یادآوری: " + kbT_(b) + " تا " + kbDate_(kbDue_(b)) + " نزد شماست." + (!truthy_(b.ext) && !b.queue ? "\nاگر وقت بیشتری می‌خواهید، در سایت تمدیدش کنید." : ""), o ? kbTalk_(o, "درود " + o.name + "، دربارهٔ برگرداندن کتاب «" + b.title + "»") : []);
  write_("kb_books", b._row, {rem:s}); }); }); }
function kbSetup() {
  ["kb_books","kb_members","kb_reviews"].forEach(sh_);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (/^kb(Tick|Daily)$/.test(t.getHandlerFunction())) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("kbTick").timeBased().everyMinutes(5).create(); ScriptApp.newTrigger("kbDaily").timeBased().everyDays(1).atHour(10).create();
  var r = kbTg_("getMe"); Logger.log(r && r.ok ? "ربات: @" + r.result.username : "توکن هنوز درست نیست: KETAB_BOT_TOKEN");
}
