/* محرّك صفحات هبوط الجسمي — go.aljassmi.shop/<عطر>/
   كل صفحة تعرّف window.LP (المحتوى) وهذا الملف يبني الصفحة والطلب والعروض.
   القواعد: لا أرقام وهمية، الأسعار من الموقع، الآراء حقيقية بس. */
(function(){
"use strict";
var LP=window.LP, CAT=window.CAT||{}, $=function(s,r){return(r||document).querySelector(s)}, $$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var RELAY="https://script.google.com/macros/s/AKfycbzCI8ZMLFJSYv1Bxrq01OtwmTzFmahi41_Ii9qMr-WVUacFA4u-e7E7tghx_Dbqhd6wXg/exec";
/* وضع التجربة: على localhost أو ?test=1 ما ينرسل طلب ولا عدّاد ولا بكسل */
var TEST=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||/[?&]test=1(&|$)/.test(location.search);
var WA="9647760060015";
var SHIP=5000, DISC={1:0,2:18000,3:40000}, HAIR={was:58000,price:28000,items:[
  {id:"urban",name:"أوربان",d:"منعش ونظيف"},{id:"chic",name:"شيك",d:"ناعم وأنثوي"},{id:"silky",name:"سيلكي",d:"حريري ودافئ"},{id:"majestic",name:"ماجيستك",d:"فخم وعميق"}]};
var money=function(n){return Number(n).toLocaleString("en-US")};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var ME=CAT[LP.slug]||{};
/* 2026-11-26 (محمد): كود خصم حسن الحجاج بالهيبة بس: HH15 ينزل 15,000 فوق العرض الموجود. بالفورم «عندك كود خصم؟» أو بالرابط ?code=HH15 */
var CPNS={"bf-haiba":{HH15:{off:15000,by:"حسن الحجاج"}}}[LP.slug]||null, CPN=null;
function cpnOff(){return CPN?CPN.off:0}
var X=window.LPX||{}; // 2026-11-24: أقسام خاصة لصفحة وحدة (فيرونتي) بدون ما تتأثر الباقي
if(LP.cls)document.documentElement.classList.add(LP.cls);
var ICON={
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  tel:'<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  ig:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg>',
  test:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></svg>',
  cash:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
  truck:'<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  sndOff:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/></svg>',
  sndOn:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
};

/* ===== السلة: كمية العطر نفسه (1/2/3) + عطور ثانية ينضافن بخصم إضافي =====
   الخصم حسب عدد العطور بالطلب: 2 → 18,000 · 3 → 40,000 · وكل عطر بعدها +18,000 */
var BASE=(LP.bundle?LP.bundle.items:[LP.slug]).slice(), EXTRA=[], SEL=0, PICKED=false;
var U=LP.bundle?LP.bundle.price:CAT[LP.slug].price, W=LP.bundle&&LP.bundle.was||U;
function dN(n){return n<=1?0:n===2?DISC[2]:DISC[3]+(n-3)*DISC[2]}
var TIERS=LP.tiers||(LP.bundle?[{q:1,price:U}]:[1,2,3].map(function(q){return{q:q,price:q*U-dN(q)}}));
/* 2026-12-01 (محمد): فيرونتي: القطعتين جاهزة (selAt) + التوصيل مجاني من freeShipQ قطع. باقي الصفحات ما تتأثر */
if(LP.selAt&&TIERS[LP.selAt])SEL=LP.selAt;
/* 2026-12-02 (محمد): صفحات العطور المفردة (xFlat): إذا ضاف أي عطر ثاني التوصيل مجاني */
/* 2026-12-03 (محمد): LP.xNoShip = إضافة عطر ثاني تعطي الخصم بس، بلا توصيل مجاني (نبض) */
/* 2026-12-19 (محمد: «رتب كلشي» + «بقي مع نبض»): قاعدة وحدة بكل مكان (الصفحات والرئيسية): شي واحد (قطعة أو باقة) = توصيل 5,000؛ شيئين أو أكثر (قطعتين، عطرين، باقتين…) = التوصيل مجاني */
function nnq(q){return q+EXTRA.length} /* كم شي بالطلب: كل قطعة أو باقة (عرض «نبض + فيرونتي» = شي واحد) + كل عطر مضاف */
function shipFor(q){return (LP.freeShipQ||LP.xFlat)&&nnq(q)>=2?0:SHIP}
function qty(){return TIERS[SEL].q}
/* 2026-12-05 (محمد): كرت «عطرين سوا» (tier.with=[عطر ثاني من CAT] + tier.was): العطر نفسه + عطر ثاني بسعر واحد (نبض + فيرونتي). بلا with الصفحات ما تتأثر */
function tWith(t){return (t&&t.with)||[]}
function tWas(t){return t.was||W*t.q}
function tName(t){return t&&t.with?(t.title||unitName(t.q)):unitName(t?t.q:1)}
function items(){var a=[];for(var i=0;i<qty();i++)a=a.concat(BASE);return a.concat(tWith(TIERS[SEL])).concat(EXTRA)}
function sum(){return items().reduce(function(a,s){return a+(CAT[s]?CAT[s].price:0)},0)}
function exSum(){return EXTRA.reduce(function(a,s){return a+CAT[s].price},0)}
function total(){return total0()-cpnOff()}
/* 2026-12-02 (محمد): LP.xFlat = خصم ثابت مرة وحدة على المجموع إذا ضاف أي عطر ثاني (صفحات العطور المفردة). باقي الصفحات ما تتأثر */
/* 2026-12-19 محمد: «الـ5,000 هيه نفسها مال التوصيل» — ماكو خصم إضافة عطر؛ العطر الثاني يخلي التوصيل مجاني بس */
function xOff(){return LP.xFlat?0:EXTRA.length*DISC[2]}
function exWas(){return EXTRA.reduce(function(a,s){return a+(CAT[s].was>CAT[s].price?CAT[s].was:CAT[s].price)},0)}
function total0(){if(LP.bundle)return TIERS[SEL].price+exSum()-xOff();
  return U*qty()+exSum()-dN(qty()+EXTRA.length)}
function disc(){return sum()-total()}
function unitName(q){if(LP.units&&LP.units[q-1])return LP.units[q-1];return LP.bundle?(q===1?"عرض واحد":q===2?"عرضين":q+" عروض"):(q===1?"عطر واحد":q===2?"عطرين":q+" عطور")}

/* ===== البناء ===== */
/* 2026-12-12 سرعة (محمد «ولا صفحة بطيئة»): html.cvo = الأقسام تحت الهيرو ما تنرسم قبل أول رسم (content-visibility بـ style.css).
   تنشال بعد load، أو أول ضغطة بأي مكان (قبل ما زر «اطلب» ينزل)، حتى النزول للفورم يبقى بالضبط. إذا الرابط بيه #قسم ما نشغّلها */
if(!location.hash)(function(){var h=document.documentElement,off=function(){h.classList.remove("cvo");document.removeEventListener("click",off,true)};
  h.classList.add("cvo");document.addEventListener("click",off,true);
  var later=function(){(window.requestIdleCallback||function(f){setTimeout(f,200)})(off,{timeout:1500})};
  if(document.readyState==="complete")later();else addEventListener("load",later)})();
document.documentElement.style.setProperty("--ac",LP.theme.ac);
document.documentElement.style.setProperty("--acs",LP.theme.acs);
var A=[];
A.push('<div class="ticker" aria-hidden="true"><div class="t">'+[0,1,2].map(function(){return["تجرّب التستر قبل لا تدفع","ضمان 7 أيام استبدال واسترجاع","توصيل لكل المحافظات 5,000","بغداد خلال 18 ساعة","الدفع عند الاستلام"].map(function(t){return"<span>"+t+"</span>"}).join("")}).join("")+'</div></div>');
A.push('<header class="wrap hdr"><img src="../lp/logo.webp" width="34" height="30" alt="الجسمي"><b>دار الجسمي للعطور</b></header>');

// الهيرو
var V2=!!LP.v2; // 2026-11-22: ترتيب مبسّط (الهيبة أولاً): سعر بلوحات + 3 ضمانات تحت السعر + ختم الضمان الذهبي + دليل
/* 2026-12-03 (محمد): LP.glint = لمعة على الذهبي بصورة الهيرو. pts=[يسار%,فوك%,حجم%,تأخير ث] · sweep=[يسار%,فوك%,عرض%,طول%,"polygon"] */
function GLINT(g){var h="";(g.pts||[]).forEach(function(p){h+='<i class="glint" style="left:'+(+p[0])+'%;top:'+(+p[1])+'%;width:'+(+p[2])+'%;animation-delay:'+(1.8+(+p[3]||0))+'s"></i>'});var s=g.sweep;if(s){var pg=String(s[4]||"").replace(/[^0-9.%, ]/g,"");h+='<i class="gsweep" style="left:'+(+s[0])+'%;top:'+(+s[1])+'%;width:'+(+s[2])+'%;height:'+(+s[3])+'%;animation-delay:'+(1.8+(+s[5]||0))+'s'+(pg?';clip-path:polygon('+pg+');-webkit-clip-path:polygon('+pg+')':'')+'"></i>'}return h}
var SEAL='<div class="seal" aria-label="الضمان الذهبي 7 أيام"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DE8D"/><stop offset=".5" stop-color="#D4A845"/><stop offset="1" stop-color="#A97A22"/></linearGradient></defs><path fill="url(#sg)" d="'+(function(){var d="",n=16;for(var i=0;i<n*2;i++){var r=i%2?50:59,a=Math.PI*i/n-Math.PI/2;d+=(i?"L":"M")+(60+r*Math.cos(a)).toFixed(1)+" "+(60+r*Math.sin(a)).toFixed(1)}return d+"Z"})()+'"/><circle cx="60" cy="60" r="43" fill="none" stroke="rgba(255,248,225,.75)" stroke-width="1.5" stroke-dasharray="2 3"/></svg><div class="st"><small>الضمان الذهبي</small><b class="n">7</b><small>أيام</small></div></div>';
var COMP=!!(LP.bundle&&LP.img&&LP.img.btl);
var bt=LP.bundle&&!COMP?LP.bundle.items.map(function(s,i){return'<img class="btl b'+(i+1)+'" src="'+CAT[s].img+'" alt="عطر '+CAT[s].name+'">'}).join(""):'<img class="btl" src="'+LP.img.btl+'" alt="عطر '+LP.name+'" fetchpriority="high">';
var RT=LP.rating?'<a class="rt" href="#rev"><span class="st">★★★★★</span><b class="n">'+LP.rating.avg+'</b><span>· <b class="n">'+LP.rating.n+'</b> تقييم من زبائن حقيقيين</span></a>':"";
if(V2) A.push('<section class="hero v2"><div class="wrap"><div class="en">'+esc(LP.en)+'</div><h1>'+esc(LP.name)+'</h1>'+RT+'<p class="tag">'+LP.hero.tag+'</p>'+
  (LP.cine?'<div class="stage cine"><img class="cimg" src="'+LP.cine+'" alt="'+esc(LP.name)+'" fetchpriority="high">'+(LP.glint?GLINT(LP.glint):"")+SEAL+'</div>':'<div class="stage'+(COMP?" comp":LP.bundle?" pair":"")+'"><canvas class="fx"></canvas><div class="halo"></div><div class="plinth"></div>'+bt+SEAL+'<div class="spec">'+LP.spec.map(function(s){return"<span>"+s+"</span>"}).join("")+'</div></div>')+(X.afterStage||"")+
  '<p class="sub">'+LP.hero.sub+'</p>'+
  '<div class="pp" id="pp"></div>'+
  '<a class="cta" href="#order" data-go>اطلب هسه، <small>تدفع عند الاستلام</small></a>'+
  // 2026-11-25 (محمد): إثبات بأول شاشتين — كروت نص من رسائل الزباين الحقيقية (نفس LP.quotes) تنسحب يمين ويسار تحت كروت السعر، والفورم يبقى بمكانه
  (LP.heroQ&&LP.quotes&&LP.quotes.length?'<div class="hshots"><div class="hsh-h"><b>شنو كالوا زباينا</b><a href="#rev">شوف السكرينات ←</a></div><div class="hsrow">'+LP.quotes.slice(0,LP.heroQ).map(function(q){return'<div class="qt hq"><div class="st">★★★★★</div><p>«'+esc(q[0])+'»</p><div class="w"><span>'+(LP.qWho||"زبون من زبائن الجسمي")+'</span>'+(q[1]?"<em>"+esc(q[1])+"</em>":"")+'</div></div>'}).join("")+'</div></div>':"")+
  '<div class="g3">'+[[ICON.test,"توصلك ويّا تيستر","تشمها كبال المندوب قبل لا تدفع"],[ICON.back,"7 أيام تبدّل أو ترجّع","حتى لو فاتحها"],[ICON.cash,"الدفع عند الاستلام","ما تدفع ولا دينار هسه"]].map(function(g){return'<div class="g"><i>'+g[0]+'</i><b>'+g[1]+'</b><span>'+g[2]+'</span></div>'}).join("")+'</div>'+
  '<div class="proof"><div class="pf"><b>+<span class="n">579,000</span> طلب</b><small>خلال 2026 · لكل العراق</small></div><div class="pf" id="live" hidden><span class="dot"></span><b><span class="n" id="liveNow"></span> يتصفحون هسه</b></div></div></div></section>');
else A.push('<section class="hero"><div class="wrap"><div class="en">'+esc(LP.en)+'</div><h1>'+esc(LP.name)+'</h1><p class="tag">'+LP.hero.tag+'</p>'+
  '<div class="stage'+(COMP?" comp":LP.bundle?" pair":"")+'"><canvas class="fx"></canvas><div class="halo"></div><div class="plinth"></div>'+bt+'<div class="spec">'+LP.spec.map(function(s){return"<span>"+s+"</span>"}).join("")+'</div></div>'+
  '<p class="sub">'+LP.hero.sub+'</p>'+
  '<div class="proof"><div class="pf"><b>+<span class="n">579,000</span> طلب</b><small>خلال 2026 · لكل العراق</small></div><div class="pf" id="live" hidden><span class="dot"></span><b><span class="n" id="liveNow"></span> يتصفحون هسه</b></div></div>'+
  '<div class="pricebox"><div class="now"><small>السعر</small><span class="n" id="hNow"></span> <span class="u">د.ع</span></div><div class="note" id="hNote"></div></div>'+
  '<a class="cta" href="#order" data-go>اطلب هسه <small>· تدفع عند الاستلام</small></a>'+
  '<div class="chips"><span class="chip">'+ICON.test+'جرّب التستر قبل الدفع</span><span class="chip">'+ICON.back+'ضمان 7 أيام</span><span class="chip">'+ICON.truck+'5,000 لكل العراق</span></div></div></section>');

// V2: شنو بالباقة وشوكت تستخدم كل عطر
var iBox=-1,iOrd=-1;
if(X.box){iBox=A.length;A.push(X.box);if(X.more)A.push.apply(A,X.more)}
if(V2&&LP.inBox&&!X.box){iBox=A.length;A.push('<section class="sec" id="box"><div class="wrap"><div class="reveal"><div class="kick">شنو بالباقة؟</div><h2 class="h2">'+(LP.inBoxH||"كل عطر وشوكت تستخدمه")+'</h2>'+(LP.inBoxLead?'<p class="lead">'+LP.inBoxLead+'</p>':"")+'</div><div class="ibx">'+
  LP.inBox.map(function(c){return'<div class="ib reveal"><div class="im">'+(c.img?'<img loading="lazy" src="'+c.img+'" alt="'+esc(c.name)+'">':"")+'</div><div class="tx"><b>'+esc(c.name)+'</b><em>'+esc(c.role)+'</em>'+(c.smell?'<p class="wh"><span>شلون ريحته؟</span>'+c.smell+'</p>':"")+'<p class="wh"><span>شوكت تستخدمه؟</span>'+c.when+'</p>'+(c.when2&&c.when2.length?'<div class="moms">'+c.when2.map(function(n){return"<span>"+n+"</span>"}).join("")+'</div>':"")+(c.notes&&c.notes.length?'<div class="notes"><i>بيه</i>'+c.notes.map(function(n){return"<span>"+n+"</span>"}).join("")+'</div>':"")+(c.say&&c.say.length?'<div class="say"><span>شنو كالوا عنه</span>'+c.say.map(function(q){return'<p><i>★★★★★</i>«'+esc(q[0])+'»<small>'+esc(q[1]||"زبون · رسالة حقيقية")+'</small></p>'}).join("")+'</div>':"")+'</div></div>'}).join("")+
  '</div></div></section>')}

// الريلز (ناس حقيقيين) — بعد الهيرو مباشرة لأن الوجه الحقيقي أقوى دليل
function reelHtml(r){return'<div class="reel"><video muted loop playsinline preload="none" data-poster="'+r[0]+'.jpg" src="'+r[0]+'.mp4"></video><button class="snd" aria-label="الصوت">'+ICON.sndOff+'</button><div class="lab"><b>'+esc(r[1])+'</b><span>'+esc(r[2])+'</span></div></div>'}
if(LP.reels&&LP.reels.length) A.push('<section class="sec dark" id="reels"><div class="wrap reveal"><div class="kick">'+(LP.reelsK||"ناس حقيقيين، مو ممثلين")+'</div><h2 class="h2">'+(LP.reelsH||"شوف شنو كالوا عنه")+'</h2></div><div class="rail" id="rail">'+
  LP.reels.map(reelHtml).join("")+
  '</div><p class="hint">اضغط على الفيديو حتى تسمع الصوت</p></section>');

// رحلة الرشّة
if(!V2) A.push('<section class="sec" id="smell"><div class="wrap"><div class="reveal"><div class="kick">'+(LP.journeyK||"شلون رائحته؟")+'</div><h2 class="h2">'+(LP.journeyH||"رشّة وحدة… وثلاث مراحل")+'</h2><p class="lead">'+(LP.journeyLead||"اضغط على كل مرحلة وشوف شنو تشم.")+'</p></div><div class="journey">'+
  LP.journey.map(function(j,i){return'<div class="stage3 reveal'+(i===0?" on":"")+'" data-i="'+i+'"><div class="tm">'+(j.img?'<img loading="lazy" src="'+j.img+'" alt="">':'<i></i>')+'<span>'+j.t+'</span></div><div><b>'+j.h+'</b><p>'+j.p+'</p><div class="notes">'+j.notes.map(function(n){return"<span>"+n+"</span>"}).join("")+'</div></div></div>'}).join("")+
  '</div>'+(LP.img.ing?'<div class="ingimg reveal"><img loading="lazy" src="'+LP.img.ing+'" alt="مكونات '+esc(LP.name)+'"></div>':"")+'</div></section>');

// القصة
if(!V2) A.push('<section class="sec dark" id="story"><div class="wrap reveal"><div class="kick">'+(LP.story.k||"القصة")+'</div><h2 class="h2">'+LP.story.h+'</h2><div class="story">'+
  LP.story.ps.map(function(p,i){return i===LP.story.qAt?'<p class="q">'+p+'</p>':"<p>"+p+"</p>"}).join("")+'</div>'+
  '<div class="facts">'+LP.story.facts.map(function(f){return"<div><small>"+f[0]+"</small><b>"+f[1]+"</b></div>"}).join("")+'</div></div></section>');

// اختبار المطابقة
if(!V2) A.push('<section class="sec" id="quiz"><div class="wrap"><div class="reveal"><div class="kick">30 ثانية</div><h2 class="h2">هل '+esc(LP.quizName||LP.name)+(LP.bundle?' باقتك؟':' عطرك؟')+'</h2><p class="lead">3 أسئلة وتعرف. وإذا مو إلك، نكلك بصراحة شنو يناسبك أكثر.</p></div><div class="quiz reveal" id="qz"></div><p class="disc">النتيجة حسب أجوبتك وشخصية كل عطر من وصف الدار.</p></div></section>');

// يناسبك / ما يناسبك
if(!V2) A.push('<section class="sec" style="padding-top:0"><div class="wrap reveal"><div class="kick">بصراحة</div><h2 class="h2">'+(LP.bundle?'لِمَن هذي الباقة؟':'لِمَن هذا العطر؟')+'</h2><div class="fit"><div class="c yes"><h3>يناسبك إذا</h3><ul>'+LP.fit.yes.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></div><div class="c no"><h3>ما ننصحك بيه إذا</h3><ul>'+LP.fit.no.map(function(x){return"<li>"+x+"</li>"}).join("")+'</ul></div></div></div></section>');

// V2: الدليل — فيديوهات الضمان والفرع الحقيقي
if(V2&&LP.proof&&LP.proof.length) A.push('<section class="sec dark" id="proof"><div class="wrap reveal"><div class="kick">'+(LP.proofK||"ليش تطمّن؟")+'</div><h2 class="h2">'+(LP.proofH||"أني أضمنلك التجربة")+'</h2>'+(LP.proofLead?'<p class="lead">'+LP.proofLead+'</p>':"")+'</div><div class="rail">'+
  LP.proof.map(reelHtml).join("")+'</div><p class="hint">اضغط على الفيديو حتى تسمع الصوت</p>'+
  '<div class="wrap"><div class="gbox"><h3>وبعد الاستلام، عندك 7 أيام</h3><ul><li>تبدّل أو ترجّع حتى لو فاتح العطر.</li><li>الاستبدال بأي فرع من فروع الدار، حتى لو طلبت أونلاين.</li><li>أول استبدال أو استرجاع بالتوصيل علينا.</li></ul></div></div></section>');

// الآراء
if((LP.shots&&LP.shots.length)||(LP.quotes&&LP.quotes.length)) A.push('<section class="sec" id="rev" style="background:#f3ebe2"><div class="wrap reveal"><div class="kick">'+(LP.revK||"رسائل زبائن حقيقيين")+'</div><h2 class="h2">'+(LP.revH||"شنو كتبولنا بعد ما وصلهم")+'</h2>'+(LP.rating?'<div class="rsum"><b class="n">'+LP.rating.avg+'</b><div><span class="st">★★★★★</span><small>من <b class="n">'+LP.rating.n+'</b> '+(LP.rsumTxt||"تقييم على الباقة")+'</small></div></div>':"")+(V2&&!LP.shotsN&&LP.shots&&LP.shots.length>2?'<p class="lead" style="margin-top:10px">اسحب وشوف <b class="n">'+LP.shots.length+'</b> رسالة مثل ما وصلتنا ←</p>':"")+'</div>'+
  (V2&&LP.revVids&&LP.revVids.length?'<div class="rail">'+LP.revVids.map(reelHtml).join("")+'</div>':"")+
  (V2&&LP.shotsN&&LP.shots&&LP.shots.length?'<div class="wrap"><div class="sgrid" id="sgrid">'+LP.shots.map(function(s,i){return'<div class="shot"'+(i>=LP.shotsN?' hidden':'')+'><img loading="lazy" src="'+s+'" alt="رسالة زبون"></div>'}).join("")+'</div>'+(LP.shots.length>LP.shotsN?'<button class="more" id="moreS">للمزيد (<span class="n">'+(LP.shots.length-LP.shotsN)+'</span> رسالة ثانية)</button>':"")+'</div>':
  LP.shots&&LP.shots.length?'<div class="shots">'+LP.shots.map(function(s){return'<div class="shot"><img loading="lazy" src="'+s+'" alt="رسالة زبون"></div>'}).join("")+'</div>':"")+
  '<div class="wrap"><div class="quotes" id="quotes"></div><button class="more" id="moreQ">اعرض كل الرسائل</button><p class="disc">'+(LP.revDisc||"الرسائل منقولة مثل ما وصلتنا. الأسماء والصور بالسكرينات منشورة بموافقة أصحابها.")+'</p></div></section>');

// الأمان
if(!V2) A.push('<section class="sec dark" id="safe"><div class="wrap reveal"><div class="kick">المخاطرة علينا</div><h2 class="h2">ما تدفع على شي ما جرّبته</h2><div class="steps">'+
  [["1","تطلب من هنا بدقيقة","بس اسمك ورقمك وعنوانك. ما تدفع شي هسه."],["2","يوصلك المندوب ويّا تستر","تجرب العطر قدامه قبل لا تفتح علبتك."],["3","تدفع إذا عجبك","ما عجبك؟ ترجّعه بمكانه وما تدفع ولا دينار."]].map(function(s){return'<div class="st3"><div class="k">'+s[0]+'</div><div><b>'+s[1]+'</b><p>'+s[2]+'</p></div></div>'}).join("")+
  '</div><div class="gbox"><h3>وبعد الاستلام، عندك 7 أيام</h3><ul><li>الاستبدال مفتوح وبأي فرع من فروع الدار، حتى لو طلبت أونلاين.</li><li>أول استبدال أو استرجاع بالتوصيل علينا.</li><li>نقبل فاتورة الفرع أو فاتورة التوصيل، أو حتى صورتها.</li></ul><div class="dl"><div><small>التوصيل</small><b class="n">5,000</b></div><div><small>بغداد</small><b>خلال 18 ساعة</b></div><div><small>المحافظات</small><b>24–48 ساعة</b></div></div></div></div></section>');

// الطلب + مكوّن العرض
// V2: وين تلكانا — الفرع الرئيسي + رقم + انستغرام
if(V2&&LP.contact){var C=LP.contact;A.push('<section class="sec" id="where"><div class="wrap reveal"><div class="kick">'+(LP.whereK||"وين تلكانا")+'</div><h2 class="h2">'+(LP.whereH||"فرعنا الرئيسي بالمنصور")+'</h2></div>'+(LP.whereReel?'<div class="rail one">'+reelHtml(LP.whereReel)+'</div>':"")+'<div class="wrap"><div class="places">'+
  C.places.map(function(p){return'<a class="place" target="_blank" rel="noopener" href="https://maps.google.com/?q='+encodeURIComponent("دار الجسمي للعطور "+p[1])+'"><i>'+ICON.pin+'</i><span><b>'+esc(p[0])+'</b><em>'+esc(p[1])+'</em><small>'+esc(p[2])+'</small></span></a>'}).join("")+'</div>'+
  '<div class="cbtn"><a href="tel:'+C.phone+'"><i>'+ICON.tel+'</i><span>اتصل بينا<b class="n">'+C.phone+'</b></span></a><a target="_blank" rel="noopener" href="'+C.ig+'"><i>'+ICON.ig+'</i><span>شوفنا بالانستغرام<b>@'+esc(C.igName)+'</b></span></a></div></div></section>')}
iOrd=A.length;A.push('<section class="order dark" id="order"><div class="wrap"><div class="kick">اطلب</div><h2 class="h2">'+(LP.bundle?"ثبّت العرض":"اختار عرضك")+'</h2><p class="lead">'+(LP.orderLead||'عطرين بخصم <b class="n">18,000</b>، و3 بخصم <b class="n">40,000</b>. وحدة إلك، والباقي هدية لناس تحبهم.')+'</p>'+
  '<div class="tiers" id="tiers"></div>'+
  '<div class="build"'+(LP.noExtras?' hidden':'')+'><div class="pick-h" id="pickH"></div><p class="pick-l" id="pickL"></p><div class="picks" id="picks"></div><div class="chosen" id="chosen"></div></div>'+
  '<form class="form" id="form" novalidate><div class="f"><label for="nm">الاسم</label><input id="nm" autocomplete="name" placeholder="اسمك الكامل"><div class="em">اكتب اسمك</div></div>'+
  '<div class="f"><label for="ph">رقم الموبايل</label><input id="ph" inputmode="numeric" autocomplete="tel" placeholder="07xxxxxxxxx" dir="ltr" style="text-align:right"><div class="hint" id="phHint"></div><div class="em" id="phMsg">اكتب رقم عراقي صحيح يبدي بـ07</div></div>'+
  '<button type="button" class="ph2b" id="ph2b">+ عندك رقم ثاني؟ <small>(اختياري)</small></button><div class="f" id="ph2f" hidden><label for="ph2">رقم ثاني <small>(اختياري)</small></label><input id="ph2" inputmode="numeric" autocomplete="tel" placeholder="07xxxxxxxxx" dir="ltr" style="text-align:right"><div class="hint">إذا رقمك الأول طافي أو خارج التغطية نتصل على هذا</div><div class="em">الرقم الثاني لازم 11 رقم يبدي بـ07، ومو نفس الأول</div></div>'+
  '<div class="f"><label for="gv">المحافظة</label><select id="gv"><option value="">اختار المحافظة</option></select><div class="em">اختار المحافظة</div></div>'+
  '<div class="f"><label for="ad">العنوان</label><textarea id="ad" placeholder="المنطقة، أقرب نقطة دالة"></textarea><div class="em">اكتب العنوان</div></div>'+
  (CPNS?'<button type="button" class="ph2b" id="cpB">عندك كود خصم؟</button><div class="f cpf" id="cpF" hidden><label for="cp">كود الخصم</label><div class="cprow"><input id="cp" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="اكتب الكود" dir="ltr"><button type="button" id="cpGo">طبّق</button></div><div class="hint" id="cpMsg"></div></div>':"")+
  '<div class="osum" id="osum"></div><button class="submit" id="sub" type="submit">ثبّت الطلب · الدفع عند الاستلام</button>'+
  '<div class="osafe"><span>✓ تجرب التستر قبل الدفع</span><span>✓ ضمان 7 أيام</span><span>✓ نتصل بيك نأكد</span></div></form></div></section>');

// الأسئلة
var FAQ=[["ما أكدر أشمّه من الموبايل… شلون أعرف إذا يعجبني؟","ما تحتاج تخمّن. المندوب يوصل ويّا تستر زجاجي، تجربه قدامه بدون ما تفتح علبة العطر. إذا ما ناسبك، ترفض الطلب بمكانه وما تدفع شي."],
  ["عجبني بالتستر، وبعدين غيّرت رأيي؟","عندك 7 أيام من يوم الاستلام. الاستبدال مفتوح وبأي فرع من فروع الدار حتى لو طلبت أونلاين، وأول استبدال أو استرجاع بالتوصيل علينا."]]
  .concat(LP.faq||[]).concat([
  ["شلون يشتغل خصم العطرين والثلاثة؟","أي عطرين من الدار بنفس الطلب ينزل المجموع 18,000، و3 عطور ينزل 40,000. تكدر تاخذ نفس العطر مرتين (واحد هدية) أو تخلط."],
  ["شوكت يوصلني؟ وبكم التوصيل؟","التوصيل 5,000 د.ع لكل المحافظات. ببغداد خلال 18 ساعة من تأكيد الطلب، وباقي المحافظات 24 إلى 48 ساعة. المندوب يتصل بيك قبل ما يوصل."],
  ["لازم أدفع هسه؟","لا. تدفع نقداً للمندوب بعد ما تجرب التستر. بعد ما ترسل الطلب نتصل بيك نأكد العنوان."]]).filter(function(f){return !(LP.bundle&&f[0].indexOf("خصم العطرين")>=0)});
if(LP.faqOnly) FAQ=LP.faq;
A.push('<section class="sec" id="faq"><div class="wrap"><div class="kick">قبل لا تطلب</div><h2 class="h2">أسئلة تدور براسك</h2><div style="margin-top:14px">'+FAQ.map(function(q,i){return'<details class="qa"'+(i===0?" open":"")+'><summary>'+q[0]+'<i></i></summary><p>'+q[1]+'</p></details>'}).join("")+'</div><a class="cta" href="#order" data-go>اطلب '+esc(LP.name)+'</a></div></section>');

A.push('<footer class="foot"><div class="wrap"><img src="../lp/logo-light.webp" width="49" height="44" loading="lazy" alt="الجسمي"><b>دار الجسمي للعطور</b><p>العطر تجربة، مو اختيار.</p>'+(LP.contact?'<p class="fc">فرع المنصور: مقابل مول المنصور<br>الشركة الرئيسية: الكرادة خارج، مقابل نادي الهندية<br><a href="tel:'+LP.contact.phone+'" class="n">'+LP.contact.phone+'</a> · <a href="'+LP.contact.ig+'" target="_blank" rel="noopener">انستغرام</a></p>':"")+'<div class="others">'+(window.PAGES||[]).filter(function(p){return p[0]!==LP.slug}).map(function(p){return'<a href="../'+p[0]+'/">'+p[1]+'</a>'}).join("")+'</div><div class="soc" aria-label="تابعنا"><small>تابعنا</small><div><a href="https://www.instagram.com/aljassmi_company" target="_blank" rel="noopener" aria-label="انستغرام" title="انستغرام"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg></a><a href="https://www.tiktok.com/@aljassmi_company" target="_blank" rel="noopener" aria-label="تيك توك" title="تيك توك"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.6 2.5c.35 2.3 1.75 3.85 4.15 4.05v3.3c-1.55.05-2.95-.45-4.15-1.25v6.35A6.3 6.3 0 1 1 10.3 8.7v3.4a2.95 2.95 0 1 0 2.95 2.85V2.5z"/></svg></a><a href="https://www.facebook.com/aljassmiicompany" target="_blank" rel="noopener" aria-label="فيسبوك" title="فيسبوك"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M13.6 21.5v-7.9h2.7l.4-3.2h-3.1V8.4c0-.9.3-1.6 1.6-1.6h1.7V4a22 22 0 0 0-2.5-.13c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.8v7.9z"/></svg></a><a href="https://t.me/aljassmiLTD" target="_blank" rel="noopener" aria-label="تيليغرام" title="تيليغرام"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.7 3.6 2.9 10.5c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.8 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.2c.3-1.3-.5-1.8-1.6-1.4zM9.4 13.5l8.3-5.3c.4-.2.7-.1.4.2l-7 6.4-.3 3.1z"/></svg></a><a href="https://x.com/aljassmiuae" target="_blank" rel="noopener" aria-label="إكس" title="إكس"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.6 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L1.7 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.1 4.7H5.3z"/></svg></a><a href="https://www.linkedin.com/company/aljassmi-company/" target="_blank" rel="noopener" aria-label="لينكدإن" title="لينكدإن"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4.2 9h3.4v11H4.2zM5.9 3.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9.7 9h3.3v1.5h.05c.45-.85 1.6-1.75 3.3-1.75 3.5 0 4.15 2.3 4.15 5.3V20h-3.4v-5.3c0-1.25 0-2.9-1.75-2.9s-2.05 1.4-2.05 2.8V20H9.7z"/></svg></a></div></div></div></footer>');
A.push('<div class="sticky" id="sticky"><div class="in"><div class="pr"><small id="stLab">'+esc(LP.name)+'</small><b><span id="stPr"></span> <small>د.ع</small></b></div><a class="go" href="#order" data-go>'+(V2?'اطلب هسه<small>تدفع عند الاستلام</small>':'اطلب هسه')+'</a></div></div><div class="modal" id="up"><div class="sheet" id="upSheet"></div></div>');
if(LP.formEarly&&iBox>=0&&iOrd>iBox){var OS=A.splice(iOrd,1)[0];A.splice(iBox+1,0,OS)} // 2026-11-24: الفورم بعد شرح العطور مباشرة (92% ما يوصلون للفورم بالشاشة 7)
document.getElementById("app").innerHTML=A.join("");
// 2026-11-25 (محمد): بعد السلم السعري ← الفيديوات ← الآراء المكتوبة ← باقي المسار. صفحات v1 الطلب ينصعد بعد الهيرو مباشرة
if(LP.vidsUp){var _od=document.getElementById("order");if(_od){var _p=_od.parentNode,_hr=_p.querySelector(":scope > section.hero");if(!V2&&_hr)_p.insertBefore(_od,_hr.nextSibling);var _l=_od;["reels","rev"].forEach(function(k){var x=document.getElementById(k);if(x&&x.parentNode===_p){_p.insertBefore(x,_l.nextSibling);_l=x}})}}
// 2026-12-01 (محمد): الآراء قبل السعر (revTop): راس الآراء + سكرينات الزبائن ينصعدون قبل الطلب حتى القرار يجي بعد ما يشوف آراء الناس. الباقي (الرسائل والآراء المكتوبة) يبقى بمكانه
if(LP.revTop){var _rv=document.getElementById("rev"),_o2=document.getElementById("order");if(_rv&&_o2){var _rt=document.createElement("section");_rt.className="sec";_rt.id="revTop";_rt.style.background="#f3ebe2";var _k=_rv.querySelector(":scope > .wrap"),_r=_rv.querySelector(":scope > .rail");if(_k)_rt.appendChild(_k);if(_r)_rt.appendChild(_r);var _hr2=LP.revFirst&&_o2.parentNode.querySelector(":scope > section.hero");if(_hr2)_hr2.parentNode.insertBefore(_rt,_hr2.nextSibling);else _o2.parentNode.insertBefore(_rt,_o2);[].forEach.call(document.querySelectorAll('a[href="#rev"]'),function(x){x.setAttribute("href","#revTop")})}}
// 2026-12-01 (محمد): الهيبة مثل فيرونتي: أول ما تنفتح الصورة ما تطلع أسعار. noHeroPrice يشيل كروت السعر وزر الطلب من الهيرو (تبقى آراء الزبائن تحت الصورة)، وrevFirst يحط سكرينات الآراء بعد الهيرو مباشرة، بعدها التفاصيل، وبعدها السعر
if(LP.noHeroPrice){var _pp=document.getElementById("pp");if(_pp){var _hc=_pp.parentNode.querySelector(":scope > a.cta");_pp.remove();if(_hc)_hc.remove()}}
// 2026-12-07 (محمد): الهيبة مثل فيرونتي الحالية: آراء الزباين أول، وبعدها كروت السعر وزر «اطلب» بأول شاشتين (qFirst)
if(LP.qFirst){var _hs=document.querySelector(".hero .hshots"),_p2=document.getElementById("pp");if(_hs&&_p2)_p2.parentNode.insertBefore(_hs,_p2)}
// 2026-11-25 (محمد): قياس وصول الأقسام: كل قسم رئيسي يدز حدث بكسل واحد أول ما 30% منه يدخل الشاشة: Sec_<الصفحة>_<ترتيبه>_<القسم>. الترتيب يتحسب لحظة الوصول (fer.js يعيد الترتيب بعدين)
(function(){if(!window.IntersectionObserver)return;var app=document.getElementById("app");if(!app)return;var seen={};
  function tops(){return [].filter.call(app.querySelectorAll("section"),function(s){return !(s.parentNode&&s.parentNode.closest&&s.parentNode.closest("section"))})}
  function key(s){if(s.id)return s.id;var c=[].filter.call(s.classList,function(x){return x!=="sec"&&x!=="dark"&&x!=="v2"})[0];return c||"s"}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var s=e.target,k=key(s);io.unobserve(s);if(seen[k])return;seen[k]=1;var n=tops().indexOf(s)+1;track("Sec_"+LP.slug+"_"+(n<10?"0":"")+n+"_"+k,{sec:k,pos:n})})},{rootMargin:"0px 0px -30% 0px",threshold:0});
  function scan(){tops().forEach(function(s){if(!s.__sv){s.__sv=1;io.observe(s)}})}
  scan();setTimeout(scan,1200);window.addEventListener("load",function(){setTimeout(scan,300)})})();

