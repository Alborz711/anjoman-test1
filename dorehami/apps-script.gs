/* =====================================================================
   دورهمی مجازی · انجمن ایرانیان سوندبی‌بری
   اسکریپت جداگانه برای برگهٔ «دورهمی‌ها» در گوگل شیت سایت.
   به پشتیبان (Apps Script) فعلی سایت دست نمی‌زند.

   راه‌اندازی:
   ۱. شناسهٔ گوگل شیت را در SHEET_ID بگذارید
      (بخش میان /d/ و /edit در نشانی شیت).
   ۲. یک بار تابع setup را اجرا کنید: برگهٔ «دورهمی‌ها» با سه ردیف نمونه ساخته می‌شود.
   ۳. Deploy ← New deployment ← Web app
      Execute as: Me  ·  Who has access: Anyone
      نشانی‌ای را که با /exec تمام می‌شود در DOREHAMI_URL صفحهٔ dorehami بگذارید.
   ===================================================================== */

var SHEET_ID = "";                 // شناسهٔ گوگل شیت را اینجا بنویسید
var TAB = "دورهمی‌ها";
var ROOM_PREFIX = "AnjomanSundbyberg-Dorehami-";
var HIDE_AFTER_DAYS = 3;           // چند روز پس از برگزاری، کارت پنهان شود

var HEAD = ["عنوان فارسی", "عنوان سوئدی", "نوع", "تاریخ", "ساعت", "گذرواژه", "نمایش", "شناسه (خودکار)"];
var TYPES = { "تصویری": "vid", "صوتی": "aud", "سخنرانی": "spk", "هیئت مدیره": "brd" };

function sheet_() {
  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(TAB);
}

/* یک بار اجرا شود */
function setup() {
  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB);
  if (!sh) sh = ss.insertSheet(TAB);
  sh.setRightToLeft(true);
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold").setBackground("#e2b04a");
  sh.setFrozenRows(1);
  sh.getRange("D2:D").setNumberFormat("yyyy-mm-dd");
  sh.getRange("E2:E").setNumberFormat("HH:mm");
  sh.getRange("F2:F").setNumberFormat("@");
  sh.getRange("C2:C").setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(TYPES), true).setAllowInvalid(false).build());
  sh.getRange("G2:G").setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(["بله", "خیر"], true).setAllowInvalid(false).build());
  sh.getRange("H:H").setFontColor("#999999");
  if (sh.getLastRow() < 2) {
    sh.getRange(2, 1, 3, 7).setValues([
      ["اتاق آزمایشی", "Testrum", "تصویری", "", "", "", "بله"],
      ["شب شعر یلدا", "Yaldas poesikväll", "صوتی", "2026-12-21", "19:00", "", "بله"],
      ["نشست هیئت مدیره", "Styrelsemöte", "هیئت مدیره", "2026-12-10", "20:00", "1405", "بله"]
    ]);
  }
  sh.autoResizeColumns(1, HEAD.length);
  ensureIds_(sh);
}

function fa2en_(s) {
  return String(s == null ? "" : s).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
                                    .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).trim();
}

/* برای هر ردیف شناسهٔ کوتاه و پایدار می‌سازد (حتی اگر ردیف‌ها جابه‌جا شوند) */
function ensureIds_(sh) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return;
  var r = sh.getRange(2, 1, n, HEAD.length), v = r.getValues(), changed = false;
  for (var i = 0; i < n; i++) {
    if (v[i][0] && !v[i][7]) { v[i][7] = Utilities.getUuid().replace(/-/g, "").slice(0, 8); changed = true; }
  }
  if (changed) sh.getRange(2, 8, n, 1).setValues(v.map(function (x) { return [x[7]]; }));
}

function rows_() {
  var sh = sheet_();
  if (!sh) return [];
  ensureIds_(sh);
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var disp = sh.getRange(2, 1, n, HEAD.length).getDisplayValues();
  var out = [];
  disp.forEach(function (x) {
    var titleFa = String(x[0]).trim(), titleSv = String(x[1]).trim();
    if (!titleFa && !titleSv) return;
    if (String(x[6]).trim() === "خیر") return;
    out.push({
      id: String(x[7]).trim(),
      fa: titleFa || titleSv, sv: titleSv || titleFa,
      type: TYPES[String(x[2]).trim()] || "vid",
      date: fa2en_(x[3]).replace(/\//g, "-"),
      time: fa2en_(x[4]).replace(/[.٫]/g, ":"),
      pw: fa2en_(x[5])
    });
  });
  return out;
}

function hash_(s) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return b.map(function (x) { return ((x + 256) % 256).toString(16).replace(/^(.)$/, "0$1"); }).join("").slice(0, 12);
}

/* نام اتاق: برای نشست‌های گذرواژه‌دار از گذرواژه ساخته می‌شود و فقط پس از گذرواژهٔ درست فرستاده می‌شود */
function room_(e) { return ROOM_PREFIX + e.id + (e.pw ? "-" + hash_(e.id + "|" + e.pw) : ""); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* فهرست دورهمی‌ها (بی‌گذرواژه) */
function doGet() {
  var now = new Date(), list = [];
  rows_().forEach(function (e) {
    if (e.date) {
      var d = new Date(e.date + "T00:00:00");
      if (!isNaN(d) && now - d > (HIDE_AFTER_DAYS + 1) * 864e5) return;
    }
    list.push({ id: e.id, fa: e.fa, sv: e.sv, type: e.type, date: e.date, time: e.time,
                pw: !!e.pw, room: e.pw ? "" : room_(e) });
  });
  list.sort(function (a, b) { return (a.date ? a.date + a.time : "0") < (b.date ? b.date + b.time : "0") ? -1 : 1; });
  return json_({ ok: true, events: list });
}

/* بررسی گذرواژه: {action:"join", id, pw} */
function doPost(ev) {
  var o = {};
  try { o = JSON.parse(ev.postData.contents || "{}"); } catch (x) {}
  if (o.action !== "join") return json_({ ok: false });
  var e = rows_().filter(function (r) { return r.id === String(o.id); })[0];
  if (!e) return json_({ ok: false, err: "notfound" });
  if (e.pw && fa2en_(o.pw) !== e.pw) { Utilities.sleep(800); return json_({ ok: false, err: "pw" }); }
  return json_({ ok: true, room: room_(e) });
}
