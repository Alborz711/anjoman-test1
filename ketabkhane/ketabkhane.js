/* کتابخانهٔ در گردش. اگر window.KB_API پر باشد از گوگل شیت می‌خواند (پشت صحنه: ketabkhane-apps-script.gs)، وگرنه پیش‌نمایش با کتاب‌های نمونه است */
(function(){
"use strict";
var API=window.KB_API||"";
var D=864e5,DAYS=30,MAX=2,KEY="kb-demo2",WHO=["رضا","نسرین","سارا","مینا"],ADM="مینا",root=document.getElementById("kb");
var S={me:WHO[0],view:"how",step:0,f:"",q:"",msg:{},done:"",fd:{},bad:""};
function seed(){var n=Date.now();return[
 {id:1,t:"بوف کور",a:"صادق هدایت",l:"fa",o:"نسرین",q:[],rv:[["کاوه","کوتاه است، ولی تا چند روز رهایم نکرد."]],rd:["کاوه"]},
 {id:2,t:"سووشون",a:"سیمین دانشور",l:"fa",o:"سارا",q:["نسرین"],rv:[],rd:[]},
 {id:3,t:"En man som heter Ove",a:"Fredrik Backman",l:"sv",o:"کاوه",nt:"سوئدی‌اش روان است؛ برای تمرین زبان خوب است.",q:[],rv:[],rd:[]},
 {id:4,t:"دایی جان ناپلئون",a:"ایرج پزشکزاد",l:"fa",o:"رضا",q:["سارا"],rv:[],rd:[]},
 {id:5,t:"ماهی سیاه کوچولو",a:"صمد بهرنگی",l:"fa",k:1,o:"نسرین",q:[],rv:[],rd:[]},
 {id:6,t:"چشم‌هایش",a:"بزرگ علوی",l:"fa",o:"رضا",loan:{to:"نسرین",due:n+12*D},q:[],rv:[],rd:["نسرین"]},
 {id:7,t:"Pippi Långstrump",a:"Astrid Lindgren",l:"sv",k:1,o:"سارا",loan:{to:"رضا",due:n+4*D},q:[],rv:[],rd:["رضا"]},
 {id:8,t:"Utvandrarna",a:"Vilhelm Moberg",l:"sv",o:"نسرین",loan:{to:"کاوه",due:n-3*D},q:[],rv:[],rd:["کاوه"]},
 {id:9,t:"کلیدر، جلد یکم",a:"محمود دولت‌آبادی",l:"fa",o:"کاوه",q:[],rv:[],rd:[]}]}
var B;if(API)B=[];else{try{B=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!Array.isArray(B))B=seed()}
/* ---------- حالت واقعی ---------- */
var K="",AD=null,MEM=[],TGOK=false,TGURL="",LF={},LN=false,LE="",BUSY=false,LOADED=false,POLL=0;
if(API){S.me="";ADM="\u0001";try{K=localStorage.getItem("kb-key")||""}catch(e){}try{AD=JSON.parse(sessionStorage.getItem("adm")||"null")}catch(e){}}
function post(o){if(K)o.key=K;if(AD)o.pass=AD.pass;return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function setKey(k){K=k;try{k?localStorage.setItem("kb-key",k):localStorage.removeItem("kb-key")}catch(e){}}
function take(r){if(!r||!r.books)return false;B=r.books;S.me=r.me;TGOK=r.tg;TGON=r.on;MEM=r.members||[];LOADED=true;if(!r.me&&!MEM.length&&K)setKey("");return true}
function load(){if(!API||(!K&&!AD))return Promise.resolve();return post({kind:"kb"}).then(function(r){if(r&&r.error==="auth"){AD=null;try{sessionStorage.removeItem("adm")}catch(e){}return load()}if(r&&r.error==="key"){setKey("");S.me="";if(S.view!=="how")S.view="in"}else if(!take(r))throw 0;S.net="";if(!typing())draw()}).catch(function(){S.net=T("اتصال برقرار نشد؛ کمی بعد دوباره امتحان کنید.","Ingen anslutning; försök igen om en stund.");if(!typing())draw()})}
function typing(){var a=document.activeElement;return BUSY||!AU.paused||(a&&root.contains(a)&&/^(INPUT|SELECT)$/.test(a.tagName))}
function send(o,id){BUSY=true;return post(o).then(function(r){BUSY=false;if(!take(r)){S.done="";S.msg={};S.bad="";var t=r&&r.error==="max"?T("شما اکنون ۲ کتاب دارید یا در نوبتشان هستید. اول یکی را پس بدهید.","Du har redan 2 böcker eller köplatser."):r&&r.error==="key"?T("دوباره وارد شوید.","Logga in igen."):T("وضعیت کتاب در این میان عوض شده بود. فهرست تازه شد.","Boken hade ändrats. Listan är uppdaterad.");if(id)S.msg[id]=[t];else S.net=t;draw();return load()}draw()},function(){BUSY=false;S.done="";S.msg={};S.net=T("ثبت نشد؛ اینترنت را نگاه کنید و دوباره امتحان کنید.","Kunde inte spara; försök igen.");draw();load()})}
function tgcheck(){if(!API||!K)return Promise.resolve();return post({kind:"kbtg"}).then(function(r){if(!r||!r.ok)return;if(r.url)TGURL=r.url;if(r.tg&&!TGOK){TGOK=true;POLL=0;load()}})}
function login(){var f=S.view==="in"?LF:{};return '<form class="hp-box" id="lg" novalidate style="--c:#2a8c8c"><h2>'+T("ورود به کتابخانه","Logga in")+'</h2><p class="hp-sub">'+T("فقط یک بار در هر گوشی لازم است.","Behövs bara en gång per enhet.")+'</p><div class="hp-f"><label>'+T("کد هموندان","Medlemskod")+'<input name="code" inputmode="numeric" autocomplete="off" value="'+esc(f.code)+'"><small class="hp-hint">'+T("همان کد همه‌پرسی؛ آن را از گروه تلگرام انجمن بگیرید.","Samma kod som i omröstningen; finns i Telegramgruppen.")+'</small></label><label>'+T("نام و نام خانوادگی","För- och efternamn")+'<input name="name" maxlength="40" autocomplete="name" value="'+esc(f.name)+'"></label><label>'+T("رمز چهاررقمی دلخواه","Valfri fyrsiffrig kod")+'<input name="pin" inputmode="numeric" maxlength="4" autocomplete="off" class="pin" value="'+esc(f.pin)+'"><small class="hp-hint">'+T("خودتان بسازید و به یاد بسپارید. رمز بانک یا گوشی‌تان را ننویسید.","Hitta på en egen. Använd inte bankkortets eller mobilens kod.")+'</small></label></div>'+(LE?'<p class="hp-msg" role="alert">'+esc(LE)+'</p>':"")+'<div class="hp-row"><button class="hp-btn" type="submit"'+(BUSY?" disabled":"")+'>'+(LN?T("بله، تازه‌واردم؛ مرا ثبت کن","Ja, jag är ny; registrera mig"):BUSY?T("در حال ورود…","Loggar in…"):T("ورود","Logga in"))+'</button></div></form>'}
function dologin(f){var e=f.elements;LF={code:e.code.value,name:e.name.value,pin:e.pin.value};BUSY=true;LE="";var c=LN;draw();post({kind:"kblogin",code:LF.code,name:LF.name,pin:LF.pin,create:c}).then(function(r){BUSY=false;LN=false;if(r&&r.ok&&r.key){setKey(r.key);take(r);LF={};S.view="all";S.net="";draw();tgcheck().then(function(){if(!typing())draw()});return}
 var x=r&&r.error;LN=x==="new";LE=x==="code"?T("کد هموندان درست نیست.","Fel medlemskod."):x==="name"?T("نام را بنویسید.","Skriv ditt namn."):x==="pin"?T("رمز باید چهار رقم باشد.","Koden ska ha fyra siffror."):x==="badpin"?T("این نام ثبت شده است، ولی رمز درست نیست. اگر نام شخص دیگری است، نام کامل‌تری بنویسید. اگر رمز را فراموش کرده‌اید، به مسئول کتابخانه بگویید.","Namnet finns redan men koden stämmer inte. Har du glömt den, kontakta den ansvarige."):x==="wait"?T("چند بار رمز نادرست نوشته شد. یک ربع دیگر امتحان کنید.","För många försök. Vänta en kvart."):x==="new"?T("کسی با این نام ثبت نشده است. اگر بار اول شماست، دکمهٔ پایین را بزنید. اگر پیش‌تر ثبت کرده‌اید، نام را درست کنید.","Namnet finns inte. Är det första gången? Tryck på knappen. Annars rätta namnet."):T("انجام نشد؛ دوباره امتحان کنید.","Det gick inte; försök igen.");draw()},function(){BUSY=false;LE=T("اتصال برقرار نشد؛ دوباره امتحان کنید.","Ingen anslutning; försök igen.");draw()})}
function bar(){if(!S.me)return"";return '<div class="mebar"><span><b>'+esc(S.me)+'</b></span>'+(TGOK?'<span class="st free" style="margin:0">'+T("تلگرام وصل است","Telegram är kopplat")+'</span>':TGURL?'<a class="tgb" href="'+esc(TGURL)+'" target="_blank" rel="noopener">'+T("وصل کردن تلگرام","Koppla Telegram")+'</a>':"")+'<button type="button" class="hp-lite" data-out="1">'+T("خروج","Logga ut")+'</button></div>'+(TGOK||!TGURL?"":'<p class="hp-sub" style="margin:-4px 2px 12px">'+T("ربات باز می‌شود؛ Start را بزنید و به سایت برگردید. بعد از آن هر خبر کتاب‌هایتان به تلگرام می‌آید.","Boten öppnas; tryck på Start och kom tillbaka hit.")+'</p>')}
function save(){if(API)return;try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
function fa(){return document.documentElement.lang!=="sv"}
function T(a,b){return fa()?a:b}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function num(n){return fa()?String(n).replace(/\d/g,function(d){return"۰۱۲۳۴۵۶۷۸۹"[d]}):String(n)}
function day(ms){return new Intl.DateTimeFormat(fa()?"fa-IR-u-ca-gregory":"sv-SE",{timeZone:"Europe/Stockholm",day:"numeric",month:"long"}).format(ms)}
function norm(x){return String(x||"").replace(/[\u200c\s]+/g,"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[أإآ]/g,"ا").toLowerCase()}
/* ---------- خلاصهٔ صوتی ---------- نام کتاب و نویسنده هر دو باید بخوانند تا کتاب هم‌نام اشتباه وصل نشود */
function key(x){return norm(x).replace(/[۰-۹]/g,function(d){return"۰۱۲۳۴۵۶۷۸۹".indexOf(d)}).replace(/هٔ|ۀ/g,"ه")}
function seda(t,a){var k=key(String(t||"").split(/[،,:(]/)[0]),w=key(a);if(!k||!w)return null;return(window.KB_SEDA||[]).filter(function(x){return x[2].split("|").some(function(n){return key(n)===k})&&x[3].split("|").some(function(n){return w.indexOf(key(n))>=0})})[0]||null}
var AU=new Audio(),NOW="";AU.preload="none";
function mmss(n){n=Math.floor(n||0);return num(Math.floor(n/60)+":"+String(n%60).padStart(2,"0"))}
var PL='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',PA='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
function player(b){var x=seda(b.t,b.a);if(!x)return"";var on=NOW===x[0],go=on&&!AU.paused,at=on?AU.currentTime:0;
 return '<div class="au'+(on?" on":"")+'" data-au="'+x[0]+'"><button type="button" class="ab" aria-label="'+(go?T("ایست","Pausa"):T("شنیدن خلاصه","Lyssna på sammanfattningen"))+'">'+(go?PA:PL)+'</button><div><b>'+T("خلاصه را بشنوید","Lyssna (på persiska)")+'</b><input type="range" min="0" max="'+x[1]+'" value="'+at+'" step="1" dir="ltr" aria-label="'+T("جای پخش","Position")+'"></div><span class="tm">'+mmss(on?at:x[1])+'</span></div>'}
function sync(){root.querySelectorAll(".au").forEach(function(d){var on=d.dataset.au===NOW,go=on&&!AU.paused;d.classList.toggle("on",on);d.querySelector(".ab").innerHTML=go?PA:PL;d.querySelector(".ab").setAttribute("aria-label",go?T("ایست","Pausa"):T("شنیدن خلاصه","Lyssna på sammanfattningen"));if(on){d.querySelector("input").value=AU.currentTime;d.querySelector(".tm").textContent=mmss(AU.currentTime)}})}
["play","pause","timeupdate"].forEach(function(e){AU.addEventListener(e,sync)});AU.addEventListener("ended",function(){NOW="";draw()});
function start(f,at){if(NOW!==f){NOW=f;AU.src="../avaname/"+f+".mp3"}if(at!==undefined)AU.currentTime=at;var p=AU.play();if(p)p.catch(function(){NOW="";draw()})}
function busy(w){return B.filter(function(b){return(b.loan&&b.loan.to===w)||b.q.indexOf(w)>=0}).length}
var TGON=["رضا","نسرین","سارا","مینا"];/* در نمونه، کاوه تلگرامش را وصل نکرده است */
function bot(to,fa_,sv_){return TGON.indexOf(to)>=0?[to,T(fa_,sv_)]:null}
function late(b){return b.loan&&!b.claim&&b.loan.due<Date.now()}
function state(b){
 if(b.claim)return["wait",T(b.loan.to+" می‌گوید پس داده؛ منتظر تأیید "+b.o,b.loan.to+" säger att boken är återlämnad; väntar på "+b.o)];
 if(late(b)){var n=Math.max(1,Math.floor((Date.now()-b.loan.due)/D));return["late",T("نزد "+b.loan.to+"، "+num(n)+" روز دیرکرد","Hos "+b.loan.to+", "+n+(n>1?" dagar":" dag")+" försenad")]}
 if(b.loan)return["out",T("نزد "+b.loan.to+" تا "+day(b.loan.due),"Hos "+b.loan.to+" till "+day(b.loan.due))];
 if(b.q.length)return["wait",T("در نوبت "+b.q[0],"Reserverad för "+b.q[0])];
 return["free",T("آزاد","Ledig")]}
function btn(a,t,main){return '<button type="button" class="'+(main?"hp-btn":a==="del"?"hp-lite bad":"hp-lite")+'" data-a="'+a+'">'+esc(t)+'</button>'}
function card(b){var s=state(b),me=S.me,mine=b.o===me,pos=b.q.indexOf(me),x="",c=b.k?"#d9660f":b.l==="sv"?"#2a6df4":"#2a8c8c";
 if(API?(AD&&S.view==="adm"):me===ADM){if(b.loan||b.q.length)x+=btn("free",T("آزاد کردن کتاب","Gör ledig"));x+=btn("del",T("برداشتن از فهرست","Ta bort"))}
 else if(API&&!me);
 else if(mine){
  if(b.claim)x+=btn("back",T("بله، کتاب رسید","Ja, boken är här"),1)+btn("nope",T("هنوز نرسیده","Inte än"));
  else if(b.loan)x+=btn("back",T("کتاب برگشت","Boken är tillbaka"),1);
  else{if(b.q.length)x+=btn("lend",T("به "+b.q[0]+" امانت دادم","Jag har lånat ut den till "+b.q[0]),1);x+=btn("del",T("برداشتن از فهرست","Ta bort"))}}
 else if(b.loan&&b.loan.to===me){if(!b.claim){x+=btn("gave",T("پس دادم","Jag har lämnat tillbaka"),1);if(!b.q.length&&!b.loan.ext&&!late(b))x+=btn("ext",T("۳۰ روز دیگر می‌خواهم","Förläng 30 dagar"))}}
 else if(pos===0&&!b.loan)x+=btn("got",T("کتاب را گرفتم","Jag har fått boken"),1)+(TGON.indexOf(b.o)<0?btn("msg",T("کپی پیام برای "+b.o,"Kopiera meddelande till "+b.o)):"")+btn("un",T("دیگر نمی‌خواهم","Avboka"));
 else if(pos>=0)x+=btn("un",T("دیگر نمی‌خواهم","Avboka"));
 else x+=btn("want",b.loan||b.q.length?T("در نوبت می‌ایستم","Ställ mig i kö"):T("می‌خواهم","Jag vill låna"),1);
 var qn=b.loan?b.q:b.q.slice(1),m=S.msg[b.id];
 return '<article class="hp-card" data-id="'+b.id+'" style="--c:'+c+'"><div class="hp-head"><span class="hp-tag sec">'+(b.l==="sv"?T("سوئدی","Svenska"):T("فارسی","Persiska"))+'</span>'+(b.k?'<span class="hp-tag">'+T("کودک","Barn")+'</span>':"")+'<span class="hp-tag">'+(mine?T("کتاب شما","Din bok"):T("از ","Från ")+esc(b.o))+'</span></div>'+
  '<h3 dir="auto">'+esc(b.t)+'</h3><p class="by" dir="auto">'+esc(b.a)+'</p><span class="st '+s[0]+'">'+esc(s[1])+'</span>'+
  (qn.length?'<p class="hp-sub" style="margin:0 0 6px">'+T("در نوبت: ","I kö: ")+esc(qn.join(T("، ",", ")))+'</p>':"")+
  player(b)+(b.nt?'<p class="nt">'+esc(b.nt)+'</p>':"")+b.rv.map(function(r){return '<p class="rv"><b>'+esc(r[0])+':</b> '+esc(r[1])+'</p>'}).join("")+
  (x?'<div class="hp-row">'+x+'</div>':"")+
  (b.rd.indexOf(me)>=0&&!b.rv.some(function(r){return r[0]===me})?'<form class="say"><input name="x" maxlength="100" autocomplete="off" aria-label="'+T("یک جمله دربارهٔ کتاب","En mening om boken")+'" placeholder="'+T("یک جمله دربارهٔ کتاب","En mening om boken")+'"><button class="hp-lite" type="submit">'+T("بنویس","Skriv")+'</button></form>':"")+
  (m?'<p class="hp-msg'+(m[1]?" ok":"")+'" role="status">'+esc(m[0])+'</p>'+(m[2]?'<div class="tg"><p>'+T("پیام تلگرام به ","Telegram till ")+esc(m[2][0])+'</p><div class="bb"><b>'+T("ربات کتابخانه","Biblioteksboten")+'</b>'+esc(m[2][1])+'</div></div>':""):"")+'</article>'}
function note(b,w){/* متن آمادهٔ تلگرام */
 return w==="late"?T("درود "+b.loan.to+"، زمان برگرداندن کتاب «\u2068"+b.t+"\u2069» "+day(b.loan.due)+" بود. لطفاً با "+b.o+" برای پس دادن آن هماهنگ کن.","Hej "+b.loan.to+"! Boken ”"+b.t+"” skulle ha lämnats tillbaka "+day(b.loan.due)+". Kontakta gärna "+b.o+".")
 :T("درود "+b.o+"، من "+S.me+" هستم و کتاب «\u2068"+b.t+"\u2069» را از کتابخانهٔ انجمن می‌خواهم. کی و کجا می‌توانم آن را بگیرم؟","Hej "+b.o+"! Det är "+S.me+". Jag vill låna ”"+b.t+"”. När och var kan vi ses?")}
function copy(t,done){function old(){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove();done()}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,old);else old()}
/* ---------- چطور کار می‌کند؟ ---------- pos: جای کتاب (o نزد صاحب، m در راه، b نزد گیرنده)؛ who: چه کسی دکمه را می‌زند */
function steps(){var d=day(Date.now()+DAYS*D),F=T("آزاد","Ledig"),
 /* پیام: [فرستنده، متن، دکمه‌ها] — فرستنده bot یا نام */
 ask=T(["bot","رضا کتاب «بوف کور» را می‌خواهد.",["پیام به رضا"]],["bot","Reza vill låna ”Blinda ugglan”.",["Skriv till Reza"]]),
 back=T(["bot","رضا می‌گوید «بوف کور» را پس داده. رسید؟",["بله، کتاب رسید"]],["bot","Reza säger att ”Blinda ugglan” är återlämnad. Stämmer det?",["Ja, boken är här"]]);
 return fa()?[
 {h:"هر کس یک بار تلگرامش را وصل می‌کند",pos:"o",st:["none","هنوز ثبت نشده"],who:"b",b:"وصل کردن تلگرام",b2:"وصل کردن تلگرام",x:"ربات باز می‌شود و هموند فقط Start را می‌زند. این کار برای همیشه یک بار است. هر کس نخواهد، بی ربات هم می‌تواند از کتابخانه استفاده کند.",to:[["bot","درود نسرین، وصل شدید."]],tb:[["bot","درود رضا، وصل شدید."]],row:["","",""]},
 {h:"نسرین کتابش را ثبت می‌کند",pos:"o",st:["free",F],who:"o",b:"گذاشتن در کتابخانه",x:"کتاب در خانهٔ خود نسرین می‌ماند. فقط نامش در سایت می‌آید.",row:["آزاد","نسرین",""]},
 {h:"رضا کتاب را می‌خواهد",pos:"o",st:["wait","در نوبت رضا"],who:"b",b:"می‌خواهم",x:"ربات همان لحظه به نسرین خبر می‌دهد. کتاب برای رضا کنار گذاشته می‌شود.",to:[ask],tb:[["bot","به نسرین خبر دادم."]],row:["در نوبت رضا","نسرین",""]},
 {h:"نسرین به رضا پیام می‌دهد",pos:"o",st:["wait","در نوبت رضا"],who:"o",b:"پیام به رضا",pre:{o:[ask]},x:"گفت‌وگو خصوصی است. در سایت و گروه دیده نمی‌شود. زمان و جای دیدار را خودشان تعیین می‌کنند.",to:[["من","درود رضا، سه‌شنبه در شب ادبی کتاب را می‌آورم."],["رضا","عالی است، می‌بینمت."]],tb:[["نسرین","درود رضا، سه‌شنبه در شب ادبی کتاب را می‌آورم."],["من","عالی است، می‌بینمت."]],row:["در نوبت رضا","نسرین",""]},
 {h:"دیدار: کتاب دست‌به‌دست می‌شود",pos:"b",st:["out","نزد رضا تا "+d],who:"o",b:"به رضا امانت دادم",b2:"کتاب را گرفتم",x:"یکی از دو نفر دکمه‌اش را بزند کافی است. ۳۰ روز از همین لحظه شمرده می‌شود.",tb:[["bot","«بوف کور» تا "+d+" نزد شماست. خوش بخوانید."]],row:["امانت","رضا",d]},
 {h:"سه روز مانده: ربات یادآوری می‌کند",pos:"b",st:["out","نزد رضا تا "+d],who:"b",b:"۳۰ روز دیگر می‌خواهم",opt:1,pre:{b:[["bot","سه روز دیگر زمان برگرداندن «بوف کور» است."]]},tb:[["bot","تمدید شد: ۳۰ روز دیگر."]],x:"این یادآوری خودکار است. اگر کسی در نوبت نباشد، رضا می‌تواند یک بار تمدید کند. اگر دیر کند، ربات دوباره یادآوری می‌کند و مسئول هم می‌بیند.",row:["امانت","رضا",d]},
 {h:"رضا کتاب را پس می‌دهد",pos:"o",st:["wait","رضا می‌گوید پس داده؛ منتظر تأیید نسرین"],who:"b",b:"پس دادم",x:"رضا کتاب را در دیدار بعدی به نسرین می‌دهد. ربات از نسرین می‌پرسد که کتاب رسیده است یا نه.",to:[back],row:["منتظر تأیید","رضا",d]},
 {h:"نسرین تأیید می‌کند",pos:"o",st:["free",F],who:"o",b:"بله، کتاب رسید",pre:{o:[back]},x:"کتاب دوباره آزاد است. اگر سارا در نوبت باشد، ربات همان لحظه به او خبر می‌دهد که نوبتش شده است.",to:[["bot","ثبت شد. سپاس که کتاب امانت دادید."]],tb:[["bot","نسرین تأیید کرد. سپاس."]],row:["آزاد","نسرین",""]}]:[
 {h:"Alla kopplar Telegram en gång",pos:"o",st:["none","Inte tillagd än"],who:"b",b:"Koppla Telegram",b2:"Koppla Telegram",x:"Boten öppnas och man trycker på Start. Det görs bara en gång. Det går också att använda biblioteket utan boten.",to:[["bot","Hej Nasrin, du är kopplad."]],tb:[["bot","Hej Reza, du är kopplad."]],row:["","",""]},
 {h:"Nasrin lägger till sin bok",pos:"o",st:["free",F],who:"o",b:"Lägg till",x:"Boken stannar hemma hos Nasrin. Bara titeln syns på sidan.",row:["Ledig","Nasrin",""]},
 {h:"Reza vill låna boken",pos:"o",st:["wait","Reserverad för Reza"],who:"b",b:"Jag vill låna",x:"Boten meddelar Nasrin direkt. Boken reserveras för Reza.",to:[ask],tb:[["bot","Jag har meddelat Nasrin."]],row:["Reserverad","Nasrin",""]},
 {h:"Nasrin skriver till Reza",pos:"o",st:["wait","Reserverad för Reza"],who:"o",b:"Skriv till Reza",pre:{o:[ask]},x:"Samtalet är privat och syns varken på sidan eller i gruppen.",to:[["Jag","Hej Reza! Jag tar med boken på tisdag."],["Reza","Toppen, vi ses."]],tb:[["Nasrin","Hej Reza! Jag tar med boken på tisdag."],["Jag","Toppen, vi ses."]],row:["Reserverad","Nasrin",""]},
 {h:"De träffas och boken byter händer",pos:"b",st:["out","Hos Reza till "+d],who:"o",b:"Jag har lånat ut den",b2:"Jag har fått boken",x:"Det räcker att en av dem trycker. Lånetiden är 30 dagar.",tb:[["bot","Du har ”Blinda ugglan” till "+d+". Trevlig läsning!"]],row:["Utlånad","Reza",d]},
 {h:"Tre dagar kvar: boten påminner",pos:"b",st:["out","Hos Reza till "+d],who:"b",b:"Förläng 30 dagar",opt:1,pre:{b:[["bot","Om tre dagar ska ”Blinda ugglan” lämnas tillbaka."]]},tb:[["bot","Förlängd med 30 dagar."]],x:"Påminnelsen är automatisk. Reza kan förlänga en gång om ingen står i kö. Blir han sen påminner boten igen och den ansvarige ser det.",row:["Utlånad","Reza",d]},
 {h:"Reza lämnar tillbaka boken",pos:"o",st:["wait","Väntar på Nasrins bekräftelse"],who:"b",b:"Jag har lämnat tillbaka",x:"Boten frågar Nasrin om boken har kommit.",to:[back],row:["Väntar","Reza",d]},
 {h:"Nasrin bekräftar",pos:"o",st:["free",F],who:"o",b:"Ja, boken är här",pre:{o:[back]},x:"Boken är ledig igen. Står Sara i kö får hon genast ett meddelande.",to:[["bot","Klart. Tack för att du lånar ut!"]],tb:[["bot","Nasrin har bekräftat. Tack!"]],row:["Ledig","Nasrin",""]}]}
function tg(L){return !L?"":'<div class="tg"><p>'+T("تلگرام","Telegram")+'</p>'+L.map(function(m){var me=m[0]===T("من","Jag");return '<div class="bb'+(me?" me":"")+'">'+(me?"":'<b>'+(m[0]==="bot"?T("ربات کتابخانه","Biblioteksboten"):esc(m[0]))+'</b>')+esc(m[1])+(m[2]?m[2].map(function(x){return '<i>'+esc(x)+'</i>'}).join(""):"")+'</div>'}).join("")+'</div>'}
function how(){var A=steps(),i=S.step,a=A[i],done=S.hit===i,prev=A[i-1],pos=done||!prev?a.pos:prev.pos,st=done||!prev?a.st:prev.st,row=done?a.row:prev?prev.row:["","",""],N=T(["نسرین","رضا"],["Nasrin","Reza"]),t=T("بوف کور","Blinda ugglan");
 function ph(k){var on=a.who===k,lab=on?a.b:a.b2,M=done?a["t"+k]:a.pre&&a.pre[k];return '<div class="ph'+(on?" on":"")+'"><p class="pn">'+T("گوشی ","Telefon: ")+(k==="o"?N[0]:N[1])+'</p><b>'+t+'</b><span class="st '+st[0]+'">'+esc(st[1])+'</span>'+tg(M)+(lab?(on||a.b2?'<button type="button" class="hp-btn'+(on?"":" two")+'" data-hit="1"'+(done?" disabled":"")+'>'+esc(lab)+'</button>':""):'<p class="nil">'+T("کاری لازم نیست","Behöver inget göra")+'</p>')+'</div>'}
 return '<div class="hp-box how" style="--c:#2a8c8c"><p class="hp-sub" style="margin:0">'+T("گام "+num(i+1)+" از "+num(A.length),"Steg "+(i+1)+" av "+A.length)+'</p><h2>'+esc(a.h)+'</h2>'+
  '<div class="road" aria-hidden="true"><span class="hm">'+HOUSE+N[0]+'</span><span class="ln"></span><span class="hm">'+HOUSE+N[1]+'</span><span class="bk" data-pos="'+pos+'">'+BOOK+'</span></div>'+
  '<div class="phs">'+ph("o")+ph("b")+'</div>'+
  '<p class="ex" role="status">'+(done||a.opt?esc(a.x):T("دکمهٔ رنگی را بزنید تا ببینید چه می‌شود.","Tryck på knappen och se vad som händer."))+'</p>'+
  '<div class="sh"><p>'+T("در گوگل شیت خودکار نوشته می‌شود:","Sparas automatiskt i Google Sheets:")+'</p><table><tr>'+T(["کتاب","وضعیت","نزد","تا روز"],["Bok","Status","Hos","Till"]).map(function(x){return"<th>"+x+"</th>"}).join("")+'</tr><tr><td>'+(row[0]?t:"–")+'</td>'+row.map(function(x){return"<td>"+esc(x||"–")+"</td>"}).join("")+'</tr></table></div>'+
  '<div class="hp-row"><button type="button" class="hp-btn" data-go="1"'+(!done&&!a.opt?" disabled":"")+'>'+(i<A.length-1?T("گام بعدی","Nästa steg"):T("از اول ببینم","Från början"))+'</button>'+(i?'<button type="button" class="hp-lite" data-go="-1">'+T("گام قبلی","Föregående")+'</button>':"")+'</div></div>'}
var HOUSE='<svg viewBox="0 0 48 44" width="52" height="48"><path d="M4 22 24 5l20 17" fill="none" stroke="#a8492f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 21v20h30V21L24 9z" fill="#f7d9a8"/><rect x="20" y="27" width="9" height="14" rx="1" fill="#7a4a24"/></svg>',
 BOOK='<svg viewBox="0 0 34 40" width="34" height="40"><rect x="2" y="2" width="30" height="36" rx="3" fill="#8e2f5f"/><rect x="2" y="2" width="6" height="36" rx="2" fill="#5f1c3e"/><rect x="12" y="10" width="15" height="4" rx="1" fill="#ffd84d"/><rect x="12" y="17" width="11" height="3" rx="1" fill="#fff" opacity=".7"/></svg>';
/* ---------- صفحهٔ مسئول ---------- */
function adm(){var L=B.filter(late),C=B.filter(function(b){return b.claim}),W=B.filter(function(b){return!b.loan&&b.q.length}),n=function(k,t){return '<div><b>'+num(k)+'</b><span>'+t+'</span></div>'};
 return '<div class="nums">'+n(B.length,T("کتاب","böcker"))+n(B.filter(function(b){return b.loan}).length,T("در امانت","utlånade"))+n(W.length,T("منتظر تحویل","väntar"))+n(L.length,T("دیرکرد","försenade"))+'</div>'+
 '<h2 class="kh">'+T("دیرکردها","Försenade")+'</h2>'+(L.length?L.map(function(b){var m=S.msg[b.id];return '<article class="hp-card" data-id="'+b.id+'" style="--c:#c2511a"><h3 dir="auto">'+esc(b.t)+'</h3><span class="st late">'+esc(state(b)[1])+'</span><p class="nt">'+T("صاحب کتاب: ","Ägare: ")+esc(b.o)+'. '+T(TGON.indexOf(b.loan.to)<0?esc(b.loan.to)+" تلگرامش را وصل نکرده است، پس ربات نمی‌تواند یادآوری کند.":"ربات به او یادآوری کرده است.",TGON.indexOf(b.loan.to)<0?esc(b.loan.to)+" har inte kopplat Telegram, så boten kan inte påminna.":"Boten har påmint.")+'</p><p class="rv">'+esc(note(b,"late"))+'</p><div class="hp-row">'+btn("rem",T("کپی این پیام برای تلگرام","Kopiera meddelandet"),1)+btn("free",T("کتاب برگشته است","Boken är tillbaka"))+'</div>'+(m?'<p class="hp-msg ok" role="status">'+esc(m[0])+'</p>':"")+'</article>'}).join(""):'<p class="hp-empty">'+T("کسی دیر نکرده است.","Inga förseningar.")+'</p>')+
 (C.length?'<h2 class="kh">'+T("منتظر تأیید صاحب کتاب","Väntar på bekräftelse")+'</h2>'+C.map(card).join(""):"")+
 (W.length?'<h2 class="kh">'+T("منتظر تحویل","Väntar på överlämning")+'</h2>'+W.map(card).join(""):"")+(MEM.length?'<h2 class="kh">'+T("هموندان کتابخانه","Medlemmar")+'</h2><div class="hp-box" style="--c:#2a8c8c">'+MEM.map(function(m){return '<div class="mm"><span><bdi>'+esc(m.n)+'</bdi>'+(m.tg?T("، تلگرام وصل",", Telegram"):"")+'</span><button type="button" class="hp-lite" data-pin="'+esc(m.id)+'">'+T("پاک کردن رمز","Återställ kod")+'</button></div>'}).join("")+'</div>':"")+
 (function(N){return N.length?'<h2 class="kh">'+T("بی خلاصهٔ صوتی","Utan ljudsammanfattning")+'</h2><div class="hp-box" style="--c:#6b4fc4"><p class="hp-sub" style="margin:0">'+T("اگر کتابی پرخواهان شد، برایش خلاصه می‌سازیم:","Skapa ljud för de mest efterfrågade:")+'</p><ul style="margin:4px 0 0;padding-inline-start:20px">'+N.map(function(b){return '<li><bdi>'+esc(b.t)+'</bdi>'+T("، ",", ")+'<bdi>'+esc(b.a)+'</bdi></li>'}).join("")+'</ul></div>':""})(B.filter(function(b){return!seda(b.t,b.a)}))}
function list(L,e){return L.length?L.map(card).join(""):'<p class="hp-empty">'+e+'</p>'}
function results(){var k=norm(S.q),L=B.filter(function(b){return(!S.f||(S.f==="free"?state(b)[0]==="free":S.f==="kid"?b.k:b.l===S.f))&&(!k||norm(b.t+b.a).indexOf(k)>=0)});
 return '<p class="cnt" role="status">'+num(L.length)+T(" کتاب",L.length===1?" bok":" böcker")+'</p>'+list(L,B.length?T("کتابی با این نشانی پیدا نشد.","Ingen bok hittades."):T("هنوز کتابی در کتابخانه نیست. شما اولین کتاب را بگذارید.","Biblioteket är tomt än. Lägg till den första boken!"))}
function seg(a,v,o){return o.map(function(x){return '<button type="button" data-'+a+'="'+x[0]+'" aria-pressed="'+(v===x[0])+'"'+(a==="f"?' style="--c:#16304a"':"")+'>'+esc(x[1])+'</button>'}).join("")}
function draw(){var h=(API?(S.net?'<p class="hp-msg" role="alert" style="margin:0 0 12px">'+esc(S.net)+'</p>':"")+(S.view==="how"?"":bar()):S.view==="how"?"":'<div class="demo"><p>'+T("<b>پیش‌نمایش با کتاب‌ها و نام‌های نمونه.</b> نقش یکی را بگیرید تا ببینید او چه می‌بیند:","<b>Förhandsvisning med exempelböcker.</b> Välj vem du vill vara:")+'</p><div class="seg">'+seg("w",S.me,WHO.map(function(w){return[w,w===ADM?T("مینا، مسئول","مینا, ansvarig"):w]}))+'<button type="button" class="re" data-re="1">'+T("شروع دوباره","Börja om")+'</button></div></div>')+
  '<div class="nav" role="group">'+seg("v",S.view,[["how",T("چطور کار می‌کند؟","Så fungerar det")]].concat(API&&!S.me&&!MEM.length&&!AD?[["in",T("ورود به کتابخانه","Logga in")]]:[["all",T("همهٔ کتاب‌ها","Alla böcker")]]).concat(!API&&S.me===ADM||API&&AD&&(!S.me)?[["adm",T("صفحهٔ مسئول","För ansvarig")]].concat(API?[["in",T("ورود با نام خودم","Logga in som medlem")]]:[]):!API||S.me?[["my",T("کتاب‌های من","Mina böcker")],["new",T("افزودن کتاب","Lägg till bok")]].concat(API&&AD?[["adm",T("صفحهٔ مسئول","För ansvarig")]]:[]):[]))+'</div>';
 if(S.done)h+='<p class="hp-msg ok" role="status" style="margin:0 0 12px">'+esc(S.done)+'</p>';
 if(S.view==="how")h+=how();
 else if(S.view==="in")h+=login();
 else if(API&&!LOADED)h+='<p class="hp-empty">'+T("در حال بارگذاری…","Laddar…")+'</p>';
 else if(S.view==="adm")h+=adm();
 else if(S.view==="all")h+='<input class="find" type="search" id="fq" autocomplete="off" aria-label="'+T("جست‌وجوی کتاب یا نویسنده","Sök bok eller författare")+'" placeholder="'+T("نام کتاب یا نویسنده","Titel eller författare")+'" value="'+esc(S.q)+'"><div class="hp-tabs" role="group">'+seg("f",S.f,[["",T("همه","Alla")],["free",T("آزاد","Lediga")],["fa",T("فارسی","Persiska")],["sv",T("سوئدی","Svenska")],["kid",T("کودک","Barn")]])+'</div><div id="res">'+results()+'</div>';
 else if(S.view==="my"){var me=S.me,g=function(t,L,e){h+='<h2 class="kh">'+t+'</h2>'+list(L,e)};
  g(T("گرفته‌ام","Jag har lånat"),B.filter(function(b){return b.loan&&b.loan.to===me}),T("کتابی نزد شما نیست.","Du har inga lån."));
  g(T("در نوبتم","Jag står i kö"),B.filter(function(b){return b.q.indexOf(me)>=0}),T("در نوبت کتابی نیستید.","Du står inte i kö."));
  g(T("کتاب‌های خودم","Mina egna böcker"),B.filter(function(b){return b.o===me}),T("هنوز کتابی نگذاشته‌اید.","Du har inte lagt till någon bok."))}
 else{var f=S.fd;h+='<form class="hp-box" id="nb" novalidate style="--c:#2a8c8c"><h2>'+T("افزودن کتاب","Lägg till bok")+'</h2><div class="hp-f"><label>'+T("نام کتاب","Titel")+'<input name="t" dir="auto" maxlength="100" autocomplete="off" value="'+esc(f.t)+'"></label><label>'+T("نویسنده","Författare")+'<input name="a" dir="auto" maxlength="80" autocomplete="off" value="'+esc(f.a)+'"></label><p id="hasau" class="hp-msg ok" role="status" style="margin:0">'+(seda(f.t,f.a)?T("خلاصهٔ صوتی این کتاب را داریم و خودکار به آن وصل می‌شود.","Vi har en ljudsammanfattning som kopplas automatiskt."):"")+'</p><div class="hp-ch"><label><input type="radio" name="l" value="fa"'+(f.l==="sv"?"":" checked")+'>'+T("فارسی","Persiska")+'</label><label><input type="radio" name="l" value="sv"'+(f.l==="sv"?" checked":"")+'>'+T("سوئدی","Svenska")+'</label><label><input type="checkbox" name="k"'+(f.k?" checked":"")+'>'+T("کتاب کودک","Barnbok")+'</label></div><label>'+T("یک جمله دربارهٔ کتاب (دلخواه)","En mening om boken (valfritt)")+'<input name="nt" dir="auto" maxlength="100" autocomplete="off" value="'+esc(f.nt)+'"></label></div>'+(S.bad?'<p class="hp-msg" role="alert">'+esc(S.bad)+'</p>':"")+'<div class="hp-row"><button class="hp-btn" type="submit">'+T("گذاشتن در کتابخانه","Lägg till")+'</button></div></form>'}
 h+='<details class="rules"><summary>'+T("قاعده‌ها","Regler")+'</summary><ul>'+(fa()?["هر کتاب ۳۰ روز امانت داده می‌شود و اگر کسی در نوبت نباشد، یک بار ۳۰ روز دیگر تمدید می‌شود.","هر نفر هم‌زمان ۲ کتاب می‌تواند بگیرد یا در نوبتش باشد.","زمان و جای تحویل را دو نفر در گفت‌وگوی خصوصی با هم هماهنگ می‌کنند.","انجمن مسئول گم شدن یا آسیب دیدن کتاب‌ها نیست."]:["Lånetiden är 30 dagar och kan förlängas en gång om ingen står i kö.","Man kan låna eller stå i kö för högst 2 böcker samtidigt.","Kom överens om tid och plats i Telegram.","Föreningen ansvarar inte för förlorade eller skadade böcker."]).map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></details>';
 var tb=root.querySelector(".hp-tabs"),sx=tb?tb.scrollLeft:0;var ob=root.querySelector(".bk"),op=ob&&ob.dataset.pos;root.innerHTML=h;ob=root.querySelector(".bk");if(ob&&op&&op!==ob.dataset.pos){var np=ob.dataset.pos;ob.dataset.pos=op;ob.getBoundingClientRect();ob.dataset.pos=np}tb=root.querySelector(".hp-tabs");if(tb)tb.scrollLeft=sx}
function keep(){var f=document.getElementById("nb");if(f){var e=f.elements;S.fd={t:e.t.value,a:e.a.value,l:e.l.value,k:e.k.checked,nt:e.nt.value}}}
function book(el){var id=el.closest(".hp-card").dataset.id;return B.filter(function(b){return String(b.id)===id})[0]}
root.addEventListener("click",function(e){var x=e.target.closest("button");if(!x||x.type==="submit")return;
 if(x.className==="ab"){var fl=x.closest(".au").dataset.au;if(NOW===fl&&!AU.paused)AU.pause();else start(fl);return}
 if(x.dataset.v&&x.dataset.v!==S.view){AU.pause();NOW=""}var d=x.dataset,me=S.me;keep();
 if(!d.a){S.msg={};S.done="";S.bad=""}
 if(d.out){setKey("");S.me="";B=[];LOADED=!!AD;S.view=AD?"adm":"in";TGOK=false;TGURL="";if(AD)load()}
 else if(d.pin){if(!confirm(T("رمز این هموند پاک شود؟ بار بعد رمز تازه می‌سازد.","Återställa koden?")))return;S.done=T("رمز پاک شد.","Koden är återställd.");send({kind:"kbpin",id:d.pin});return}
 else if(d.hit)S.hit=S.step;
 else if(d.go){var n=steps().length;if(d.go==="1"){S.step=(S.step+1)%n;S.hit=-1}else{S.step--;S.hit=S.step}}
 else if(d.re){B=seed();save();S.me=WHO[0];S.view="how";S.step=0;S.hit=-1;S.f=S.q="";S.fd={}}
 else if(d.w){S.me=d.w;if(d.w===ADM)S.view="adm";else if(S.view==="adm"||S.view==="how")S.view="all"}
 else if(d.v)S.view=d.v;
 else if(d.f!==undefined)S.f=d.f;
 else if(d.a){if(BUSY)return;var b=book(x);S.msg={};S.done="";
  if(d.a==="msg"||d.a==="rem"){copy(note(b,d.a==="rem"?"late":""),function(){S.msg[b.id]=[T("پیام کپی شد. آن را در تلگرام بچسبانید.","Kopierat. Klistra in i Telegram."),1];draw()});return}
  if(d.a==="gave"){b.claim=1;S.msg[b.id]=[T("ثبت شد. "+b.o+" هم باید تأیید کند.","Klart. "+b.o+" måste bekräfta."),1,bot(b.o,me+" می‌گوید «\u2068"+b.t+"\u2069» را پس داده. رسید؟",me+" säger att ”"+b.t+"” är återlämnad. Stämmer det?")]}
  if(d.a==="nope"){delete b.claim;S.msg[b.id]=[T("کتاب هنوز نزد "+b.loan.to+" نوشته می‌شود.","Boken står kvar hos "+b.loan.to+"."),1]}
  if(d.a==="free"){if(b.loan){delete b.loan;delete b.claim}else b.q=[];S.msg[b.id]=[T("درست شد.","Klart."),1]}
  if(d.a==="want"){if(busy(me)>=MAX)S.msg[b.id]=[T("شما اکنون ۲ کتاب دارید یا در نوبتشان هستید. اول یکی را پس بدهید.","Du har redan 2 böcker eller köplatser. Lämna tillbaka en först.")];
   else{b.q.push(me);S.msg[b.id]=b.loan||b.q.length>1?[T("در نوبت نوشته شدید. نوبتتان که شد، ربات خبر می‌دهد.","Du står i kö. Boten meddelar dig när det är din tur."),1]:TGON.indexOf(b.o)>=0?[T("برای شما کنار گذاشته شد.","Reserverad för dig."),1,bot(b.o,me+" کتاب «\u2068"+b.t+"\u2069» را می‌خواهد.",me+" vill låna ”"+b.t+"”.")]:[T("برای شما کنار گذاشته شد. "+b.o+" تلگرامش را وصل نکرده است؛ پیام آماده را کپی کنید و برایش بفرستید.","Reserverad för dig. "+b.o+" har inte kopplat Telegram; kopiera meddelandet och skicka det."),1]}}
  if(d.a==="un")b.q=b.q.filter(function(n){return n!==me});
  if(d.a==="lend"||d.a==="got"){var to=b.q.shift();b.loan={to:to,due:Date.now()+DAYS*D};if(b.rd.indexOf(to)<0)b.rd.push(to);S.msg[b.id]=[T("ثبت شد. روز برگشت: ","Klart. Åter senast ")+day(b.loan.due),1,bot(to,"«\u2068"+b.t+"\u2069» تا "+day(b.loan.due)+" نزد شماست. خوش بخوانید.","Du har ”"+b.t+"” till "+day(b.loan.due)+". Trevlig läsning!")]}
  if(d.a==="back"){delete b.loan;delete b.claim;S.msg[b.id]=[b.q.length?T("برگشت. نوبت "+b.q[0]+" است.","Tillbaka. "+b.q[0]+" står på tur."):T("برگشت و دوباره آزاد است.","Tillbaka och ledig igen."),1,b.q.length?bot(b.q[0],"نوبت شماست: «\u2068"+b.t+"\u2069» آزاد شد.","Det är din tur: ”"+b.t+"” är ledig."):null]}
  if(d.a==="ext"){b.loan.due+=DAYS*D;b.loan.ext=1;S.msg[b.id]=[T("تا "+day(b.loan.due)+" تمدید شد.","Förlängd till "+day(b.loan.due)+"."),1]}
  if(d.a==="del"){if(!confirm(T("«"+b.t+"» از فهرست برداشته شود؟","Ta bort ”"+b.t+"”?")))return;B=B.filter(function(y){return y!==b})}
  save();draw();if(API)send({kind:"kbdo",act:d.a,id:b.id},b.id);return}
 draw()});
root.addEventListener("input",function(e){
 var lg=e.target.closest("#lg");if(lg){if(LN){LN=false;LE="";var ee=lg.elements,nm=e.target.name,p0=e.target.selectionStart;LF={code:ee.code.value,name:ee.name.value,pin:ee.pin.value};draw();var q=document.querySelector("#lg [name="+nm+"]");q.focus();try{q.setSelectionRange(p0,p0)}catch(x){}}return}
 if(e.target.type==="range"){var au=e.target.closest(".au").dataset.au;start(au,+e.target.value);return}
 var nb=e.target.closest("#nb");if(nb){document.getElementById("hasau").textContent=seda(nb.elements.t.value,nb.elements.a.value)?T("خلاصهٔ صوتی این کتاب را داریم و خودکار به آن وصل می‌شود.","Vi har en ljudsammanfattning som kopplas automatiskt."):""}if(e.target.id==="fq"){S.q=e.target.value;document.getElementById("res").innerHTML=results()}});
root.addEventListener("submit",function(e){e.preventDefault();var f=e.target;
 if(f.id==="lg")return dologin(f);
 if(f.id==="nb"){keep();var d=S.fd;S.bad=!d.t.trim()?T("نام کتاب را بنویسید.","Skriv titeln."):!d.a.trim()?T("نام نویسنده را بنویسید.","Skriv författaren."):"";
  if(!S.bad&&API){S.done=T("کتاب شما در کتابخانه گذاشته شد.","Boken är tillagd.");S.fd={};S.view="all";S.f=S.q="";var d2=d;draw();return send({kind:"kbadd",t:d2.t,a:d2.a,l:d2.l,k:d2.k,nt:d2.nt})}
  if(!S.bad){B.unshift({id:Date.now(),t:d.t.trim(),a:d.a.trim(),l:d.l,k:d.k?1:0,nt:d.nt.trim(),o:S.me,q:[],rv:[],rd:[]});save();S.fd={};S.view="all";S.f=S.q="";S.done=T("کتاب شما در کتابخانه گذاشته شد.","Boken är tillagd.")}}
 else{var b=book(f),v=f.elements.x.value.trim();if(!v)return;b.rv.push([S.me,v]);save();if(API){draw();return send({kind:"kbdo",act:"rev",id:b.id,x:v},b.id)}}
 draw()});
function setLang(l){keep();var h=document.documentElement;h.lang=l;h.dir=l==="sv"?"ltr":"rtl";S.msg={};S.done=S.bad="";document.querySelectorAll("[data-fa]").forEach(function(e){e.textContent=e.getAttribute("data-"+l)});document.querySelectorAll(".lang button").forEach(function(b){b.classList.toggle("on",b.dataset.l===l)});try{localStorage.setItem("lang",l)}catch(e){}draw()}
document.querySelectorAll(".lang button").forEach(function(b){b.onclick=function(){setLang(b.dataset.l)}});
if(API){S.view=K?"all":AD?"adm":"how";load();tgcheck().then(function(){if(!typing())draw()});
 root.addEventListener("click",function(e){if(e.target.closest(".tgb")){POLL=20;setTimeout(function p(){if(POLL-->0&&!TGOK)tgcheck().then(function(){setTimeout(p,4000)},function(){setTimeout(p,4000)})},4000)}});
 document.addEventListener("visibilitychange",function(){if(!document.hidden){if(!TGOK)tgcheck();if(!typing())load()}});
 setInterval(function(){if(!document.hidden&&!typing()&&S.view!=="how"&&S.view!=="in")load()},60000);
 window.KB={admin:function(a){AD=a;if(a){S.view="adm";LOADED=false;draw();return load()}MEM=[];S.view=K?"all":"how";if(!K){B=[];LOADED=false}draw()},redraw:draw}}
draw();try{if(localStorage.getItem("lang")==="sv")setLang("sv")}catch(e){}
})();