/* ===== التفاعل ===== */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});
$$(".reveal").forEach(function(el){io.observe(el)});

// الفيديوات: تشتغل لوحدها بدون صوت لما تبين، والضغط يشغّل الصوت
var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.intersectionRatio>.6){v.play().catch(function(){})}else{v.pause()}})},{threshold:[0,.6,1]});
$$(".reel video").forEach(function(v){vio.observe(v)});
$$(".reel").forEach(function(el){el.addEventListener("click",function(){var v=$("video",el),on=v.muted;
  $$(".reel video").forEach(function(o){o.muted=true});$$(".reel .snd").forEach(function(b){b.innerHTML=ICON.sndOff});
  v.muted=!on;if(on){v.currentTime=0;v.play().catch(function(){});$(".snd",el).innerHTML=ICON.sndOn;track("ViewReel")}})});

// رحلة الرشّة
$$(".stage3").forEach(function(el){el.addEventListener("click",function(){$$(".stage3").forEach(function(o){o.classList.toggle("on",o===el)})})});

// الآراء
if($("#moreS"))$("#moreS").addEventListener("click",function(){$$("#sgrid .shot").forEach(function(e){e.hidden=false});this.remove()});
if($("#quotes")){var showN=4,Q=LP.quotes||[];
  var paintQ=function(){$("#quotes").innerHTML=Q.slice(0,showN).map(function(q){return'<div class="qt"><div class="st">★★★★★</div><p>«'+esc(q[0])+'»</p><div class="w"><span>'+(LP.qWho||"زبون من زبائن الجسمي")+'</span>'+(q[1]?"<em>"+esc(q[1])+"</em>":"")+'</div></div>'}).join("");
    $("#moreQ").style.display=showN>=Q.length?"none":"block";$("#moreQ").textContent="اعرض كل الرسائل ("+Q.length+")"};
  $("#moreQ").addEventListener("click",function(){showN=Q.length;paintQ()});paintQ()}

