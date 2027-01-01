/* همه‌پرسی — یک ابزار برای کل سایت.
   Hamepors.mount(عنصر, {section:"volleyball",quiet:true})  فقط همه‌پرسی‌های آن بخش؛ اگر نبود، هیچ
   Hamepors.mount(عنصر)                           همهٔ بخش‌ها با دکمه‌های جداکننده
   بدون api، با داده‌های نمونه و فقط در همین مرورگر کار می‌کند.
   api: Hamepors.live(نشانی Web app) — پشت صحنه: hamepors-apps-script.gs */
(function(){
"use strict";
var SEC=[["all","همهٔ انجمن","Hela föreningen","#2a8c8c"],["pingpong","پینگ‌پنگ","Bordtennis","#8e3ccb"],["volleyball","والیبال","Volleyboll","#d9660f"],["badminton","بدمینتون","Badminton","#1f9d55"],
 ["fest","جشن‌ها","Fester","#e02f60"],["lit","شب ادبی","Litteraturkväll","#b37a00"],["games","بازی‌های رومیزی","Sällskapsspel","#2a6df4"],["talk","سخنرانی","Föredrag","#6b4fc4"],["film","نمایش فیلم","Filmvisning","#c2511a"],["music","موسیقی","Musik","#26854a"]];
var DEMO_CODE="1234";
/* عنوان دلخواه (گردش علمی، پیک‌نیک...): پیش از پرسش و با نشانهٔ ‖ در همان خانهٔ پرسش ذخیره می‌شود */
var CC="#a8327e";
function cut(q){var m=/^(.*?)\s*‖\s*([\s\S]*)$/.exec(q||"");return m?[m[1].trim(),m[2].trim()]:["",(q||"").trim()]}
function join(t,q){t=t.replace(/‖/g," ").trim();q=q.replace(/‖/g," ").trim();return t?t+" ‖ "+q:q}
function head(p){var a=cut(p.q_fa)[0],b=cut(p.q_sv)[0];return a||b?[a||b,b||a]:null}
function sec(k){return SEC.filter(function(s){return s[0]===k})[0]||SEC[0]}
function fa(){return document.documentElement.lang!=="sv"}
function T(a,b){return fa()?a:b}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function num(n){return fa()?String(n).replace(/\d/g,function(d){return"۰۱۲۳۴۵۶۷۸۹"[d]}):String(n)}
function en(s){return String(s).replace(/[۰-۹]/g,function(d){return"۰۱۲۳۴۵۶۷۸۹".indexOf(d)}).replace(/[٠-٩]/g,function(d){return"٠١٢٣٤٥٦٧٨٩".indexOf(d)})}
function get(k){try{return localStorage.getItem(k)||""}catch(e){return MEM[k]||""}}
var MEM={};function set(k,v){MEM[k]=v;try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}
function tok(){var t=get("hp-tok");if(!/^[A-Za-z0-9]{16,64}$/.test(t)){var c="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",a=new Uint32Array(24);crypto.getRandomValues(a);t="";for(var i=0;i<24;i++)t+=c[a[i]%c.length];set("hp-tok",t)}return t}
function when(ms){return new Intl.DateTimeFormat(fa()?"fa-IR-u-ca-gregory":"sv-SE",{timeZone:"Europe/Stockholm",weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}).format(ms)}

/* ---------- حالت نمونه ---------- */
var D=864e5;
function seed(){var n=Date.now();return[
 {id:"n1",section:"volleyball",q_fa:"نمونه: تمرین والیبال کدام روز باشد؟",q_sv:"Exempel: Vilken dag ska vi träna volleyboll?",opts:[["سه‌شنبه عصر","Tisdag kväll"],["چهارشنبه عصر","Onsdag kväll"],["شنبه پیش از ظهر","Lördag förmiddag"]],multi:true,named:true,closes:n+6*D,v:{a:{n:"نمونه: سارا",c:[0,2]},b:{n:"نمونه: رضا",c:[2]},c:{n:"نمونه: نسرین",c:[1,2]},d:{n:"نمونه: کاوه",c:[0]}}},
 {id:"n2",section:"pingpong",q_fa:"نمونه: یک مسابقهٔ دوستانهٔ پینگ‌پنگ بگذاریم؟",q_sv:"Exempel: Ska vi ordna en vänskapsturnering i bordtennis?",opts:[["آری","Ja"],["نه","Nej"],["فرقی نمی‌کند","Spelar ingen roll"]],multi:false,named:false,closes:n+3*D,v:{a:{c:[0]},b:{c:[0]},c:{c:[2]},d:{c:[0]},e:{c:[1]}}},
 {id:"n3",section:"all",q_fa:"نمونه: گردش بهاری انجمن کجا باشد؟",q_sv:"Exempel: Vart ska vårens utflykt gå?",opts:[["اوپسالا","Uppsala"],["سیگتونا","Sigtuna"],["ماریه‌فرد","Mariefred"]],multi:false,named:false,closes:n-2*D,v:{a:{c:[1]},b:{c:[1]},c:{c:[2]},d:{c:[0]},e:{c:[1]},f:{c:[2]}}}]}
function load(){try{var x=JSON.parse(get("hp-demo"));if(Array.isArray(x))return x}catch(e){}return seed()}
function demo(o){var P=load(),t=tok(),p=P.filter(function(x){return x.id===o.id})[0];function save(){set("hp-demo",JSON.stringify(P))}
 if(o.kind==="hpcode")return Promise.resolve({ok:en(o.code).trim()===DEMO_CODE});
 if(o.kind==="hpvote"){if(!p)return Promise.resolve({error:"gone"});if(p.closes<=Date.now())return Promise.resolve({error:"closed"});p.v[t]={n:o.name,c:o.choice};save()}
 if(o.kind==="hpnew"){P.unshift({id:"p"+Date.now(),section:o.poll.section,q_fa:o.poll.q_fa,q_sv:o.poll.q_sv,opts:o.poll.opts,multi:o.poll.multi,named:o.poll.named,closes:o.poll.closes,v:{}});save()}
 if(o.kind==="hpend"&&p){p.closes=Date.now();save()}
 if(o.kind==="hpdel"){P=P.filter(function(x){return x.id!==o.id});save()}
 return Promise.resolve({ok:true,polls:P.map(function(x){var ks=Object.keys(x.v),me=x.v[t],end=x.closes<=Date.now(),see=!!me||end||o.admin;
  var r={id:x.id,section:x.section,q_fa:x.q_fa,q_sv:x.q_sv,opts:x.opts,multi:x.multi,named:x.named,closes:x.closes,total:ks.length,mine:me?me.c:null};
  if(see){r.counts=x.opts.map(function(_,i){return ks.filter(function(k){return x.v[k].c.indexOf(i)>=0}).length});
   if(x.named)r.names=x.opts.map(function(_,i){return ks.filter(function(k){return x.v[k].c.indexOf(i)>=0}).map(function(k){return x.v[k].n})})}
  return r})})}

/* ---------- گوگل شیت ---------- */
function live(url){var f=function(o){var q={};for(var k in o)if(k!=="admin")q[k]=o[k];if(o.admin)q.pass=o.admin.pass;
  return fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(q)}).then(function(r){return r.json()}).then(function(r){if(r&&r.polls&&!o.admin)set("hp-cache",JSON.stringify(r.polls));return r})};
 f.cache=function(){try{var x=JSON.parse(get("hp-cache"));return Array.isArray(x)?x:null}catch(e){return null}};return f}

