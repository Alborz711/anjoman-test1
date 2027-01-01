/* کتابخانهٔ در گردش — پیش‌نمایش: داده‌ها نمونه‌اند و فقط در همین مرورگر می‌مانند */
(function(){
"use strict";
var D=864e5,DAYS=30,MAX=2,KEY="kb-demo",WHO=["رضا","نسرین","سارا"],root=document.getElementById("kb");
var S={me:WHO[0],view:"all",f:"",q:"",msg:{},done:"",fd:{},bad:""};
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
var B;try{B=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!Array.isArray(B))B=seed();
function save(){try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
function fa(){return document.documentElement.lang!=="sv"}
function T(a,b){return fa()?a:b}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function num(n){return fa()?String(n).replace(/\d/g,function(d){return"۰۱۲۳۴۵۶۷۸۹"[d]}):String(n)}
function day(ms){return new Intl.DateTimeFormat(fa()?"fa-IR-u-ca-gregory":"sv-SE",{timeZone:"Europe/Stockholm",day:"numeric",month:"long"}).format(ms)}
function norm(x){return String(x||"").replace(/[\u200c\s]+/g,"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[أإآ]/g,"ا").toLowerCase()}
function busy(w){return B.filter(function(b){return(b.loan&&b.loan.to===w)||b.q.indexOf(w)>=0}).length}
function late(b){return b.loan&&b.loan.due<Date.now()}
function state(b){
 if(late(b)){var n=Math.max(1,Math.floor((Date.now()-b.loan.due)/D));return["late",T("نزد "+b.loan.to+"، "+num(n)+" روز دیرکرد","Hos "+b.loan.to+", "+n+(n>1?" dagar":" dag")+" försenad")]}
 if(b.loan)return["out",T("نزد "+b.loan.to+" تا "+day(b.loan.due),"Hos "+b.loan.to+" till "+day(b.loan.due))];
 if(b.q.length)return["wait",T("در نوبت "+b.q[0],"Reserverad för "+b.q[0])];
 return["free",T("آزاد","Ledig")]}
function btn(a,t,main){return '<button type="button" class="'+(main?"hp-btn":a==="del"?"hp-lite bad":"hp-lite")+'" data-a="'+a+'">'+esc(t)+'</button>'}
function card(b){var s=state(b),me=S.me,mine=b.o===me,pos=b.q.indexOf(me),x="",c=b.k?"#d9660f":b.l==="sv"?"#2a6df4":"#2a8c8c";
 if(mine){
  if(b.loan)x+=btn("back",T("کتاب برگشت","Boken är tillbaka"),1);
  else{if(b.q.length)x+=btn("lend",T("به "+b.q[0]+" امانت دادم","Jag har lånat ut den till "+b.q[0]),1);x+=btn("del",T("برداشتن از فهرست","Ta bort"))}}
 else if(b.loan&&b.loan.to===me){if(!b.q.length&&!b.loan.ext&&!late(b))x+=btn("ext",T("۳۰ روز دیگر می‌خواهم","Förläng 30 dagar"))}
 else if(pos>=0)x+=btn("un",T("دیگر نمی‌خواهم","Avboka"));
 else x+=btn("want",b.loan||b.q.length?T("در نوبت می‌ایستم","Ställ mig i kö"):T("می‌خواهم","Jag vill låna"),1);
 var qn=b.loan?b.q:b.q.slice(1),m=S.msg[b.id];
 return '<article class="hp-card" data-id="'+b.id+'" style="--c:'+c+'"><div class="hp-head"><span class="hp-tag sec">'+(b.l==="sv"?T("سوئدی","Svenska"):T("فارسی","Persiska"))+'</span>'+(b.k?'<span class="hp-tag">'+T("کودک","Barn")+'</span>':"")+'<span class="hp-tag">'+(mine?T("کتاب شما","Din bok"):T("از ","Från ")+esc(b.o))+'</span></div>'+
  '<h3 dir="auto">'+esc(b.t)+'</h3><p class="by" dir="auto">'+esc(b.a)+'</p><span class="st '+s[0]+'">'+esc(s[1])+'</span>'+
  (qn.length?'<p class="hp-sub" style="margin:0 0 6px">'+T("در نوبت: ","I kö: ")+esc(qn.join(T("، ",", ")))+'</p>':"")+
  (b.nt?'<p class="nt">'+esc(b.nt)+'</p>':"")+b.rv.map(function(r){return '<p class="rv"><b>'+esc(r[0])+':</b> '+esc(r[1])+'</p>'}).join("")+
  (x?'<div class="hp-row">'+x+'</div>':"")+
  (b.rd.indexOf(me)>=0&&!b.rv.some(function(r){return r[0]===me})?'<form class="say"><input name="x" maxlength="100" autocomplete="off" aria-label="'+T("یک جمله دربارهٔ کتاب","En mening om boken")+'" placeholder="'+T("یک جمله دربارهٔ کتاب","En mening om boken")+'"><button class="hp-lite" type="submit">'+T("بنویس","Skriv")+'</button></form>':"")+
  (m?'<p class="hp-msg'+(m[1]?" ok":"")+'" role="status">'+esc(m[0])+'</p>':"")+'</article>'}
function list(L,e){return L.length?L.map(card).join(""):'<p class="hp-empty">'+e+'</p>'}
function results(){var k=norm(S.q),L=B.filter(function(b){return(!S.f||(S.f==="free"?state(b)[0]==="free":S.f==="kid"?b.k:b.l===S.f))&&(!k||norm(b.t+b.a).indexOf(k)>=0)});
 return '<p class="cnt" role="status">'+num(L.length)+T(" کتاب",L.length===1?" bok":" böcker")+'</p>'+list(L,T("کتابی با این نشانی پیدا نشد.","Ingen bok hittades."))}
function seg(a,v,o){return o.map(function(x){return '<button type="button" data-'+a+'="'+x[0]+'" aria-pressed="'+(v===x[0])+'"'+(a==="f"?' style="--c:#16304a"':"")+'>'+esc(x[1])+'</button>'}).join("")}
function draw(){var h='<div class="demo"><p>'+T("<b>پیش‌نمایش با کتاب‌ها و نام‌های نمونه.</b> نقش یکی را بگیرید تا ببینید او چه می‌بیند:","<b>Förhandsvisning med exempelböcker.</b> Välj vem du vill vara:")+'</p><div class="seg">'+seg("w",S.me,WHO.map(function(w){return[w,w]}))+'<button type="button" class="re" data-re="1">'+T("شروع دوباره","Börja om")+'</button></div></div>'+
  '<div class="nav" role="group">'+seg("v",S.view,[["all",T("همهٔ کتاب‌ها","Alla böcker")],["my",T("کتاب‌های من","Mina böcker")],["new",T("افزودن کتاب","Lägg till bok")]])+'</div>';
 if(S.done)h+='<p class="hp-msg ok" role="status" style="margin:0 0 12px">'+esc(S.done)+'</p>';
 if(S.view==="all")h+='<input class="find" type="search" id="fq" autocomplete="off" aria-label="'+T("جست‌وجوی کتاب یا نویسنده","Sök bok eller författare")+'" placeholder="'+T("نام کتاب یا نویسنده","Titel eller författare")+'" value="'+esc(S.q)+'"><div class="hp-tabs" role="group">'+seg("f",S.f,[["",T("همه","Alla")],["free",T("آزاد","Lediga")],["fa",T("فارسی","Persiska")],["sv",T("سوئدی","Svenska")],["kid",T("کودک","Barn")]])+'</div><div id="res">'+results()+'</div>';
 else if(S.view==="my"){var me=S.me,g=function(t,L,e){h+='<h2 class="kh">'+t+'</h2>'+list(L,e)};
  g(T("گرفته‌ام","Jag har lånat"),B.filter(function(b){return b.loan&&b.loan.to===me}),T("کتابی نزد شما نیست.","Du har inga lån."));
  g(T("در نوبتم","Jag står i kö"),B.filter(function(b){return b.q.indexOf(me)>=0}),T("در نوبت کتابی نیستید.","Du står inte i kö."));
  g(T("کتاب‌های خودم","Mina egna böcker"),B.filter(function(b){return b.o===me}),T("هنوز کتابی نگذاشته‌اید.","Du har inte lagt till någon bok."))}
 else{var f=S.fd;h+='<form class="hp-box" id="nb" novalidate style="--c:#2a8c8c"><h2>'+T("افزودن کتاب","Lägg till bok")+'</h2><div class="hp-f"><label>'+T("نام کتاب","Titel")+'<input name="t" dir="auto" maxlength="100" autocomplete="off" value="'+esc(f.t)+'"></label><label>'+T("نویسنده","Författare")+'<input name="a" dir="auto" maxlength="80" autocomplete="off" value="'+esc(f.a)+'"></label><div class="hp-ch"><label><input type="radio" name="l" value="fa"'+(f.l==="sv"?"":" checked")+'>'+T("فارسی","Persiska")+'</label><label><input type="radio" name="l" value="sv"'+(f.l==="sv"?" checked":"")+'>'+T("سوئدی","Svenska")+'</label><label><input type="checkbox" name="k"'+(f.k?" checked":"")+'>'+T("کتاب کودک","Barnbok")+'</label></div><label>'+T("یک جمله دربارهٔ کتاب (دلخواه)","En mening om boken (valfritt)")+'<input name="nt" dir="auto" maxlength="100" autocomplete="off" value="'+esc(f.nt)+'"></label></div>'+(S.bad?'<p class="hp-msg" role="alert">'+esc(S.bad)+'</p>':"")+'<div class="hp-row"><button class="hp-btn" type="submit">'+T("گذاشتن در کتابخانه","Lägg till")+'</button></div></form>'}
 h+='<details class="rules"><summary>'+T("قاعده‌ها","Regler")+'</summary><ul>'+(fa()?["هر کتاب ۳۰ روز امانت داده می‌شود و اگر کسی در نوبت نباشد، یک بار ۳۰ روز دیگر تمدید می‌شود.","هر نفر هم‌زمان ۲ کتاب می‌تواند بگیرد یا در نوبتش باشد.","زمان و جای تحویل را دو نفر در تلگرام با هم هماهنگ می‌کنند.","انجمن مسئول گم شدن یا آسیب دیدن کتاب‌ها نیست."]:["Lånetiden är 30 dagar och kan förlängas en gång om ingen står i kö.","Man kan låna eller stå i kö för högst 2 böcker samtidigt.","Kom överens om tid och plats i Telegram.","Föreningen ansvarar inte för förlorade eller skadade böcker."]).map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></details>';
 var tb=root.querySelector(".hp-tabs"),sx=tb?tb.scrollLeft:0;root.innerHTML=h;tb=root.querySelector(".hp-tabs");if(tb)tb.scrollLeft=sx}
function keep(){var f=document.getElementById("nb");if(f){var e=f.elements;S.fd={t:e.t.value,a:e.a.value,l:e.l.value,k:e.k.checked,nt:e.nt.value}}}
function book(el){var id=+el.closest(".hp-card").dataset.id;return B.filter(function(b){return b.id===id})[0]}
root.addEventListener("click",function(e){var x=e.target.closest("button");if(!x||x.type==="submit")return;var d=x.dataset,me=S.me;keep();
 if(!d.a){S.msg={};S.done="";S.bad=""}
 if(d.re){B=seed();save();S.me=WHO[0];S.view="all";S.f=S.q="";S.fd={}}
 else if(d.w)S.me=d.w;
 else if(d.v)S.view=d.v;
 else if(d.f!==undefined)S.f=d.f;
 else if(d.a){var b=book(x);S.msg={};S.done="";
  if(d.a==="want"){if(busy(me)>=MAX)S.msg[b.id]=[T("شما اکنون ۲ کتاب دارید یا در نوبتشان هستید. اول یکی را پس بدهید.","Du har redan 2 böcker eller köplatser. Lämna tillbaka en först.")];
   else{b.q.push(me);S.msg[b.id]=[b.loan||b.q.length>1?T("در نوبت نوشته شدید.","Du står nu i kö."):T("برای شما کنار گذاشته شد. در تلگرام با "+b.o+" قرار بگذارید.","Reserverad för dig. Kontakta "+b.o+" i Telegram."),1]}}
  if(d.a==="un")b.q=b.q.filter(function(n){return n!==me});
  if(d.a==="lend"){var to=b.q.shift();b.loan={to:to,due:Date.now()+DAYS*D};if(b.rd.indexOf(to)<0)b.rd.push(to);S.msg[b.id]=[T("ثبت شد. روز برگشت: ","Klart. Åter senast ")+day(b.loan.due),1]}
  if(d.a==="back"){delete b.loan;S.msg[b.id]=[b.q.length?T("برگشت. نوبت "+b.q[0]+" است.","Tillbaka. "+b.q[0]+" står på tur."):T("برگشت و دوباره آزاد است.","Tillbaka och ledig igen."),1]}
  if(d.a==="ext"){b.loan.due+=DAYS*D;b.loan.ext=1;S.msg[b.id]=[T("تا "+day(b.loan.due)+" تمدید شد.","Förlängd till "+day(b.loan.due)+"."),1]}
  if(d.a==="del"){if(!confirm(T("«"+b.t+"» از فهرست برداشته شود؟","Ta bort ”"+b.t+"”?")))return;B=B.filter(function(y){return y!==b})}
  save()}
 draw()});
root.addEventListener("input",function(e){if(e.target.id==="fq"){S.q=e.target.value;document.getElementById("res").innerHTML=results()}});
root.addEventListener("submit",function(e){e.preventDefault();var f=e.target;
 if(f.id==="nb"){keep();var d=S.fd;S.bad=!d.t.trim()?T("نام کتاب را بنویسید.","Skriv titeln."):!d.a.trim()?T("نام نویسنده را بنویسید.","Skriv författaren."):"";
  if(!S.bad){B.unshift({id:Date.now(),t:d.t.trim(),a:d.a.trim(),l:d.l,k:d.k?1:0,nt:d.nt.trim(),o:S.me,q:[],rv:[],rd:[]});save();S.fd={};S.view="all";S.f=S.q="";S.done=T("کتاب شما در کتابخانه گذاشته شد.","Boken är tillagd.")}}
 else{var b=book(f),v=f.elements.x.value.trim();if(!v)return;b.rv.push([S.me,v]);save()}
 draw()});
function setLang(l){keep();var h=document.documentElement;h.lang=l;h.dir=l==="sv"?"ltr":"rtl";S.msg={};S.done=S.bad="";document.querySelectorAll("[data-fa]").forEach(function(e){e.textContent=e.getAttribute("data-"+l)});document.querySelectorAll(".lang button").forEach(function(b){b.classList.toggle("on",b.dataset.l===l)});try{localStorage.setItem("lang",l)}catch(e){}draw()}
document.querySelectorAll(".lang button").forEach(function(b){b.onclick=function(){setLang(b.dataset.l)}});
draw();try{if(localStorage.getItem("lang")==="sv")setLang("sv")}catch(e){}
})();