/* ===== الاختبار ===== */
var QZ=[{q:"وين أكثر مكان راح تستخدم بيه العطر؟",k:"when",o:[["💼","الدوام أو الجامعة","work"],["🌙","الطلعات والسهرات","night"],["☀️","كل يوم، بكل مكان","daily"],["✨","المناسبات والعزايم","special"]]},
  {q:"شنو تحب الناس تحس من تقرب منك؟",k:"vibe",o:[["👑","هيبة وحضور","power"],["🤍","نعومة وجاذبية","soft"],["🍃","نظافة وانتعاش","fresh"],["🔥","دفء وعمق","warm"]]},
  {q:"العطر إلك لو هدية؟",k:"who",o:[["🙋","إلي","me"],["🎁","هدية لشخص غالي","gift"],["👫","الاثنين: إلي وهدية","both"]]}];
var ans={},qi=0;
function paintQuiz(){var box=$("#qz");if(qi<QZ.length){var Z=QZ[qi];
  box.innerHTML='<div class="qbar"><i style="width:'+(qi/QZ.length*100)+'%"></i></div><div class="qq"><div class="kick">سؤال '+(qi+1)+' من '+QZ.length+'</div><h3>'+Z.q+'</h3><div class="opts">'+Z.o.map(function(o){return'<button data-v="'+o[2]+'"><em>'+o[0]+'</em>'+o[1]+'</button>'}).join("")+'</div></div>';
  $$(".opts button",box).forEach(function(b){b.addEventListener("click",function(){b.classList.add("on");ans[Z.k]=b.dataset.v;if(qi===0)track("QuizStart");setTimeout(function(){qi++;paintQuiz()},220)})});return}
  // النتيجة
  var sc={};Object.keys(CAT).filter(function(s){return!CAT[s].noPick}).forEach(function(s){var t=CAT[s].t||{};sc[s]=(t[ans.when]||0)*1.2+(t[ans.vibe]||0)*1.5});
  var me=LP.bundle?LP.bundle.items:[LP.slug];
  var best=Object.keys(sc).sort(function(a,b){return sc[b]-sc[a]})[0];
  var mine=Math.max.apply(null,me.map(function(s){return sc[s]||0})), top=sc[best]||1;
  var pct=Math.max(58,Math.min(97,Math.round(60+37*mine/top)));
  var good=mine>=top*.82, alt=good?null:best;
  if(good&&!LP.bundle){var others=Object.keys(sc).filter(function(s){return me.indexOf(s)<0}).sort(function(a,b){return sc[b]-sc[a]});alt=others[0]}
  var why=[];QZ.forEach(function(Z){var o=Z.o.filter(function(x){return x[2]===ans[Z.k]})[0];if(o&&Z.k!=="who")why.push(o[1])});
  var C=2*Math.PI*56;
  box.innerHTML='<div class="qres"><div class="ring"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="#efe5da" stroke-width="10"/><circle id="rg" cx="66" cy="66" r="56" fill="none" stroke="'+LP.theme.ac+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+C+'" style="transition:stroke-dashoffset 1.4s cubic-bezier(.22,.8,.24,1)"/></svg><b><span id="pc">0</span>%<small>تطابق</small></b></div>'+
    (good?'<h3>'+esc(LP.quizName||LP.name)+' يشبهك</h3><p>'+(ans.who==="gift"?LP.quizGift:LP.quizYes)+'</p>':'<h3>يناسبك، بس…</h3><p>حسب أجوبتك، '+esc(CAT[best].name)+' أقرب لذوقك. وإذا تحب تجرب الاثنين، خذهم سوا ووفّر 18,000.</p>')+
    '<div class="why">'+why.map(function(w){return"<span>"+w+"</span>"}).join("")+'</div>'+
    (alt&&CAT[alt]?'<div class="alt"><img src="'+CAT[alt].img+'" alt=""><div><b>'+(good?"وياه يمشي حلو: ":"")+esc(CAT[alt].name)+'</b><span>'+esc(CAT[alt].line)+'</span><br><button data-add="'+alt+'">ضيفه للطلب ووفّر 18,000</button></div></div>':"")+
    '<a class="cta" href="#order" data-go style="margin-top:14px">اطلب '+esc(LP.name)+'</a><button class="again" id="again">أعيد الاختبار</button></div>';
  setTimeout(function(){$("#rg").style.strokeDashoffset=C*(1-pct/100);var n=0,el=$("#pc"),iv=setInterval(function(){n+=2;if(n>=pct){n=pct;clearInterval(iv)}el.textContent=n},22)},80);
  $("#again").addEventListener("click",function(){ans={};qi=0;paintQuiz()});
  bindGo(box);$$("[data-add]",box).forEach(function(b){b.addEventListener("click",function(){addExtra(b.dataset.add);toOrder()})});
  track("QuizDone",{match:pct,best:best});
}
if($("#qz"))paintQuiz();