function mount(root,opt){opt=opt||{};
 var api=opt.api||demo,S={polls:api.cache?api.cache():null,tab:opt.section||"",edit:{},pick:{},msg:{},admin:null,form:false,fd:null},uid="h"+Math.random().toString(36).slice(2,7);
 root.classList.add("hp");
 function call(o,id,done){o.token=tok();o.code=get("hp-code");o.admin=S.admin||undefined;
  return api(o).then(function(r){if(r&&r.polls){S.polls=r.polls;S.msg.top=""}else if(o.kind==="hp"&&r&&r.error==="auth"&&opt.onAuth)opt.onAuth();else if(!done)S.msg[id||"top"]=T("انجام نشد؛ دوباره امتحان کنید.","Det gick inte; försök igen.");done&&done(r||{});if(o.kind==="hp"&&busy())return;draw()},function(){S.msg[id||"top"]=T("اتصال برقرار نشد؛ دوباره امتحان کنید.","Ingen anslutning; försök igen.");draw()})}
 /* تازه شدن خودکار نباید فرم نیمه‌پر را پاک کند */
 function busy(){var a=document.activeElement;return S.form||(a&&root.contains(a)&&/^(INPUT|SELECT)$/.test(a.tagName))}
 function q(p){var a=cut(p.q_fa)[1],b=cut(p.q_sv)[1];return fa()?(a||b):(b||a)}
 function ot(o){return fa()?(o[0]||o[1]):(o[1]||o[0])}
 function card(p){var hd=head(p),s=hd?[p.section,hd[0],hd[1],CC]:sec(p.section),end=p.closes<=Date.now(),voted=!!p.mine,ask=!end&&(!voted||S.edit[p.id]),m=S.msg[p.id],h='<article class="hp-card" data-id="'+esc(p.id)+'" style="--c:'+s[3]+'"><div class="hp-head"><span class="hp-tag sec">'+esc(T(s[1],s[2]))+'</span><span class="hp-tag">'+(p.named?T("رأی با نام","Öppen röstning"):T("رأی بی‌نام","Anonym röstning"))+'</span>'+(end?'<span class="hp-tag">'+T("پایان‌یافته","Avslutad")+'</span>':"")+'</div><h3 id="'+uid+p.id+'">'+esc(q(p))+'</h3>'+
  '<p class="hp-sub">'+(end?T("پایان: ","Avslutades: "):T("مهلت رأی: ","Rösta senast: "))+esc(when(p.closes))+(p.total?T("، "," · ")+num(p.total)+T(" نفر رأی داده‌اند"," har röstat"):"")+'</p>';
  if(ask){var pk=S.pick[p.id]||p.mine||[];
   h+='<form class="hp-vf"><fieldset class="hp-opts" aria-labelledby="'+uid+p.id+'">'+p.opts.map(function(o,i){return '<label class="hp-opt"><input type="'+(p.multi?"checkbox":"radio")+'" name="'+uid+p.id+'o" value="'+i+'"'+(pk.indexOf(i)>=0?" checked":"")+'><span>'+esc(ot(o))+'</span></label>'}).join("")+'</fieldset>'+
    (p.multi?'<p class="hp-sub" style="margin:8px 0 0">'+T("می‌توانید چند گزینه را انتخاب کنید.","Du kan välja flera alternativ.")+'</p>':"");
   var nc=!get("hp-code"),nn=p.named&&(!get("hp-name")||S.edit.name);
   if(nc||nn)h+='<div class="hp-f">'+(nc?'<label>'+T("کد هموندان","Medlemskod")+'<input name="code" autocomplete="off" autocapitalize="off" required><small class="hp-hint">'+(opt.api?T("کد را از گروه تلگرام انجمن بگیرید؛ فقط یک بار لازم است.","Koden finns i föreningens Telegramgrupp och behövs bara en gång."):T("کد آزمایشی: 1234","Testkod: 1234"))+'</small></label>':"")+(nn?'<label>'+T("نام شما (دیگران آن را کنار رأی‌تان می‌بینند)","Ditt namn (visas bredvid din röst)")+'<input name="nm" maxlength="40" autocomplete="name" required></label>':"")+'</div>';
   else if(p.named)h+='<p class="hp-sub" style="margin:10px 0 0">'+T("رأی با این نام ثبت می‌شود: ","Du röstar som: ")+'<b>'+esc(get("hp-name"))+'</b></p>';
   h+='<div class="hp-row"><button class="hp-btn" type="submit">'+(voted?T("ثبت رأی تازه","Ändra rösten"):T("رأی می‌دهم","Rösta"))+'</button>'+(voted?'<button type="button" class="hp-lite" data-a="back">'+T("رأی قبلی بماند","Behåll min röst")+'</button>':"")+'</div></form>'}
  if(p.counts&&(!ask||S.admin)){h+='<ul class="hp-res"'+(ask?' style="margin-top:14px"':"")+'>'+p.opts.map(function(o,i){var c=p.counts[i],w=p.total?Math.round(c*100/p.total):0,me=voted&&p.mine.indexOf(i)>=0,ns=p.names&&p.names[i];
    return '<li><div class="hp-rl"><span>'+esc(ot(o))+(me?' <span class="hp-mine">('+T("رأی شما","din röst")+')</span>':"")+'</span><span>'+num(c)+T(" رأی، "," röster, ")+num(w)+T("٪"," %")+'</span></div><div class="hp-bar" aria-hidden="true"><i style="width:'+w+'%"></i></div>'+(ns&&ns.length?'<p class="hp-names">'+esc(ns.join(T("، ",", ")))+'</p>':"")+'</li>'}).join("")+'</ul>'+
    (!end&&voted&&!ask?'<div class="hp-row"><button type="button" class="hp-lite" data-a="edit">'+T("رأی‌ام را عوض کنم","Ändra min röst")+'</button></div>':"")}
  if(m)h+='<p class="hp-msg" role="alert">'+esc(m)+'</p>';
  if(S.admin&&may(p.section))h+='<div class="hp-manage">'+(end?"":'<button type="button" class="hp-lite" data-a="end">'+T("پایان دادن به همه‌پرسی","Avsluta nu")+'</button>')+'<button type="button" class="hp-lite bad" data-a="del">'+T("پاک کردن","Ta bort")+'</button></div>';
  return h+'</article>'}
 function may(k){if(!S.admin)return true;var a=S.admin.sections||[];return a.indexOf("*")>=0||a.indexOf(k)>=0||(/^(pingpong|volleyball|badminton)$/.test(k)&&a.indexOf("sport")>=0)}
 function form(){var f=S.fd,d=SEC.filter(function(s){return may(s[0])});
  return '<form class="hp-box hp-new" novalidate><h2>'+T("همه‌پرسی تازه","Ny omröstning")+'</h2><div class="hp-f">'+
   /* بخش: متن آزاد؛ دکمه‌ها فقط برای پر کردن سریع‌اند */
   '<div class="hp-two"><label>'+T("برای کدام بخش؟ (هر چه می‌خواهید بنویسید)","För vad? (skriv vad du vill)")+'<input name="t_fa" dir="auto" maxlength="40" autocomplete="off" placeholder="'+T("مثلاً گردش علمی، پیک‌نیک، والیبال","t.ex. Utflykt, Picknick, Volleyboll")+'" value="'+esc(f.t_fa)+'"></label><label>'+T("همان به سوئدی (دلخواه)","Samma på svenska (valfritt)")+'<input name="t_sv" dir="ltr" lang="sv" maxlength="40" autocomplete="off" placeholder="t.ex. Studieutflykt" value="'+esc(f.t_sv)+'"></label></div>'+
   '<div><span class="hp-hint">'+T("یا یکی را بزنید تا خودش نوشته شود:","Eller tryck för att fylla i:")+'</span><div class="hp-quick">'+d.map(function(s){return '<button type="button" data-q="'+s[0]+'">'+esc(T(s[1],s[2]))+'</button>'}).join("")+'</div></div>'+
   '<div class="hp-two"><label>'+T("پرسش به فارسی","Fråga på persiska")+'<input name="q_fa" dir="rtl" maxlength="150" value="'+esc(f.q_fa)+'"></label><label>'+T("پرسش به سوئدی (دلخواه)","Fråga på svenska (valfritt)")+'<input name="q_sv" dir="ltr" lang="sv" maxlength="150" value="'+esc(f.q_sv)+'"></label></div>'+
   '<div><span class="lb">'+T("گزینه‌ها","Alternativ")+'</span>'+f.opts.map(function(o,i){return '<div class="hp-oi"><div class="hp-two" style="flex:1"><input data-o="'+i+'" data-l="0" dir="rtl" maxlength="120" placeholder="'+T("گزینهٔ ","Alternativ ")+num(i+1)+'" aria-label="'+T("گزینهٔ ","Alternativ ")+num(i+1)+T(" به فارسی"," på persiska")+'" value="'+esc(o[0])+'"><input data-o="'+i+'" data-l="1" dir="ltr" lang="sv" maxlength="120" placeholder="Svenska" aria-label="'+T("گزینهٔ ","Alternativ ")+num(i+1)+T(" به سوئدی"," på svenska")+'" value="'+esc(o[1])+'"></div>'+(f.opts.length>2?'<button type="button" data-rm="'+i+'" aria-label="'+T("برداشتن گزینهٔ ","Ta bort alternativ ")+num(i+1)+'">×</button>':"")+'</div>'}).join("")+
   (f.opts.length<8?'<button type="button" class="hp-lite" data-a="add">'+T("افزودن گزینه","Lägg till alternativ")+'</button>':"")+'</div>'+
   '<div class="hp-two"><label>'+T("روز پایان","Sista dag")+'<input type="date" name="day" value="'+esc(f.day)+'"></label><label>'+T("ساعت پایان","Klockslag")+'<input type="time" name="time" value="'+esc(f.time)+'"></label></div>'+
   '<div><span class="lb">'+T("نمایش رأی‌ها","Röster")+'</span><div class="hp-ch"><label><input type="radio" name="named" value="0"'+(f.named?"":" checked")+'>'+T("بی‌نام","Anonyma")+'</label><label><input type="radio" name="named" value="1"'+(f.named?" checked":"")+'>'+T("با نام","Med namn")+'</label></div></div>'+
   '<div class="hp-ch"><label><input type="checkbox" name="multi"'+(f.multi?" checked":"")+'>'+T("هر کس بتواند چند گزینه را انتخاب کند","Flera val tillåtna")+'</label></div></div>'+
   (S.msg.form?'<p class="hp-msg" role="alert">'+esc(S.msg.form)+'</p>':"")+
   '<div class="hp-row"><button class="hp-btn" type="submit">'+T("گذاشتن در سایت","Publicera")+'</button><button type="button" class="hp-lite" data-a="cancel">'+T("بازگشت","Avbryt")+'</button></div></form>'}
 /* متن آزاد → بخش سایت: نام دقیق بخش، یا نام بخش درون متن («پیک‌نیک والیبال»)، وگرنه نخستین بخش مجاز */
 function norm(x){return String(x||"").replace(/[\u200c\s]+/g,"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/هٔ|ۀ/g,"ه").toLowerCase()}
 function where(a,b){var w=[norm(a),norm(b)].filter(Boolean),ex=SEC.filter(function(s){return w.some(function(x){return x===norm(s[1])||x===norm(s[2])})})[0];
  if(ex&&w.every(function(x){return x===norm(ex[1])||x===norm(ex[2])}))return{k:ex[0],plain:true};
  var ok=SEC.filter(function(s){return may(s[0])}),inn=ok.filter(function(s){return w.some(function(x){return x.indexOf(norm(s[1]))>=0||x.indexOf(norm(s[2]))>=0})})[0];
  return{k:(inn||ok[0])[0],plain:false}}
 function keep(){var f=root.querySelector(".hp-new");if(!f)return;var d=S.fd,e=f.elements;d.t_fa=e.t_fa.value;d.t_sv=e.t_sv.value;d.q_fa=e.q_fa.value;d.q_sv=e.q_sv.value;d.day=e.day.value;d.time=e.time.value;d.named=e.named.value==="1";d.multi=e.multi.checked;f.querySelectorAll("[data-o]").forEach(function(i){d.opts[+i.dataset.o][+i.dataset.l]=i.value})}
 function draw(){var h="",P=S.polls,own=[];(P||[]).forEach(function(p){var t=head(p);if(t&&!own.some(function(x){return x[0]===t[0]}))own.push(t)});if(S.tab.indexOf("t:")===0&&!own.some(function(x){return"t:"+x[0]===S.tab}))S.tab="";
  if(!opt.section)h+='<div class="hp-tabs" role="group" aria-label="'+T("بخش‌ها","Delar")+'"><button type="button" data-t="" aria-pressed="'+!S.tab+'" style="--c:#16304a">'+T("همه","Alla")+'</button>'+SEC.map(function(s){return '<button type="button" data-t="'+s[0]+'" aria-pressed="'+(S.tab===s[0])+'" style="--c:color-mix(in srgb,'+s[3]+' 82%,#000)">'+esc(T(s[1],s[2]))+'</button>'}).join("")+own.map(function(t){return '<button type="button" data-t="t:'+esc(t[0])+'" aria-pressed="'+(S.tab==="t:"+t[0])+'" style="--c:'+CC+'">'+esc(T(t[0],t[1]))+'</button>'}).join("")+'</div>';
  if(S.admin&&SEC.some(function(s){return may(s[0])}))h+=S.form?form():'<div class="hp-box"><h2>'+T("بخش سرگروه","För ansvariga")+'</h2><p class="hp-sub">'+T("همه‌پرسی تازه بسازید یا همه‌پرسی‌های پایین را ببندید و پاک کنید.","Skapa en ny omröstning eller avsluta och ta bort dem nedan.")+'</p><button type="button" class="hp-btn" data-a="new">'+T("همه‌پرسی تازه","Ny omröstning")+'</button>'+(S.msg.done?'<p class="hp-msg ok" role="status">'+esc(S.msg.done)+'</p>':"")+'</div>';
  if(S.msg.top)h+='<p class="hp-msg" role="alert">'+esc(S.msg.top)+'</p>';
  if(!P&&S.msg.top);else if(!P)h+='<p class="hp-empty">'+T("در حال بارگذاری…","Laddar…")+'</p>';
  else{var L=P.filter(function(p){return !S.tab||(S.tab.indexOf("t:")===0?(head(p)||[])[0]===S.tab.slice(2):p.section===S.tab)}),n=Date.now();L.sort(function(a,b){var x=a.closes<=n,y=b.closes<=n;return x-y||(x?b.closes-a.closes:a.closes-b.closes)});
   h+=L.length?L.map(card).join(""):'<p class="hp-empty">'+T("اکنون همه‌پرسی‌ای در این بخش نیست.","Just nu finns ingen omröstning här.")+'</p>'}
  if(opt.quiet)h=P&&L&&L.length?'<h2 class="hp-sec">'+T("همه‌پرسی","Omröstning")+'</h2>'+L.map(card).join(""):"";
  var tb=root.querySelector(".hp-tabs"),sx=tb?tb.scrollLeft:0;root.innerHTML=h;tb=root.querySelector(".hp-tabs");if(tb)tb.scrollLeft=sx}
 root.addEventListener("submit",function(e){e.preventDefault();var f=e.target;
  if(f.classList.contains("hp-new")){keep();var d=S.fd,o=d.opts.map(function(x){return[x[0].trim(),x[1].trim()]}).filter(function(x){return x[0]||x[1]}),c=Date.parse(d.day+"T"+(d.time||"20:00"));
   var wh=where(d.t_fa,d.t_sv);S.msg.form=!(d.t_fa.trim()||d.t_sv.trim())?T("بنویسید همه‌پرسی برای کدام بخش است.","Skriv vad omröstningen gäller."):!may(wh.k)?T("شما برای این بخش اجازه ندارید.","Du har inte behörighet för den delen."):!(d.q_fa.trim()||d.q_sv.trim())?T("پرسش را بنویسید.","Skriv en fråga."):o.length<2?T("دست‌کم دو گزینه بنویسید.","Skriv minst två alternativ."):!(c>Date.now())?T("روز و ساعت پایان باید در آینده باشد.","Sluttiden måste ligga i framtiden."):"";
   if(S.msg.form)return draw();
   var sb=f.querySelector("[type=submit]");sb.disabled=true;sb.textContent=T("در حال ثبت…","Sparar…");
   return call({kind:"hpnew",poll:{section:wh.k,q_fa:join(wh.plain?"":d.t_fa,d.q_fa),q_sv:join(wh.plain?"":d.t_sv,d.q_sv),opts:o,multi:d.multi,named:d.named,closes:c}},"form",function(r){if(r.ok){S.form=false;if(!opt.section)S.tab="";S.msg.done=T("همه‌پرسی در سایت گذاشته شد.","Omröstningen är publicerad.")}else S.msg.form=r.error==="auth"?T("گذرواژه پذیرفته نشد؛ خارج شوید و دوباره وارد شوید.","Lösenordet godtogs inte; logga ut och in igen."):r.error==="forbidden"?T("شما برای این بخش اجازه ندارید.","Du har inte behörighet för den delen."):T("ذخیره نشد؛ دوباره امتحان کنید.","Kunde inte spara; försök igen.")})}
  var id=f.closest(".hp-card").dataset.id,p=S.polls.filter(function(x){return x.id===id})[0],ch=Array.prototype.filter.call(f.querySelectorAll(".hp-opt input"),function(i){return i.checked}).map(function(i){return+i.value});
  S.pick[id]=ch;S.msg[id]="";if(!ch.length){S.msg[id]=T("یک گزینه را انتخاب کنید.","Välj ett alternativ.");return draw()}
  var ci=f.elements.code,ni=f.elements.nm;if(ni){var v=ni.value.replace(/\s+/g," ").trim();if(!v)return;set("hp-name",v)}
  var vb=f.querySelector("[type=submit]");vb.disabled=true;vb.textContent=T("در حال ثبت…","Sparar…");
  function vote(){return call({kind:"hpvote",id:id,choice:ch,name:p.named?get("hp-name"):""},id,function(r){if(r.ok){delete S.edit[id];delete S.pick[id]}else{if(r.error==="code")set("hp-code","");S.msg[id]=r.error==="closed"?T("مهلت این همه‌پرسی تمام شده است.","Omröstningen är avslutad."):r.error==="code"?T("کد هموندان عوض شده است؛ کد تازه را بنویسید.","Medlemskoden har ändrats; skriv den nya."):T("رأی ثبت نشد؛ دوباره امتحان کنید.","Rösten sparades inte; försök igen.")}})}
  if(ci)api({kind:"hpcode",code:ci.value}).then(function(r){if(r&&r.ok){set("hp-code",en(ci.value).trim());vote()}else{S.msg[id]=T("کد درست نیست.","Fel kod.");draw()}},function(){S.msg[id]=T("اتصال برقرار نشد؛ دوباره امتحان کنید.","Ingen anslutning; försök igen.");draw()});
  else vote()});
 root.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var c=b.closest(".hp-card"),id=c&&c.dataset.id,a=b.dataset.a;
  if(b.dataset.t!==undefined){keep();S.tab=b.dataset.t;draw()}
  else if(b.dataset.q){var qs=sec(b.dataset.q),qf=b.closest("form").elements;qf.t_fa.value=qs[1];qf.t_sv.value=qs[2];keep()}
  else if(b.dataset.rm){keep();S.fd.opts.splice(+b.dataset.rm,1);draw()}
  else if(a==="add"){keep();S.fd.opts.push(["",""]);draw();var i=root.querySelectorAll('.hp-new [data-l="0"]');i[i.length-1].focus()}
  else if(a==="new"){var t=new Date(Date.now()+7*D),z=function(x){return String(x).padStart(2,"0")},m=S.tab&&S.tab.indexOf("t:")!==0&&may(S.tab)?sec(S.tab):["","",""];S.fd={t_fa:m[1],t_sv:m[2],q_fa:"",q_sv:"",opts:[["",""],["",""]],day:t.getFullYear()+"-"+z(t.getMonth()+1)+"-"+z(t.getDate()),time:"20:00",named:false,multi:false};S.msg.form=S.msg.done="";S.form=true;draw();root.querySelector(".hp-new [name=t_fa]").focus()}
  else if(a==="cancel"){S.form=false;draw()}
  else if(a==="edit"){S.edit[id]=1;S.msg[id]="";draw()}
  else if(a==="back"){delete S.edit[id];delete S.pick[id];draw()}
  else if(a==="end"&&confirm(T("این همه‌پرسی پایان یابد؟ پس از آن کسی نمی‌تواند رأی بدهد.","Avsluta omröstningen? Därefter kan ingen rösta.")))call({kind:"hpend",id:id},id)
  else if(a==="del"&&confirm(T("این همه‌پرسی با همهٔ رأی‌هایش پاک شود؟","Ta bort omröstningen med alla röster?")))call({kind:"hpdel",id:id},id)});
 root.addEventListener("change",function(e){var c=e.target.closest(".hp-vf");if(c){var k=c.closest(".hp-card").dataset.id;S.pick[k]=Array.prototype.filter.call(c.querySelectorAll(".hp-opt input"),function(i){return i.checked}).map(function(i){return+i.value})}});
 draw();call({kind:"hp"});
 return{redraw:function(){keep();draw()},reload:function(){if(!busy())return call({kind:"hp"})},admin:function(a){S.admin=a;S.form=false;call({kind:"hp"})}}}
window.Hamepors={mount:mount,live:live,sections:SEC,demoCode:DEMO_CODE,resetDemo:function(){["hp-demo","hp-code","hp-name","hp-tok"].forEach(function(k){set(k,"")})}};
})();
