/**
 * جستجوی واژه در واژه‌نامهٔ تصویری — Apps Script
 * هر واژهٔ سوئدی: معنی فارسی + تلفظ سوئدی (Gemini رایگان)
 *
 * راه‌اندازی (یک بار):
 * 1. script.google.com ← New project ← همهٔ این کد را جایگزین Code.gs کنید.
 * 2. Project Settings ← Script Properties ← Add property:
 *      GEMINI_KEY = کلید رایگان Gemini (همان کلیدی که در کتاب‌گو کار می‌کند،
 *                   از پروژه‌ای در AI Studio که هیچ حساب پرداختی (Billing) به آن وصل نیست)
 * 3. Deploy ← New deployment ← Web app
 *      Execute as: Me      Who has access: Anyone
 * 4. نشانی Web app را (که با /exec تمام می‌شود) در vazhe/index.html
 *    جلوی  var LOOKUP_URL=""  بگذارید.
 *
 * صدای هر واژه فقط یک بار ساخته می‌شود و در پوشهٔ «vazhe-jostoju» در Google Drive
 * می‌ماند؛ دفعه‌های بعد بی‌هزینه و فوری از همان‌جا خوانده می‌شود.
 */

var DAILY_LIMIT = 300;               // سقف واژه‌های تازه در روز (برای ماندن در سهمیهٔ رایگان)
var TEXT_MODELS = ['gemini-3.8-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
var TTS_MODELS  = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'];
var VOICE = 'Charon';
var STYLE = 'Clear, natural pronunciation in native standard Swedish (rikssvenska) with a neutral Stockholm accent, like a Swedish teacher saying a dictionary word. Correct Swedish pitch accent and vowel length.';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var out;
  try { out = lookup_(String(p.w || '')); }
  catch (err) { console.error(err); out = { err: 'busy' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function lookup_(raw) {
  var w = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!w) return { err: 'empty' };
  if (!/^[A-Za-zÅÄÖåäöÉéÜü' \-]+$/.test(w)) return { err: 'notsv' };
  var key = w.toLowerCase();
  var name = key.replace(/[^a-zåäöéü0-9]+/g, '_') + '.json';
  var folder = folder_();

  var hit = folder.getFilesByName(name);
  if (hit.hasNext()) return JSON.parse(hit.next().getBlob().getDataAsString());

  if (!takeQuota_()) return { err: 'busy' };

  var gk = String(PropertiesService.getScriptProperties().getProperty('GEMINI_KEY') || '').replace(/[\s"']/g, '');
  if (!gk) return { err: 'busy' };

  var t = translate_(w, gk);
  if (!t || !t.ok || !t.fa) return { err: 'notsv' };
  var sv = String(t.sv || w).trim().slice(0, 80);
  var audio = tts_(sv, gk);
  var rec = { sv: sv, art: t.art || '', fa: String(t.fa).trim(), mime: audio.mime, audio: audio.data };

  folder.createFile(name, JSON.stringify(rec), 'application/json');
  var key2 = sv.toLowerCase().replace(/[^a-zåäöéü0-9]+/g, '_') + '.json';
  if (key2 !== name && !folder.getFilesByName(key2).hasNext()) folder.createFile(key2, JSON.stringify(rec), 'application/json');
  return rec;
}

function folder_() {
  var it = DriveApp.getFoldersByName('vazhe-jostoju');
  return it.hasNext() ? it.next() : DriveApp.createFolder('vazhe-jostoju');
}

function takeQuota_() {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var props = PropertiesService.getScriptProperties();
    var day = Utilities.formatDate(new Date(), 'Europe/Stockholm', 'yyyy-MM-dd');
    var n = props.getProperty('day') === day ? Number(props.getProperty('count') || 0) : 0;
    if (n >= DAILY_LIMIT) return false;
    props.setProperties({ day: day, count: String(n + 1) });
    return true;
  } finally { lock.releaseLock(); }
}

function call_(model, body, gk) {
  var r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-goog-api-key': gk }, payload: JSON.stringify(body)
  });
  return { code: r.getResponseCode(), json: (function () { try { return JSON.parse(r.getContentText()); } catch (x) { return {}; } })() };
}

function translate_(w, gk) {
  var prompt =
    'You are a Swedish–Persian dictionary for Persian speakers living in Sweden.\n' +
    'Input: "' + w.replace(/"/g, '') + '"\n' +
    'If the input is a Swedish word or short Swedish phrase (small spelling mistakes allowed), answer with JSON:\n' +
    '{"ok":true,"sv":"the input with correct Swedish spelling","art":"en, ett or empty if not a noun","fa":"its meaning in standard Iranian Persian: 1 to 3 short common equivalents separated by «، »"}\n' +
    'If it is not Swedish, answer {"ok":false}. Never use Arabic-only or Dari-only wording.';
  var body = { contents: [{ role: 'user', parts: [{ text: prompt }] }],
               generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } };
  for (var i = 0; i < TEXT_MODELS.length; i++) {
    var r = call_(TEXT_MODELS[i], body, gk);
    if (r.code === 404 || r.code === 400) { console.warn('text', TEXT_MODELS[i], r.code, JSON.stringify(r.json).slice(0, 400)); continue; }
    if (r.code !== 200) throw new Error('text ' + r.code + ' ' + JSON.stringify(r.json).slice(0, 400));
    var parts = (((r.json.candidates || [])[0] || {}).content || {}).parts || [];
    var txt = parts.map(function (p) { return p.text || ''; }).join('');
    return JSON.parse(txt.replace(/^```(json)?|```$/g, '').trim());
  }
  throw new Error('no text model');
}

function tts_(sv, gk) {
  for (var i = 0; i < TTS_MODELS.length; i++) {
    var m = TTS_MODELS[i];
    var schemas = /^gemini-(3\.[89]|[4-9])/.test(m) ? ['new', 'old'] : ['old', 'new'];
    for (var s = 0; s < schemas.length; s++) {
      var body = schemas[s] === 'new'
        ? { contents: [{ role: 'user', parts: [{ text: sv, speech_metadata: { style: STYLE } }] }],
            generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: VOICE } } } }
        : { contents: [{ role: 'user', parts: [{ text: STYLE + '\nSay exactly this Swedish text:\n' + sv }] }],
            generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } } };
      var r = call_(m, body, gk);
      if (r.code === 400) continue;      // try the other request shape
      if (r.code === 404) break;         // try the next model
      if (r.code !== 200) throw new Error('tts ' + r.code);
      var parts = (((r.json.candidates || [])[0] || {}).content || {}).parts || [];
      for (var k = 0; k < parts.length; k++) {
        var d = parts[k].inlineData || parts[k].inline_data;
        if (d && d.data) return { data: d.data, mime: d.mimeType || d.mime_type || 'audio/L16;rate=24000' };
      }
      throw new Error('tts empty');
    }
  }
  throw new Error('no tts model');
}

/** برای آزمایش در ویرایشگر Apps Script: Run ← test */
function test() { console.log(JSON.stringify(lookup_('hammare')).slice(0, 300)); }


function testLookup() {
  var r = lookup_('kylskåp');
  console.log(JSON.stringify({ sv: r.sv, fa: r.fa, err: r.err, audio: r.audio ? r.audio.length : 0 }));
}