/* ===== الخيارات + إضافة عطور ثانية ===== */
function addExtra(s){if(EXTRA.length>=3)return;EXTRA.push(s);paintCart();track("AddToCart",{content_ids:[CAT[s].pid],value:CAT[s].price,currency:"IQD"})}
function nextSave(){var n=items().length;if(LP.xFlat)return 0;return LP.bundle?DISC[2]:dN(n+1)-dN(n)}
/* سطر صغير تحت الكرت: «الثانية بـ57,000» + «التوصيل مجاني» (من نفس الأسعار، صادق) */
function tAdd(t,inTier){var a=[];if(t.add)a.push(esc(t.add));if(LP.freeShipQ&&t.q>=LP.freeShipQ)a.push("التوصيل مجاني");if(!a.length)return"";return inTier?'<span class="save">'+a.join(" · ")+'</span>':a.map(function(x,k){return'<span class="nx'+(k===a.length-1&&LP.freeShipQ&&t.q>=LP.freeShipQ?" fs":"")+'">'+x+'</span>'}).join("")}
function paintCart(){var n=items().length,d=disc(),T=TIERS[SEL];
  $("#tiers").innerHTML=TIERS.map(function(t,i){var sv=tWas(t)-t.price;return'<button type="button" class="tier'+(i===SEL?" on":"")+(LP.hl&&i===LP.badgeAt?" hl":"")+(t.with?" duo":"")+'" data-i="'+i+'">'+(t.badge?'<span class="badge">'+esc(t.badge)+'</span>':LP.badge!==undefined?(LP.badge&&i===LP.badgeAt?'<span class="badge">'+LP.badge+'</span>':""):TIERS.length===3&&i===1?'<span class="badge">الأكثر طلباً</span>':"")+
    '<span class="rd"></span><span class="tt"><b>'+tName(t)+'</b><span>'+(t.sub||(t.q===1?(LP.bundle?esc(LP.bundle.contents):"بسعره"):t.q===2?"وحدة إلك ووحدة هدية":"إلك ولعائلتك"))+'</span>'+(sv&&!LP.noSave?'<span class="save">توفّر '+money(sv)+' د.ع</span>':"")+tAdd(t,1)+'</span><span class="tp">'+(sv?'<s>'+money(tWas(t))+'</s>':"")+'<b>'+money(t.price)+'</b></span></button>'}).join("");
  $$(".tier").forEach(function(b){b.addEventListener("click",function(){SEL=+b.dataset.i;PICKED=true;paintCart()})});
  var ns=nextSave(), full=EXTRA.length>=3;
  $("#pickH").textContent=EXTRA.length?"تريد تضيف عطر ثاني بعد؟":"تريد تضيف عطر ثاني ويّا طلبك؟";
  $("#pickL").innerHTML=full?"وصلت أعلى عدد إضافات بالطلب.":LP.xFlat?(EXTRA.length?"✓ "+(shipFor(qty())?"":"التوصيل صار مجاني. ")+"تكدر تضيف بعد بسعر العرض.":"ضيف أي عطر من هنا ويّا طلبك"+(shipFor(qty())?"، والتوصيل يصير مجاني.":".")+""):'كل عطر تضيفه ينزل المجموع. العطر الجاي ينزله <b class="n">'+money(ns)+'</b> د.ع إضافية.';
  $("#picks").style.display=full?"none":"flex";
  $("#picks").innerHTML=Object.keys(CAT).filter(function(s){return BASE.indexOf(s)<0&&tWith(T).indexOf(s)<0&&!CAT[s].noPick&&!(LP.xFlat&&EXTRA.indexOf(s)>=0)}).map(function(s){var c=CAT[s];return'<button type="button" class="pk" data-add="'+s+'"><img loading="lazy" src="'+c.img+'" alt=""><b>'+esc(c.name)+'</b><span>'+esc(c.line)+'</span><div class="pp n">'+(LP.xFlat&&c.was>c.price?'<s>'+money(c.was)+'</s> ':"")+money(c.price)+'</div><span class="ad">'+(ns?'+ ضيف وخصم '+money(ns):'+ ضيف')+'</span></button>'}).join("");
  $$("#picks [data-add]").forEach(function(b){b.addEventListener("click",function(){addExtra(b.dataset.add)})});
  $("#chosen").innerHTML=EXTRA.map(function(s,i){return'<span class="ch"><img src="'+CAT[s].img+'" alt="">'+esc(CAT[s].name)+'<button type="button" data-rm="'+i+'" aria-label="شيل">×</button></span>'}).join("");
  $$("[data-rm]").forEach(function(b){b.addEventListener("click",function(){EXTRA.splice(+b.dataset.rm,1);paintCart()})});
  var mainLine=LP.bundle?'<div><span>'+(T.with?esc(tName(T)):esc(LP.bundle.rz)+(T.q>1?" × "+T.q:""))+'</span><span class="n">'+(LP.noSave&&T.price<tWas(T)?'<s class="was">'+money(tWas(T))+'</s> '+money(T.price):money(tWas(T)))+'</span></div>':'<div><span>'+esc(LP.name)+(T.q>1?" × "+T.q:"")+'</span><span class="n">'+money(U*T.q)+'</span></div>';
  var exLines=EXTRA.map(function(s){return'<div><span>'+esc(CAT[s].name)+'</span><span class="n">'+money(CAT[s].price)+'</span></div>'}).join("");
  var shownDisc=LP.bundle?(LP.xFlat?0:xOff())+tWas(T)-T.price:d, wasAll=LP.bundle?tWas(T)+(LP.xFlat?exWas():exSum()):sum(), saved=wasAll-total();
  if(LP.xFlat&&xOff())exLines+='<div class="sv"><span>خصم إضافة عطر ثاني</span><span class="n">−'+money(xOff())+'</span></div>';
  $("#osum").innerHTML=mainLine+exLines+(shownDisc&&!LP.noSave?'<div class="sv"><span>'+(LP.bundle&&LP.bundle.was?"توفيرك":"الخصم ("+n+" عطور)")+'</span><span class="n">−'+money(shownDisc)+'</span></div>':"")+(CPN?'<div class="sv"><span>كود الخصم '+esc(CPN.code)+'</span><span class="n">−'+money(CPN.off)+'</span></div>':"")+'<div><span>التوصيل</span><span class="n">'+(shipFor(qty())?money(SHIP):'<s class="was">'+money(SHIP)+'</s> مجاني')+'</span></div><div class="tot"><span>المجموع عند الاستلام</span><span><span class="n">'+money(total()+shipFor(qty()))+'</span> د.ع</span></div>';
  if($("#pp")){$("#pp").innerHTML=TIERS.map(function(t,i){var sv=tWas(t)-t.price;return'<button type="button" class="pcard'+(i===SEL?" on":"")+(LP.hl&&i===LP.badgeAt?" hl":"")+(t.with?" duo":"")+'" data-i="'+i+'">'+(t.badge?'<span class="badge">'+esc(t.badge)+'</span>':LP.badge&&i===LP.badgeAt?'<span class="badge">'+LP.badge+'</span>':"")+
      '<span class="pl">'+(t.with?'<span class="duoimg"><img loading="lazy" src="'+esc(LP.img.btl)+'" alt="">'+t.with.map(function(s){return'<img loading="lazy" src="'+esc((CAT[s]||{}).img||"")+'" alt="">'}).join("")+'</span>':"")+'<b>'+(t.title||unitName(t.q))+'</b><small>'+(t.sub||"")+'</small></span><span class="pv">'+(sv&&!V2?'<s class="n">'+money(tWas(t))+'</s>':"")+'<span class="big"><span class="n">'+money(t.price)+'</span> <small>د.ع</small></span>'+(sv&&V2?'<span class="was">'+(LP.wasWord||"سابقاً")+' <s class="n">'+money(tWas(t))+'</s></span>':"")+(t.q>1&&!LP.noSave&&!LP.noPer?'<span class="per">'+(LP.perWord||"الباقة الوحدة بـ")+'<b class="n">'+money(t.price/t.q)+'</b></span>':"")+'</span>'+(sv&&!LP.noSave?'<span class="sv">توفّر <b class="n">'+money(sv)+'</b> د.ع</span>':"")+tAdd(t,0)+'</button>'}).join("");
    $$("#pp .pcard").forEach(function(b){b.addEventListener("click",function(){SEL=+b.dataset.i;PICKED=true;paintCart();goOrder()})})}
  if($("#hNow"))$("#hNow").textContent=money(total());
  if($("#hNote"))$("#hNote").innerHTML=(n<=BASE.length)?(LP.priceNote||"")+(LP.bundle?"":'<br>عطرين بخصم <b class="n">18,000</b> · 3 بخصم <b class="n">40,000</b>'):'<s class="was n">'+money(wasAll)+'</s>'+(LP.bundle?tName(T)+(EXTRA.length?" + "+EXTRA.length+(EXTRA.length>1?" عطور":" عطر"):""):n+' عطور بالطلب')+(LP.noSave?'':' · وفّرت <b class="n">'+money(saved)+'</b>');
  $("#stPr").textContent=money(total());$("#stLab").textContent=n<=BASE.length?LP.name:(LP.bundle?tName(T)+(LP.xFlat&&EXTRA.length?" + "+(EXTRA.length===1?"عطر":EXTRA.length===2?"عطرين":EXTRA.length+" عطور"):""):n+" عطور")+(LP.xFlat&&xOff()?" · خصم "+money(xOff())+(shipFor(qty())?"":" · توصيل مجاني"):LP.noSave?"":" · وفّرت "+money(saved));if(CPN)$("#stLab").textContent+=" · كود "+CPN.code;
  if(LP.selAt&&!PICKED&&!EXTRA.length){$("#stPr").textContent=money(TIERS[0].price);$("#stLab").textContent=LP.name+" · يبدأ من"}
  lpSync();
}
/* 2026-12-19 (محمد): اللي يختاره الزبون هنا يبقى بسلة الموقع الرئيسي لما يرجع (aj_lp، الرئيسية تجمعه ويا سلتها aj_cart).
   يكتب بس إذا اختار بإيده (PICKED) أو ضاف عطر. نفس العطر بالرئيسية = آخر اختيار، مو يتضاعف. الطلب من هنا يمسحه. */
function hk(s){s=String(s||"");return /^bf-/.test(s)?"b:"+s.slice(3):s==="veronti"?"feronti":s.replace(/-lp$/,"")}
function lpSync(){try{var x=JSON.parse(localStorage.getItem("aj_lp")||"{}")||{};
  if(!PICKED&&!EXTRA.length){if(x[LP.slug]){delete x[LP.slug];localStorage.setItem("aj_lp",JSON.stringify(x))}return}
  var T=TIERS[SEL],me=hk(LP.slug),L=[],w=tWith(T).map(hk);
  if(w.length&&[me].concat(w).sort().join("+")==="feronti+nabd")L.push({k:"b:fernabd",q:1});
  else{L.push({k:me,q:T.q});w.forEach(function(k){L.push({k:k,q:1})})}
  EXTRA.forEach(function(s){var k=hk(s),l=L.filter(function(y){return y.k===k})[0];if(l)l.q++;else L.push({k:k,q:1})});
  x[LP.slug]={l:L,t:Date.now()};localStorage.setItem("aj_lp",JSON.stringify(x))}catch(e){}}
function lpClear(){try{var x=JSON.parse(localStorage.getItem("aj_lp")||"{}")||{};delete x[LP.slug];localStorage.setItem("aj_lp",JSON.stringify(x))}catch(e){}}
paintCart();
/* 2026-12-01: لمعة وحدة على كرت القطعتين بعد ما تفتح الصفحة (مو نبض يتكرر) */
if(LP.hl&&$("#pp"))setTimeout(function(){var pp=$("#pp");pp.classList.add("shine1");setTimeout(function(){pp.classList.remove("shine1")},2600)},1200);

/* ===== الشريط السفلي والأزرار ===== */
var orderSec=$("#order"),heroCta=$(".hero .cta"),inHero=true,inOrder=false;
function stick(){$("#sticky").classList.add("show")}stick();
/* 2026-12-01: noHeroPrice يشيل زر الهيرو، فلازم نتأكد إنه موجود وإلا يوكف كل السكربت (الطلب ما يشتغل) */
if(heroCta)new IntersectionObserver(function(e){inHero=e[0].isIntersecting;stick()}).observe(heroCta);else inHero=false;
new IntersectionObserver(function(e){inOrder=e[0].isIntersecting;stick();if(inOrder)vcOnce()},{threshold:.05}).observe(orderSec);
/* 2026-12-14 (محمد «صلّحه»): «اطلب» يوصل ويتأكد. صور الآراء/المكونات فوگ الفورم تكبر وكت السكرول يعبرها، وfold فيرونتي يوگّف السكرول الناعم
   ⇐ #order كان يوكف بعيد (feronti ~3300px). بعد ما السكرول يهدأ، إذا #order مو بمكانه يعيد (أقصاها 6 مرات، لحد 4ث بعد الضغطة و1.5ث بعد load، سقف 9ث)، ويوقف أول ما الزبون يلمس/يسحب/يكتب. */
function toOrder(){var o=$("#order");if(!o)return;o.scrollIntoView({behavior:"smooth"});
  var t0=Date.now(),end=t0+4000,last=NaN,still=0,n=0,done=0,EV=["touchstart","wheel","mousedown","keydown"],
    quit=function(){done=1;EV.forEach(function(e){removeEventListener(e,quit,true)})},
    onload=function(){end=Math.min(t0+9000,Math.max(t0+4000,Date.now()+1500))};
  EV.forEach(function(e){addEventListener(e,quit,{capture:true,passive:true})});
  if(document.readyState!=="complete"){end=t0+9000;addEventListener("load",onload,{once:true})}
  (function chk(){if(done)return;if(Date.now()>end)return quit();
    var y=scrollY;still=Math.abs(y-last)<1?still+1:0;last=y;
    if(still>=3){var top=o.getBoundingClientRect().top,de=document.documentElement;
      if(Math.abs(top)>2&&innerHeight+y<de.scrollHeight-2){if(++n>6)return quit();o.scrollIntoView({behavior:"smooth"});still=0}}
    setTimeout(chk,80)})()}
function goOrder(){toOrder();if(!window.__ic){window.__ic=1;track("InitiateCheckout",{value:total(),currency:"IQD",content_ids:items().map(function(s){return CAT[s].pid})})}}
function bindGo(r){$$("[data-go]",r).forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();goOrder()})})}
bindGo(document);
if(X.init)try{X.init({$:$,$$:$$,goOrder:goOrder,money:money,track:track})}catch(e){try{console.error(e)}catch(_){}}

/* ===== النموذج ===== */
var GOV=["بغداد","البصرة","نينوى","أربيل","النجف","كربلاء","بابل","ذي قار","الأنبار","ديالى","صلاح الدين","كركوك","واسط","ميسان","الديوانية","المثنى","السليمانية","دهوك","حلبجة"];
$("#gv").innerHTML+=GOV.map(function(g){return"<option>"+g+"</option>"}).join("");
var toEn=function(v){return String(v||"").replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776})};
/* كود الخصم: يقبل حروف صغيرة وأرقام عربية ومسافات (hh 15 = HH15) */
function cpnNorm(v){return toEn(v).toUpperCase().replace(/[\s\-_.]/g,"")}
function applyCpn(v,src){var k=cpnNorm(v),c=CPNS&&CPNS[k],m=$("#cpMsg");
  if(!c){if(m&&src==="form"){m.textContent=k?"الكود غلط، تأكد منه":"اكتب الكود";m.className="hint bad"}return false}
  CPN={code:k,off:c.off,by:c.by};paintCart();
  $("#cpB").hidden=true;$("#cpF").hidden=false;$("#cp").value=k;$("#cp").disabled=true;$("#cpGo").hidden=true;
  m.innerHTML='✓ انطبق الكود: نزل <b class="n">'+money(c.off)+'</b> د.ع من المجموع';m.className="hint ok";
  try{sessionStorage.setItem("aj_cpn",k)}catch(e){}
  track("ApplyCoupon",{code:k,src:src});return true}
if(CPNS){$("#cpB").addEventListener("click",function(){$("#cpF").hidden=false;this.hidden=true;$("#cp").focus()});
  $("#cpGo").addEventListener("click",function(){applyCpn($("#cp").value,"form")});
  $("#cp").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();applyCpn(this.value,"form")}});
  var cq=new URLSearchParams(location.search),cs="";try{cs=sessionStorage.getItem("aj_cpn")||""}catch(e){}
  applyCpn(cq.get("code")||cq.get("coupon")||"","link")||applyCpn(cs,"session")}
var normPhone=function(v){var d=toEn(v).replace(/\D/g,"").replace(/^00964/,"").replace(/^964/,"");if(d.charAt(0)==="7")d="0"+d;return d};
(function(){var ph=$("#ph"),hint=$("#phHint");
  function fix(){var v=toEn(ph.value).replace(/\D/g,"");if(v.length>11)v=v.slice(0,11);if(ph.value!==v)ph.value=v;
    if(!v){hint.textContent="";hint.className="hint";return}
    if(v.length<11){hint.textContent="الرقم ناقص: "+v.length+" من 11";hint.className="hint"}
    else if(!/^07[3-9]/.test(v)){hint.textContent="الرقم لازم يبدي بـ07";hint.className="hint"}
    else{hint.textContent="✓ الرقم كامل";hint.className="hint ok";ph.closest(".f").classList.remove("err")}}
  var p2=$("#ph2");$("#ph2b").addEventListener("click",function(){$("#ph2f").hidden=false;this.hidden=true;p2.focus()});
  p2.addEventListener("input",function(){var v=toEn(p2.value).replace(/\D/g,"").slice(0,11);if(p2.value!==v)p2.value=v});
  ph.addEventListener("input",fix);ph.addEventListener("blur",fix);ph.addEventListener("paste",function(){setTimeout(fix,0)});
  $("#nm").addEventListener("focus",function(){track("CustomizeProduct",{value:total(),currency:"IQD"});if(!window.__ic){window.__ic=1;track("InitiateCheckout",{value:total(),currency:"IQD"})}},{once:true});
})();
function setErr(id,bad){$("#"+id).closest(".f").classList.toggle("err",bad);return bad}
var ORDER=null;
$("#form").addEventListener("submit",function(e){e.preventDefault();
  var nm=$("#nm").value.trim(),ph=normPhone($("#ph").value),gv=$("#gv").value,ad=$("#ad").value.trim(),ph2=normPhone($("#ph2").value);
  var bad=[setErr("nm",nm.length<2),setErr("ph",!/^07[3-9]\d{8}$/.test(ph)),setErr("ph2",!!ph2&&(!/^07[3-9]\d{8}$/.test(ph2)||ph2===ph)),setErr("gv",!gv),setErr("ad",ad.length<4)].some(Boolean);
  if(bad){var f=$(".f.err input,.f.err select,.f.err textarea");f&&f.focus();return}
  ORDER={name:nm,phone:ph,phone2:ph2||"",governorate:gv,address:ad,items:items(),q:qty(),sel:SEL,extra:EXTRA.slice(),sum:sum(),disc:disc(),total:total(),cpn:CPN};SENT=null;window.AJ_ORD=1;/* guard.js: المحرك استلم الطلب */
  matchUser(ORDER);track("AddPaymentInfo",{value:total(),currency:"IQD"});
  showCheck();
});

/* ===== 2026-11-24: ثبّت ← «رقمك صحيح؟» ← عرض أوربان الصغير ← طلب واحد كامل (بطلب محمد: ما يتقطع لرسالتين) ===== */
var SENT=null,AUTO=null,LDI=null,BEACONED=false,UPH="urban";
function fmtPh(p){return p.slice(0,4)+" "+p.slice(4,7)+" "+p.slice(7)}
function showCheck(){clearTimeout(AUTO);
  $("#upSheet").innerHTML='<h3>آخر خطوة: تأكد من رقمك</h3><p class="lead">على هذا الرقم يتصل بيك المندوب. إذا بيه رقم واحد غلط ما نكدر نوصلك.</p><div class="pcheck"><span class="n" dir="ltr">'+fmtPh(ORDER.phone)+'</span>'+(ORDER.phone2?'<small>الرقم الثاني <b class="n" dir="ltr">'+fmtPh(ORDER.phone2)+'</b></small>':'')+'</div><button class="add" id="phOk">إي، الرقم صحيح</button><button class="skip" id="phEdit">لا، أريد أعدّل الرقم</button>';
  $("#up").classList.add("open");document.body.style.overflow="hidden";
  $("#phOk").addEventListener("click",function(){ORDER.phOk=true;showUpsell()});
  $("#phEdit").addEventListener("click",function(){ORDER=null;$("#up").classList.remove("open");document.body.style.overflow="";var i=$("#ph");i.focus();i.select&&i.select()});
}
/* 2026-12-01 (محمد): فيرونتي: اللي اختار قطعة وحدة، بعد تأكيد الرقم، نعرض عليه الثانية مرة وحدة. صادق: الثانية = سعر القطعتين ناقص المفرد، والتوصيل يصير مجاني */
function tIdx(q){var k=-1;TIERS.forEach(function(t,i){if(t.q===q&&k<0)k=i});return k}
function showUpsell(){var i1=tIdx(1),i2=tIdx(2);
  if(!LP.upQ2||ORDER.q!==1||ORDER.q2seen||i1<0||i2<0||EXTRA.length||tWith(TIERS[ORDER.sel]).length)return showHair();ORDER.q2seen=1;
  var p2=TIERS[i2].price,now=ORDER.total+shipFor(1),nw=p2-cpnOff()+shipFor(2),more=nw-now;
  $("#upSheet").innerHTML='<p class="uq-ok"><i>✓</i> رقمك تأكد</p><h3 class="uq-h">'+esc(LP.upQ2.h||"تخليها قطعتين؟")+'</h3><p class="uq-l">القطعة الثانية بـ<b class="n">'+money(p2-TIERS[i1].price)+'</b>'+(shipFor(2)?"":"، والتوصيل يصير مجاني")+'. '+esc(LP.upQ2.l||"")+'</p><hr class="uq-hr">'+
   '<p class="uq-now"><span class="n" dir="ltr">+'+money(more)+'</span> د.ع بس</p>'+
   '<p class="uq-tot">المجموع يصير <b class="n">'+money(nw)+'</b> د.ع بدل <span class="n">'+money(now)+'</span>، ويه التوصيل</p>'+
   '<button class="add" id="q2Y">إي، خليها قطعتين</button><button class="uq-no" id="q2N">لا، قطعة وحدة تكفي</button>';
  $("#q2Y").addEventListener("click",function(){SEL=i2;PICKED=true;paintCart();ORDER.items=items();ORDER.q=qty();ORDER.sel=SEL;ORDER.sum=sum();ORDER.disc=disc();ORDER.total=total();ORDER.up2=1;track("UpsellQ2",{ok:1,value:more});showHair()});
  $("#q2N").addEventListener("click",function(){track("UpsellQ2",{ok:0});showHair()});
  clearTimeout(AUTO);AUTO=setTimeout(function(){finish(null)},90000)}
function showHair(){var h=HAIR.items.filter(function(x){return x.id===UPH})[0];
  // 2026-11-25 (محمد): ناس تضيف عطر الشعر بالغلط وترجع تلغي ← نفس شكل عرض صفحات الشعر: الصورة، السعر قبل/بعد، التوفير، المجموع الجديد، وزرّين كاملين واضحين. (الهيبة تبقى بالشكل القديم لحد ما محمد يكول)
  if(LP.slug!=="bf-haiba"){var nt=ORDER.total+HAIR.price+shipFor(ORDER.q);
    $("#upSheet").innerHTML='<p class="uq-ok"><i>✓</i> رقمك تأكد</p><h3 class="uq-h">تريد عطر شعر ويّا طلبك؟</h3><p class="uq-l">يوصلك بنفس الطلب ونفس المندوب، بدون توصيل زايد.</p><hr class="uq-hr">'+
     '<div class="uq-p"><img src="../lp/hair-'+h.id+'.jpg" alt="عطر شعر '+h.name+'"><div><b>عطر شعر '+h.name+'</b><small>منعش، يحمي شعرك من حرارة الشسوار وبدون كحول.</small></div></div>'+
     '<p class="uq-was"><s class="n">'+money(HAIR.was)+' د.ع</s></p><p class="uq-now"><span class="n">'+money(HAIR.price)+'</span> د.ع</p>'+
     '<p class="uq-sv">توفير <b class="n">'+money(HAIR.was-HAIR.price)+'</b> د.ع</p>'+
     '<p class="uq-tot">إذا ضفته المجموع يصير <b class="n">'+money(nt)+'</b> د.ع ويه التوصيل</p>'+
     '<button class="add" id="addH">إي، ضيف عطر الشعر</button><button class="uq-no" id="skipH">لا، كمّل طلبي بدون عطر شعر</button>';
    $("#addH").addEventListener("click",function(){finish(UPH)});$("#skipH").addEventListener("click",function(){finish(null)});
    clearTimeout(AUTO);AUTO=setTimeout(function(){finish(null)},90000);return}
  // 2026-11-24 بطلب محمد: الزر الكبير = الاستمرار بدون عطر الشعر، والإضافة خيار صغير تحته (حتى محد يتلخبط ويطلع)
  $("#upSheet").innerHTML='<div class="ok1">✓ رقمك تأكد</div>'+
   '<button class="add" id="skipH">استمرار بدون عطر شعر</button>'+
   '<p class="up0">أو ضيف ويّا طلبك، بنفس التوصيل:</p>'+
   '<div class="up1"><img src="../lp/hair-'+h.id+'.jpg" alt="عطر شعر '+h.name+'"><div class="tx"><b>عطر شعر '+h.name+'</b><small>منعش، يحمي شعرك من حرارة الشسوار وبدون كحول.</small><div class="hp"><s class="n">'+money(HAIR.was)+'</s><span class="n">'+money(HAIR.price)+'</span> <em>د.ع</em></div></div><button class="ad2" id="addH">+ ضيفه</button></div>';
  $("#addH").addEventListener("click",function(){finish(UPH)});$("#skipH").addEventListener("click",function(){finish(null)});
  clearTimeout(AUTO);AUTO=setTimeout(function(){finish(null)},90000);
}
addEventListener("pagehide",function(){if(ORDER&&!SENT)beacon()});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&ORDER&&!SENT)beacon()});
function loading(){$("#upSheet").innerHTML='<div class="ld"><div class="spin"></div><h3 id="ldT">نثبّت طلبك…</h3><div class="ldbar"><i></i></div><p class="lead">لا تسكّر الصفحة، ثواني بس.</p></div>';
  var m=["نثبّت طلبك…","نرسله لفريق الدار…","نجهّز التستر ويّا طلبك…"],k=0;LDI=setInterval(function(){k=(k+1)%m.length;var t=$("#ldT");t&&(t.textContent=m[k])},1300)}
function finish(hairId,silent){if(SENT)return;clearTimeout(AUTO);ORDER.hair=hairId||null;if(!silent)loading();
  SENT=placeOrder(ORDER).then(function(){clearInterval(LDI);done()}).catch(function(){clearInterval(LDI);SENT=null;
    $("#upSheet").innerHTML='<h3>صار خلل بالاتصال</h3><p class="lead">طلبك ما وصل بعد. جرّب مرة ثانية.</p><button class="add" id="retry">أعد المحاولة</button>';$("#retry").addEventListener("click",function(){finish(hairId)})})}
// رقم الطلب يروح لنظام الزبائن (Royal CRM) حتى المنتظر الي اشترى ينشال وما يتصلون بيه
function plat(){var u=String(SRC.utm_source||"").toLowerCase();return SRC.ttclid||/tik/.test(u)?"tiktok":/snap/.test(u)?"snap":SRC.fbclid||/fb|face|ig|insta|meta/.test(u)?"meta":"direct"}
/* 2026-12-02 بطلب محمد: نسخة للوحة اللايف ويا المنصة (ميتا/تيك توك) حتى نعرف كل منصة كم طلب جابت */
function crm(p){if(TEST)return;var b={order_id:p.ref,phone:p.phone,page:p.page||LP.slug,items:p.summary||""};/* الـCRM ياخذ تفاصيل الطلب كاملة (2026-12-12)، واللايف يبقى بلا اسم وعنوان */var O=(typeof ORDER!=="undefined"&&ORDER&&ORDER.ref===p.ref)?ORDER:{};try{navigator.sendBeacon("https://cx.luxuryblack.business/api/lp/order",new Blob([JSON.stringify(Object.assign({name:p.name||"",phone2:p.phone2||"",governorate:p.governorate||"",address:O.address||""},b))],{type:"text/plain;charset=UTF-8"}))}catch(e){}try{b.plat=plat();navigator.sendBeacon("https://live.luxuryblack.business/api/lp/order",new Blob([JSON.stringify(b)],{type:"text/plain;charset=UTF-8"}))}catch(e){}}
function beacon(){if(TEST)return;crm(payload(ORDER));try{SENT=true;BEACONED=true;navigator.sendBeacon(RELAY,new Blob([JSON.stringify(payload(ORDER))],{type:"text/plain;charset=UTF-8"}))}catch(e){}}
// رجع للصفحة بعد ما انرسل الطلب وهو طالع: نبينله اللي انرسل فعلاً (بدون إرسال ثاني)
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&BEACONED&&ORDER&&!ORDER.shown){clearTimeout(AUTO);clearInterval(LDI);var o=ORDER;track("Purchase",{content_ids:o.items.map(function(s){return CAT[s].pid}),content_type:"product",value:o.total,currency:"IQD",num_items:o.items.length},{eventID:o.ref});done()}});
function done(){ORDER.shown=true;lpClear();var tot=ORDER.total+shipFor(ORDER.q)+(ORDER.hair?HAIR.price:0);
  $("#upSheet").innerHTML='<div class="done"><div class="ok" style="justify-content:center"><i>✓</i>طلبك تثبّت</div><h3>شكراً '+esc(ORDER.name.split(" ")[0])+' 🤍</h3><p class="lead">راح نتصل بيك على <span class="n" dir="ltr">'+ORDER.phone+'</span> نأكد العنوان. المجموع عند الاستلام <b class="n" style="color:var(--br)">'+money(tot)+'</b> د.ع، وتجرّب التستر قبل لا تدفع.</p>'+
   '<div class="wbox" id="wBox"><div class="wh"><b>🛡️ هذا كارت ضمانك</b><span>رقم الضمان <b class="n" dir="ltr">'+wSerial(ORDER)+'</b></span></div>'+
   '<div class="wcv" id="wCv"><img id="wImg" alt=""><button class="wmore" id="wMore">شوف الكارت كامل ⌄</button></div>'+
   '<div class="wa"><p>راسلنا على الواتساب حتى نحفظ رقمك يمنا، وتكدر تستفاد من الضمان بأي وقت تحتاجه.</p><a class="wab" id="waGo" target="_blank" rel="noopener" href="'+waLink()+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.2 1.3z"/></svg>ارسل كارت الضمان مالتك على الواتساب</a></div>'+
   '<div class="wbt"><button class="wb1" id="wPdf">⬇ تحميل الكارت PDF</button><button class="wb2" id="wPng">حفظ كصورة</button></div><p class="wnote">إذا ما نزل، افتح الكارت كامل ودوس عليه مطوّل واحفظه.</p></div>'+
   '<button class="skip" id="closeUp">تمام</button></div>';
  $("#waGo").addEventListener("click",function(){track("Contact",{content_name:"wa_warranty"})});
  $("#wMore").addEventListener("click",function(){$("#wCv").classList.add("full")});
  $("#closeUp").addEventListener("click",function(){$("#up").classList.remove("open");document.body.style.overflow=""});
  $("#sub").disabled=true;$("#sub").textContent="تم تثبيت طلبك ✓";
  wMount();
}
/* ===== 2026-11-26 (محمد): كارت «ضمان التجربة» يطلع بعد تثبيت الطلب — بيه معلومات الطلب + رقم ضمان تسلسلي، ينحفظ PDF أو صورة ===== */
function wTs(o){var t=parseInt(String(o.ref||"").split("-").pop(),36);return t>1e12&&t<4e12?t:Date.now()}
function wDate(t){var d=new Date(t);return d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate()}
function wSerial(o){var s=String(o.ref||""),h=5381,A="23456789ABCDEFGHJKLMNPQRSTUVWXYZ",c="",d=new Date(wTs(o));for(var i=0;i<s.length;i++)h=(((h<<5)+h)^s.charCodeAt(i))>>>0;
  for(var j=0;j<5;j++){c+=A[h%32];h=Math.floor(h/32)}
  return "AJW-"+String(d.getFullYear()).slice(2)+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)+"-"+c}
function wCard(o,cb){
  var W=1080,P=40,IW=W-2*P,BR="#4a1b1d",GD="#c9a66b",IV="#f6efe5",INK="#3b2a1e",MU="#8a7461";
  var tot=o.total+shipFor(o.q)+(o.hair?HAIR.price:0),sn=wSerial(o);
  var c=document.createElement("canvas"),x=c.getContext("2d");
  function f(w,s,m){return w+" "+s+"px "+(m?"M":"F")+",sans-serif"}
  function wrap(t,font,max){x.font=font;var ws=String(t).split(" "),L=[],cur="";ws.forEach(function(w){var n=cur?cur+" "+w:w;if(x.measureText(n).width>max&&cur){L.push(cur);cur=w}else cur=n});if(cur)L.push(cur);return L}
  function T(t,X,Y,font,col,al,dir){x.font=font;x.fillStyle=col;x.textAlign=al||"right";x.direction=dir||"rtl";x.fillText(t,X,Y)}
  function rr(X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
  function gold(y0,y1){var g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,"#f6e1b0");g.addColorStop(.55,"#d6b273");g.addColorStop(1,"#a77b3f");return g}
  var prodF=f(700,30),prodL=wrap(orderProd(o,1),prodF,560);
  var rows=[["رقم الطلب",o.ref||"—",1],["تاريخ الشراء",wDate(wTs(o)),1],["ينتهي الضمان","بعد 7 أيام من يوم الاستلام"],["الاسم",o.name],["رقم الهاتف",o.phone,1]];
  var R1=560,B1=R1+260+rows.length*64+prodL.length*44+30+80,T0=B1+30;
  var H=T0+300+30+120+30+150+30+170+110;H+=H%2;c.width=W;c.height=H;
  // خلفية
  x.fillStyle="#1c0d0c";x.fillRect(0,0,W,H);
  // ===== اللوحة العنابية
  var g=x.createLinearGradient(0,P,0,P+480);g.addColorStop(0,"#5c2427");g.addColorStop(1,"#2e1112");rr(P,P,IW,480,34);x.fillStyle=g;x.fill();x.strokeStyle="rgba(201,166,107,.35)";x.lineWidth=2;x.stroke();
  // قوس الـ7 يمين
  var ax=P+IW-230,ay=P+50;x.beginPath();x.moveTo(ax,ay+380);x.lineTo(ax,ay+95);x.arc(ax+95,ay+95,95,Math.PI,0);x.lineTo(ax+190,ay+380);x.closePath();x.fillStyle="rgba(0,0,0,.18)";x.fill();x.strokeStyle="rgba(201,166,107,.45)";x.stroke();
  T("7",ax+95,ay+255,f(700,230,1),gold(ay+80,ay+255),"center","ltr");
  T("أيام",ax+95,ay+318,f(900,46),"#f1dcae","center");T("بعد الاستلام",ax+95,ay+360,f(500,26),"#e6cfa0","center");
  var cx=P+(IW-250)/2+10;
  if(wCard.logo&&wCard.logo.complete&&wCard.logo.naturalWidth)x.drawImage(wCard.logo,cx-58,P+34,116,103);
  T("ضمان التجربة",cx,P+262,f(900,96),gold(P+180,P+262),"center");
  T("E X P E R I E N C E   G U A R A N T E E",cx,P+318,f(600,19,1),"#d9bf8c","center","ltr");
  T("اختر عطرك بثقة، ولك 7 أيام بعد الاستلام",cx,P+400,f(500,30),"#f3e3c2","center");
  x.strokeStyle="rgba(201,166,107,.6)";x.lineWidth=2;x.beginPath();x.moveTo(cx-330,P+390);x.lineTo(cx-290,P+390);x.moveTo(cx+290,P+390);x.lineTo(cx+330,P+390);x.stroke();
  // ===== لوحة بيانات الطلب
  rr(P,R1,IW,B1-R1,34);x.fillStyle=IV;x.fill();
  T("بيانات ضمانك",P+IW-40,R1+62,f(900,36),BR);T("احتفظ بهذا الكارت",P+40,R1+60,f(500,24),MU,"left");
  rr(P+40,R1+90,IW-80,130,22);x.fillStyle="#efe3d1";x.fill();x.setLineDash([10,8]);x.strokeStyle=GD;x.lineWidth=2.5;x.stroke();x.setLineDash([]);
  T("رقم الضمان",W/2,R1+132,f(700,24),MU,"center");T(sn,W/2,R1+192,f(700,52,1),BR,"center","ltr");
  var y=R1+260,LX=P+IW-50,VX=P+50;
  function line(){x.strokeStyle="rgba(96,72,50,.14)";x.lineWidth=1.5;x.beginPath();x.moveTo(P+40,y);x.lineTo(P+IW-40,y);x.stroke()}
  rows.forEach(function(r){T(r[0],LX,y+42,f(500,27),MU);T(r[1],VX,y+42,r[2]?f(700,30,1):f(700,30),INK,"left",r[2]?"ltr":"rtl");y+=64;line()});
  T("المنتجات",LX,y+42,f(500,27),MU);prodL.forEach(function(l,i){T(l,VX,y+42+i*44,prodF,INK,"left")});y+=prodL.length*44+30;line();
  T("المجموع عند الاستلام",LX,y+46,f(700,28),BR);T(money(tot)+" د.ع",VX,y+48,f(700,34,1),BR,"left");
  // ===== الشروط
  var y0=T0;rr(P,y0,IW,H-y0-P-60,34);x.fillStyle=IV;x.fill();
  var cols=[["مدة الضمان","7 أيام","تبدأ من تاريخ الاستلام","cal"],["حالة العبوة","مقبول حتى بعد فتح العطر","بشرط ما يتجاوز الاستخدام 20%","btl"],["خياراتك","استبدال بعطر آخر","أو استرجاع المبلغ","cyc"]],cw=IW/3;
  cols.forEach(function(k,i){var X=P+IW-cw*i-cw/2;ico(k[3],X,y0+70);T(k[0],X,y0+150,f(900,32),BR,"center");T(k[1],X,y0+198,f(700,26),INK,"center");T(k[2],X,y0+238,f(500,23),MU,"center");
    if(i){x.strokeStyle="rgba(96,72,50,.25)";x.lineWidth=2;x.beginPath();x.moveTo(P+IW-cw*i,y0+50);x.lineTo(P+IW-cw*i,y0+250);x.stroke()}});
  function ico(k,X,Y){x.strokeStyle=BR;x.lineWidth=3.2;x.lineCap="round";x.beginPath();
    if(k==="cal"){rr(X-26,Y-24,52,48,7);x.stroke();x.beginPath();x.moveTo(X-26,Y-10);x.lineTo(X+26,Y-10);x.moveTo(X-13,Y-32);x.lineTo(X-13,Y-18);x.moveTo(X+13,Y-32);x.lineTo(X+13,Y-18);x.stroke();x.fillStyle=BR;[-12,0,12].forEach(function(a){[3,14].forEach(function(b){x.fillRect(X+a-3,Y+b-3,6,6)})})}
    else if(k==="btl"){rr(X-22,Y-14,44,46,8);x.stroke();x.beginPath();x.rect(X-9,Y-28,18,14);x.stroke();x.beginPath();x.rect(X-13,Y-36,26,8);x.stroke()}
    else{x.arc(X,Y,26,-2.6,.2);x.stroke();x.beginPath();x.arc(X,Y,26,.55,3.35);x.stroke();x.beginPath();x.moveTo(X+26,Y+5);x.lineTo(X+18,Y-6);x.moveTo(X+26,Y+5);x.lineTo(X+33,Y-6);x.moveTo(X-26,Y-5);x.lineTo(X-33,Y+6);x.moveTo(X-26,Y-5);x.lineTo(X-18,Y+6);x.stroke()}}
  // مكان الإجراء
  var y2=y0+300;rr(P+30,y2,IW-60,120,22);x.fillStyle="#ebdfcc";x.fill();rr(P+IW-30-250,y2,250,120,22);x.fillStyle=BR;x.fill();
  T("مكان الإجراء",P+IW-30-125,y2+72,f(900,32),"#f3e3c2","center");
  T("أونلاين أو بأي فرع للجسمي،",P+30+(IW-310)/2,y2+52,f(700,28),INK,"center");T("مهما كان مكان الشراء.",P+30+(IW-310)/2,y2+92,f(700,28),INK,"center");
  // طريقة الاستخدام
  var y3=y2+150;rr(P+30,y3,IW-60,150,22);x.fillStyle="#ebdfcc";x.fill();rr(P+IW-30-250,y3,250,150,22);x.fillStyle=BR;x.fill();
  T("طريقة استخدام",P+IW-30-125,y3+66,f(900,30),"#f3e3c2","center");T("الضمان",P+IW-30-125,y3+106,f(900,30),"#f3e3c2","center");
  var st=[["تواصل معنا","أو زور أقرب فرع"],["قدّم هذا الكارت","مع ذكر رقم الضمان"],["اختر الاستبدال","أو الاسترجاع"]],sw=(IW-310)/3;
  st.forEach(function(s,i){var X=P+IW-30-250-sw*i-sw/2;x.beginPath();x.arc(X+sw/2-34,y3+58,19,0,7);x.fillStyle=BR;x.fill();T(String(i+1),X+sw/2-34,y3+67,f(700,22,1),"#f3e3c2","center","ltr");
    T(s[0],X+sw/2-62,y3+68,f(700,24),INK,"right");T(s[1],X+sw/2-62,y3+106,f(500,22),MU,"right")});
  // لطلبات الأونلاين
  var y4=y3+180;rr(P+30,y4,IW-60,170,22);x.strokeStyle="rgba(96,72,50,.22)";x.lineWidth=2;x.stroke();
  T("لطلبات الأونلاين",P+IW-60,y4+48,f(900,30),BR);
  T("جرّب التيستر أولاً أمام المندوب، وخلي العبوة الأصلية مغلقة إلى أن تتأكد.",P+IW-60,y4+92,f(500,24),INK);
  wrap("أجور التوصيل الخاصة بالاستبدال أو الاسترجاع بالمرة الأولى على الشركة، وبعدها على العميل.",f(500,24),IW-120).forEach(function(l,i){T(l,P+IW-60,y4+130+i*34,f(500,24),INK)});
  // تذييل
  T("دار الجسمي للعطور · aljassmi.store",W/2,H-P-10,f(500,24),"#cdb185","center");
  cb(c,sn)}
function wPdf(c){var w=c.width/2,h=c.height/2,b=atob(c.toDataURL("image/jpeg",.9).split(",")[1]),im=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)im[i]=b.charCodeAt(i);
  var parts=[],off=[],len=0,cs="q "+w+" 0 0 "+h+" 0 0 cm /Im0 Do Q";
  function add(s){if(typeof s==="string"){var u=new Uint8Array(s.length);for(var k=0;k<s.length;k++)u[k]=s.charCodeAt(k)&255;s=u}parts.push(s);len+=s.length}
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  off[1]=len;add("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");
  off[2]=len;add("2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n");
  off[3]=len;add("3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+w+" "+h+"]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>endobj\n");
  off[4]=len;add("4 0 obj<</Type/XObject/Subtype/Image/Width "+c.width+"/Height "+c.height+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+im.length+">>stream\n");add(im);add("\nendstream\nendobj\n");
  off[5]=len;add("5 0 obj<</Length "+cs.length+">>stream\n"+cs+"\nendstream\nendobj\n");
  var xr=len,s="xref\n0 6\n0000000000 65535 f \n";for(i=1;i<6;i++)s+=("000000000"+off[i]).slice(-10)+" 00000 n \n";
  add(s+"trailer<</Size 6/Root 1 0 R>>\nstartxref\n"+xr+"\n%%EOF");return new Blob(parts,{type:"application/pdf"})}
function wSave(blob,name){var file;try{file=new File([blob],name,{type:blob.type})}catch(e){}
  if(file&&/iPhone|iPad|iPod/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file]}).catch(function(){});return}
  var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},5000)}
/* 2026-11-26 (محمد): صورة الكارت تروح لقناة الطلبات ويا الطلب (رد على رسالة الطلب). بالتجربة ما تنرسل */
function wSend(c,sn){var o=ORDER;if(!o||o.wsent)return;o.wsent=1;var img;try{img=c.toDataURL("image/jpeg",.82).split(",")[1]}catch(e){return}
  var p={kind:"wcard",page:LP.slug,ref:o.ref||"",sn:sn,name:o.name,phone:o.phone,reply:o.tgid||0,img:img};
  if(TEST){try{console.log("[TEST] كارت الضمان ما انرسل للتلكرام",sn,Math.round(img.length/1024)+"KB")}catch(e){}return}
  var go=function(n){fetch(RELAY,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(p),redirect:"follow"}).then(function(r){return r.json()}).then(function(j){if(!j.ok&&j.error==="busy"&&n<2)setTimeout(function(){go(n+1)},4000)}).catch(function(){if(n<1)setTimeout(function(){go(n+1)},3000)})};
  setTimeout(function(){go(0)},o.tgid?0:2500)}
function wMount(){var box=$("#wBox");if(!box)return;
  if(!wCard.logo){wCard.logo=new Image();wCard.logo.src="../lp/logo-light.png"}
  var fl=document.fonts&&document.fonts.load?Promise.all(["900 40px F","700 40px F","500 40px F","700 40px M","600 20px M"].map(function(s){return document.fonts.load(s)})):Promise.resolve();
  var lg=new Promise(function(r){if(wCard.logo.complete)r();else{wCard.logo.onload=wCard.logo.onerror=r}});
  Promise.all([fl,lg]).catch(function(){}).then(function(){wCard(ORDER,function(c,sn){
    $("#wImg").src=c.toDataURL("image/png");$("#wImg").alt="كارت ضمان التجربة رقم "+sn;box.classList.add("rdy");wSend(c,sn);
    $("#wPdf").onclick=function(){wSave(wPdf(c),"ضمان-الجسمي-"+sn+".pdf");track("WarrantyCard",{f:"pdf"})};
    $("#wPng").onclick=function(){c.toBlob(function(b){wSave(b,"ضمان-الجسمي-"+sn+".png")},"image/png");track("WarrantyCard",{f:"png"})}})})}

/* ===== الربط: وسيط Apps Script → قناة «طلبات الجسمي» + شيت ===== */
// 2026-11-25 (محمد): رسالة الواتساب بيها تفاصيل الطلب مختصرة (مو بس رقم الطلب) — مقفلة لكل صفحات الهبوط
function waLink(){var o=ORDER||{},L=["هلا، هذا كارت ضماني وتأكيد طلبي من صفحة "+LP.name+" ✅","🛡️ رقم الضمان: "+wSerial(o),"رقم الطلب: "+(o.ref||""),"الاسم: "+(o.name||"")];
  if(o.items){var all=o.total+(o.hair?HAIR.price:0);
    L.push("الطلب: "+orderProd(o,1));if(o.cpn)L.push("كود الخصم: "+o.cpn.code+" (نزل "+money(o.cpn.off)+" د.ع)");L.push("المجموع عند الاستلام: "+money(all+shipFor(o.q))+" د.ع ("+(shipFor(o.q)?"ويه التوصيل":"التوصيل مجاني")+")","العنوان: "+o.governorate+" - "+o.address)}
  return "https://wa.me/"+WA+"?text="+encodeURIComponent(L.join("\n"))}
function relay(p){p.page=LP.slug;if(TEST){try{console.log("[TEST] الطلب ما انرسل",p)}catch(e){}return new Promise(function(r){setTimeout(function(){r({ok:true})},900)})}crm(p);return fetch(RELAY,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(p),redirect:"follow"}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||"relay");return j})}
var SRC=(function(){var k="aj_src",q=new URLSearchParams(location.search),v={};["utm_source","utm_campaign","utm_content","utm_term","fbclid","ttclid"].forEach(function(n){if(q.get(n))v[n]=q.get(n).slice(0,n=="ttclid"?400:80)});
  try{if(Object.keys(v).length)sessionStorage.setItem(k,JSON.stringify(v));else v=JSON.parse(sessionStorage.getItem(k)||"{}")}catch(e){}return v})();
/* 2026-11-25 بطلب محمد: رمز الإعلان (آخر 6 أرقام من ad.id بـutm_content={{ad.id}}) يلزگ بسطر الملاحظة، والفريق ينسخه فيوصل client_note بروزنامة */
function adRef(){var a=String(SRC.utm_content||"").replace(/\D/g,"");return a.length>=6?" · إعلان "+a.slice(-6):""}
function srcLine(){var a=SRC.utm_content||SRC.utm_campaign;return a?"الإعلان: "+a+(SRC.utm_campaign&&SRC.utm_content?" · "+SRC.utm_campaign:""):(SRC.fbclid?"الإعلان: ميتا (بدون اسم)":"الإعلان: زيارة مباشرة")}
function hairName(id){var h=HAIR.items.filter(function(x){return x.id===id})[0];return "عطر شعر "+(h?h.name:id)}
function orderProd(o,cust){var B=LP.bundle,q=o.q,ex=o.extra||[];
  function rz(s){var c=CAT[s];return (c&&(cust?c.name||c.rz:c.rz||c.name))||s}
  var P=[(B?((cust?LP.name:B.rz)||LP.name)+(B.contents&&B.items.length>1?" ("+B.contents+")":""):rz(LP.slug)||LP.name)+(q>1?" × "+q:"")];
  tWith(TIERS[o.sel]).forEach(function(s){P.push(rz(s))});
  var cnt={};ex.forEach(function(s){cnt[s]=(cnt[s]||0)+1});Object.keys(cnt).forEach(function(s){P.push(rz(s)+(cnt[s]>1?" × "+cnt[s]:""))});
  if(o.hair)P.push(hairName(o.hair)+(cust?"":" (بـ28 الف بدل 58)"));
  return P.join(" + ")}
/* 2026-12-02 (محمد): نص الطلب بنفس شكل رسالة بوت «روزنامة - انشاء الطلبات» بالضبط، حتى البوت يقرا الأسماء ويحسب المبلغ صح:
   الاسم / «المنتج : <اسم روزنامة> ، العدد N» لكل منتج أو باقة (بدون أقواس ولا محتويات الباقة) / الرقم / المحافظة- العنوان / ملاحظة.
   السبب: «الهيبة (داريوس + فيساري + مخمرية)» دوّخ البوت ونزّل الطلب 77 الف بدال 145. الأسماء من /merchant/products بروزنامة. */
var RZN={"بورفون":"بورڤون","فيساري":"فساري","مخمرية فزاع الخير":"مخمرية","التنوّع اليومي":"التنوع اليومي","الإمبراطوريات الأربع VIP":"الامبراطوريات الاربعة VIP","الإغراء المطلق":"الاغراء المطلق"};
var RZH={urban:"عطر شعر ومعالج urban",chic:"عطر شعر ومعالج  chic",silky:"عطر شعر ومعالج silky",majestic:"عطر شعر ومعالج magestic"};
function rzN(n){n=String(n||"").split("||")[0].trim();return RZN[n]||n}
function botLines(o){var B=LP.bundle,L=[],cnt={},ord=[];
  function add(n,k){n=rzN(n);if(!cnt[n]){cnt[n]=0;ord.push(n)}cnt[n]+=k}
  add(B?(B.rz||LP.name):((CAT[LP.slug]||{}).rz||LP.name),o.q);
  tWith(TIERS[o.sel]).forEach(function(s){add((CAT[s]||{}).rz||(CAT[s]||{}).name||s,1)});
  (o.extra||[]).forEach(function(s){add((CAT[s]||{}).rz||(CAT[s]||{}).name||s,1)});
  if(o.hair){var n=RZH[o.hair]||hairName(o.hair);cnt[n]=(cnt[n]||0)+1;if(ord.indexOf(n)<0)ord.push(n)}
  ord.forEach(function(n){L.push("المنتج : "+n+" ، العدد "+cnt[n])});return L}
/* شكد البوت راح يحسبها للمواد: سعر روزنامة (final_price) لكل منتج. التوصيل (5,000) البوت يضيفه وحده، فما ينكتب بالمبلغ (محمد 2026-12-03).
   الأسعار منسوخة من روزنامة 2026-12-02؛ إذا تغيّر سعر بروزنامة حدّثه هنا (python3 ~/aljassmi-os/tools/rozenama.py). */
var RZP={"نبض":115000,"سور":90000,"فساري":88000,"سارفن":78000,"كيفورا":73000,"دمار":68000,"إليت":63000,"اجا الليل":35000,"فزاع الخير":35000,"مخمرية":20000,
  "بورڤون":95000,"داريوس":100000,"كالفيان":85000,"فيرونتي":68000,"نار الليل":90000,"الرقي والانتعاش":108000,"الاغراء المطلق":118000,"الحكاية الكاملة":128000,
  "القلب والقوة":130000,"الهيبة":140000,"الامبراطوريات الاربعة VIP":275000,"التنوع اليومي":295000,"كبار شخصيات الجسمي VVIP":661000,"سطوة الأثر":151000,
  "عطر شعر ومعالج urban":28000,"عطر شعر ومعالج  chic":28000,"عطر شعر ومعالج silky":28000,"عطر شعر ومعالج magestic":28000};
function botSum(o){var t=0,miss=0;botLines(o).forEach(function(x){var m=x.match(/^المنتج : (.+) ، العدد (\d+)$/);if(!m)return;if(RZP[m[1]]==null)miss=1;else t+=RZP[m[1]]*m[2]});return miss?-1:t}
/* طلب مكرر: نفس الرقم ثبّت من نفس الموبايل خلال 24 ساعة (مثلاً الطلب الأول انرسل لما طلع بنص الخطوات، ورجع ثبّت مرة ثانية) */
function prevOrder(o){var k="aj_last",p=null;try{p=JSON.parse(localStorage.getItem(k)||"null")}catch(e){}
  if(p&&p.ph===o.phone&&p.ref!==o.ref&&Date.now()-p.t<864e5)o.prev={ref:p.ref,m:Math.max(1,Math.round((Date.now()-p.t)/6e4)),pg:p.pg||""};
  try{localStorage.setItem(k,JSON.stringify({ph:o.phone,ref:o.ref,t:Date.now(),pg:LP.name}))}catch(e){}}
function orderText(o){
  var B=LP.bundle, q=o.q, ex=o.extra, hp=o.hair?HAIR.price:0, all=o.total+hp, pay=all+shipFor(q), bot=botSum(o); /* pay = ويه التوصيل (للفريق)، all = المواد بس (لرسالة البوت) */
  var rzBase=(B?TIERS[o.sel].price:U*q)+ex.reduce(function(a,s){return a+CAT[s].price},0), rzDisc=rzBase-o.total;
  var L=[];
  if(o.prev)L.push("🔁 #طلب_مكرر: نفس الزبون ثبّت طلب "+o.prev.ref+" قبل "+(o.prev.m<90?o.prev.m+" دقيقة":Math.round(o.prev.m/60)+" ساعة")+(o.prev.pg&&o.prev.pg!==LP.name?" (صفحة "+o.prev.pg+")":"")+". هذا الأحدث: نزّلوا واحد بس بعد ما تتأكدون وياه","");
  L.push(o.name);L=L.concat(botLines(o));L.push(o.phone);if(o.phone2)L.push(o.phone2);
  L.push(o.governorate+"- "+o.address,"ملاحظة : تجربة العطر من خلال التيستر فقط والتأكد من سلامة الطلب · المبلغ عند الاستلام "+money(all)+adRef());
  L.push("","━━━━━━━━━━━━","للفريق بس (لا ينسخ): #طلب_جديد "+o.ref);
  if(bot<0)L.push("⚠️ منتج اسمه مو بقائمة روزنامة: تأكدوا من المبلغ بروزنامة ("+money(all)+" د.ع بدون توصيل)");else if(bot!==all)L.push("⚠️ البوت راح يحسب المواد "+money(bot)+" د.ع، عدّلوها بروزنامة إلى "+money(all)+" د.ع (بدون توصيل)");
  if(!shipFor(q))L.push("⚠️ التوصيل مجاني: شيلوا الـ5,000 اللي يضيفه البوت");
  L.push("المجموع عند الاستلام: "+money(pay)+" د.ع · "+tName(TIERS[o.sel])+(shipFor(q)?" · ويه التوصيل":" · التوصيل مجاني")+(rzDisc>0?" · بعد خصم "+money(rzDisc):"")+(o.up2?" · ⬆️ زادها من عرض القطعة الثانية":""));
  if(o.hair)L.push("عطر الشعر بـ28 الف بدل 58");
  if(o.cpn)L.push("🎟️ كود "+o.cpn.code+" · "+o.cpn.by+" نزل "+money(o.cpn.off));
  L.push("الطلب للزبون: "+orderProd(o,1),"المصدر: صفحة "+LP.name,"🛡️ رقم الضمان: "+wSerial(o),srcLine());
  if(!o.phOk)L.push("⚠️ الزبون ما أكد رقمه (طلع قبل التأكيد): تأكدوا من الرقم");
  return L.join("\n");
}
function capiData(v,ids,n){function ck(k){var m=document.cookie.match(new RegExp("(?:^|; )"+k+"=([^;]*)"));return m?decodeURIComponent(m[1]):""}var fbc=ck("_fbc");if(!fbc&&SRC.fbclid)fbc="fb.1."+Date.now()+"."+SRC.fbclid;return {fbp:ck("_fbp"),fbc:fbc,ttp:ck("_ttp"),ttclid:SRC.ttclid||"",src:SRC.utm_source||"",ua:navigator.userAgent.slice(0,400),url:location.href.split("#")[0].slice(0,500),value:v,currency:"IQD",ids:ids,n:n}}
function payload(o){if(!o.ref){o.ref=LP.code+"-"+Date.now().toString(36).toUpperCase();prevOrder(o)}
  return {kind:"order",page:LP.slug,ref:o.ref,name:o.name,phone:o.phone,phone2:o.phone2||"",governorate:o.governorate,summary:botLines(o).map(function(x){return x.replace("المنتج : ","").replace(" ، العدد "," × ")}).join(" + ")+(o.prev?" · 🔁 مكرر "+o.prev.ref:"")+(o.cpn?" · كود "+o.cpn.code:""),text:orderText(o),capi:capiData(o.total+(o.hair?HAIR.price:0),o.items.map(function(s){return CAT[s].pid}).concat(o.hair?["hair-"+o.hair]:[]),o.items.length)}}
function placeOrder(o){return relay(payload(o)).then(function(j){o.tgid=j&&j.id||0;track("Purchase",{content_ids:o.items.map(function(s){return CAT[s].pid}).concat(o.hair?["hair-"+o.hair]:[]),content_type:"product",value:o.total+(o.hair?HAIR.price:0),currency:"IQD",num_items:o.items.length},{eventID:o.ref})})}
// مطابقة متقدمة: نعطي البكسل رقم الزبون واسمه ومحافظته لحظة «ثبّت»، والبكسل يشفّرهن بنفسه (SHA-256) قبل ما يطلعن
var GOV_EN={"بغداد":"baghdad","البصرة":"basra","نينوى":"nineveh","أربيل":"erbil","النجف":"najaf","كربلاء":"karbala","بابل":"babil","ذي قار":"dhiqar","الأنبار":"anbar","ديالى":"diyala","صلاح الدين":"salahaddin","كركوك":"kirkuk","واسط":"wasit","ميسان":"maysan","الديوانية":"diwaniyah","المثنى":"muthanna","السليمانية":"sulaymaniyah","دهوك":"duhok","حلبجة":"halabja"};
function matchUser(o){try{if(window.AJ_TT_USER)AJ_TT_USER(o.phone)}catch(e){}try{if(window.AJ_SNAP_USER&&!TEST)AJ_SNAP_USER(o.phone)}catch(e){}try{if(!window.fbq||typeof AJ_PIXEL==="undefined"||TEST)return;var n=o.name.toLowerCase().split(/\s+/).filter(Boolean),u={ph:"964"+o.phone.slice(1),country:"iq"};if(n[0])u.fn=n[0];if(n.length>1)u.ln=n[n.length-1];if(GOV_EN[o.governorate])u.ct=GOV_EN[o.governorate];fbq("init",AJ_PIXEL,u)}catch(e){}}
function track(ev,p,o){if(TEST){try{console.log("[TEST] بكسل:",ev)}catch(e){}return}try{if(window.AJ_TT)AJ_TT(ev,p,o)}catch(e){}try{if(window.AJ_SNAP)AJ_SNAP(ev,p,o)}catch(e){}try{if(!window.fbq)return;var std=["Purchase","AddToCart","InitiateCheckout","ViewContent","CustomizeProduct","Contact","AddPaymentInfo"];if(std.indexOf(ev)>=0)fbq("track",ev,p||{},o||{});else fbq("trackCustom",ev,p||{})}catch(e){}}

/* ===== عدّاد حقيقي (زوار + طلبات هالصفحة) ===== */
(function(){var sid;try{sid=sessionStorage.getItem("aj_sid")||Math.random().toString(36).slice(2,12);sessionStorage.setItem("aj_sid",sid)}catch(e){sid=Math.random().toString(36).slice(2,12)}
  function ping(){if(TEST)return;fetch(RELAY+"?a=ping&p="+LP.slug+"&s="+encodeURIComponent(sid)+"&t="+Date.now(),{redirect:"follow"}).then(function(r){return r.json()}).then(function(j){if(!j.ok)return;
    // 2026-11-24 بطلب محمد: ما نظهر عدد الطلبات اللي انباعت أبداً
    if(j.now>=3){$("#liveNow").textContent=j.now;$("#live").hidden=false}}).catch(function(){})}
  ping();setInterval(function(){if(!document.hidden)ping()},60000)})();

/* ===== حركة الهيرو (لكل عطر شخصيته) ===== */
(function(){var cv=$(".stage canvas.fx");if(!cv||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  var cx=cv.getContext("2d"),W,H,P=[],mode=LP.fx||"mist",dpr=Math.min(2,window.devicePixelRatio||1),t0=performance.now();
  function rs(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}rs();addEventListener("resize",rs);
  var col=LP.theme.fxc||"176,169,154";
  function mk(){var p={x:(mode==="mist"?.18+Math.random()*.64:Math.random())*W,y:H*(.35+Math.random()*.65),r:mode==="mist"?8+Math.random()*26:1+Math.random()*2.4,vy:-(.15+Math.random()*(mode==="embers"?.9:.35)),vx:(Math.random()-.5)*.3,a:0,life:0,max:220+Math.random()*260};return p}
  for(var i=0;i<(mode==="mist"?18:46);i++){var p=mk();p.life=Math.random()*p.max;P.push(p)}
  var vis=true;new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(cv);
  (function fr(now){requestAnimationFrame(fr);if(!vis||document.hidden)return;cx.clearRect(0,0,W,H);var t=(now-t0)/1000;
    if(mode==="pulse"){ // خط نبض يمر ورا العطر
      cx.lineWidth=2;cx.strokeStyle="rgba("+col+",.55)";cx.beginPath();var y0=H*.56,ph=(t*0.55)%1;
      for(var x=0;x<=W;x+=3){var u=(x/W-ph+1)%1,y=y0;if(u>.40&&u<.62){var k=(u-.40)/.22;y=y0-Math.sin(k*Math.PI*3)*Math.exp(-Math.pow((k-.35)*4,2))*H*.17}x===0?cx.moveTo(x,y):cx.lineTo(x,y)}cx.stroke();
      var g=1+.06*Math.max(0,Math.sin(t*Math.PI*2*1.1));cv.style.transform="scale("+g+")";}
    P.forEach(function(p,j){p.life++;p.x+=p.vx+(mode==="embers"?Math.sin((p.life+j)*.05)*.35:0);p.y+=p.vy;var k=p.life/p.max;p.a=Math.sin(Math.min(1,k)*Math.PI);
      if(p.life>p.max||p.y<-30){P[j]=mk()}
      if(mode==="mist"){var gr=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,"rgba("+col+","+(.12*p.a)+")");gr.addColorStop(1,"rgba("+col+",0)");cx.fillStyle=gr;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}
      else{cx.fillStyle="rgba("+col+","+((mode==="embers"?.85:.6)*p.a)+")";cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();if(mode==="embers"&&p.r>2){cx.fillStyle="rgba(255,200,120,"+(.25*p.a)+")";cx.beginPath();cx.arc(p.x,p.y,p.r*2.6,0,7);cx.fill()}}})
  })(t0)})();

/* قمع صفحة الهبوط (2026-11-23): ViewContent = وصل لقسم الطلب (مو تحميل الصفحة)، CustomizeProduct = بدا يكتب اسمه */
function vcOnce(){if(window.__vc)return;window.__vc=1;track("ViewContent",{content_ids:(LP.bundle?LP.bundle.items:[LP.slug]).map(function(s){return CAT[s].pid}),content_name:LP.name,content_type:"product",value:total(),currency:"IQD"})}
if(inOrder)vcOnce();
if(TEST)(function(){function a(){var b=document.createElement("div");b.className="testpill";b.textContent="وضع تجربة: ما ينرسل طلب";document.body.appendChild(b)}document.body?a():document.addEventListener("DOMContentLoaded",a)})();
// وضع التجربة فقط: ?test=1&step=up يفتح خطوة تأكيد الرقم مباشرة (للمعاينة على التلفون)
// وضع التجربة فقط: ?test=1&step=done يفتح شاشة «تم التثبيت» مع كارت الضمان (ما يدز شي)
if(TEST&&/[?&]step=done(&|$)/.test(location.search)){ORDER={name:"محمد حيدر",phone:"07701234567",phone2:"",governorate:"بغداد",address:"تجربة",items:items(),q:qty(),sel:SEL,extra:EXTRA.slice(),sum:sum(),disc:disc(),total:total(),cpn:CPN,ref:LP.code+"-"+Date.now().toString(36).toUpperCase()};SENT=null;$("#up").classList.add("open");document.body.style.overflow="hidden";done()}
if(TEST&&/[?&]step=up(&|$)/.test(location.search)){ORDER={name:"تجربة",phone:"07701234567",phone2:"",governorate:"بغداد",address:"تجربة",items:items(),q:qty(),sel:SEL,extra:EXTRA.slice(),sum:sum(),disc:disc(),total:total(),cpn:CPN};SENT=null;showCheck()}
window.AJ_OK=1;/* guard.js: المحرك خلّص تشغيله وزر «ثبّت» مربوط. إذا ما وصلنا هنا، guard.js يمسك الطلب */
})();

/* 2026-12-01 (محمد «خففها»): صور الفيديوهات (poster) تتحمّل بس لمّا الفيديو يقرب، مو كلها أول ما تنفتح الصفحة. */
(function(){function show(v){var p=v.getAttribute("data-poster");if(p){v.poster=p;v.removeAttribute("data-poster")}}
var io="IntersectionObserver" in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:"600px 300px"}):null;
function scan(){var vs=document.querySelectorAll("video[data-poster]:not([data-lz])");for(var i=0;i<vs.length;i++){vs[i].setAttribute("data-lz","1");if(io)io.observe(vs[i]);else show(vs[i])}}
document.addEventListener("play",function(e){if(e.target&&e.target.tagName==="VIDEO")show(e.target)},true);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",scan);else scan();window.addEventListener("load",scan);setTimeout(scan,1500);setTimeout(scan,4000)})();
