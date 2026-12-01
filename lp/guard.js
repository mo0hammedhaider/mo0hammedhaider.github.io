/* 2026-12-01 (محمد): حماية الطلبات — ملف مستقل عن engine.js حتى لو المحرك وكع يبقى يشتغل.
   السبب: يوم 2026/12/1 خطأ بالمحرك وكّف زر «ثبّت» بالهيبة 12 ساعة وضاعت كل الطلبات.
   1) طلب احتياطي: إذا ضغط «ثبّت» وما أحد من المحرك مسكه (وكع)، ينمسك هنا وينرسل للريلاي (تلكرام + الشيت) بدال ما الصفحة تتحدث وتضيع البيانات.
   2) زبون ما كمّل: إذا كتب رقم صحيح وما ثبّت (window.AJ_ORD ما انضبط)، نرسل اسمه ورقمه للريلاي كـ lead (مو طلب):
      بعد 3 دقايق من كتابة الرقم، أو لحظة يطلع من الصفحة، أيهما أول. مرة وحدة بس. ما نرسل فوراً حتى ما يتكرر كل طلب حقيقي بالقناة.
   3) أي خطأ بالمحرك يدز حدث بكسل LP_Error حتى نشوفه بـ Events Manager.
   بوضع التجربة (localhost أو ?test=1) ما ينرسل شي، بس يطبع بالكونسول. */
(function(){
var RELAY="https://script.google.com/macros/s/AKfycbzCI8ZMLFJSYv1Bxrq01OtwmTzFmahi41_Ii9qMr-WVUacFA4u-e7E7tghx_Dbqhd6wXg/exec";
var TEST=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||/[?&]test=1(&|$)/.test(location.search);
var LEAD_MS=180000,leadSent=false,leadT=null,errSent=false;

function el(id){return document.getElementById(id)}
function val(id){var e=el(id);return e?String(e.value||"").trim():""}
function normPhone(s){s=String(s||"").replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(d){return d.charCodeAt(0)-1776}).replace(/\D/g,"");
  if(s.indexOf("00964")===0)s=s.slice(5);else if(s.indexOf("964")===0)s=s.slice(3);if(s.length===10&&s.charAt(0)==="7")s="0"+s;return s}
function okPhone(p){return /^07[3-9]\d{8}$/.test(p)}
function LPv(){return window.LP||{}}
function slug(){return LPv().slug||location.pathname.split("/").filter(Boolean)[0]||"lp"}
function pname(){return LPv().name||String(document.title||"").split("—")[0].trim()||slug()}
function picked(){var t=document.querySelector("#tiers .tier.on")||document.querySelector(".tier.on");
  return t?String(t.innerText||t.textContent||"").replace(/\s*\n\s*/g," · ").replace(/\s+/g," ").trim().slice(0,140):""}
function fields(){return {name:val("nm"),phone:normPhone(val("ph")),phone2:normPhone(val("ph2")),gov:val("gv"),addr:val("ad"),cpn:val("cp"),pick:picked()}}
function now(){var d=new Date();return d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate()+" "+("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}

function send(body,useBeacon){body.page=slug();var s=JSON.stringify(body);
  if(TEST){try{console.log("[TEST] guard ما انرسل",body)}catch(e){}return Promise.resolve({ok:true})}
  if(useBeacon&&navigator.sendBeacon){try{if(navigator.sendBeacon(RELAY,new Blob([s],{type:"text/plain;charset=UTF-8"})))return Promise.resolve({ok:true})}catch(e){}}
  return fetch(RELAY,{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:s,redirect:"follow",keepalive:true}).then(function(r){return r.json()})}

/* ===== 2) زبون كتب رقمه وما كمّل ===== */
function sendLead(why){if(leadSent||window.AJ_ORD)return;var f=fields();if(!okPhone(f.phone))return;leadSent=true;clearTimeout(leadT);
  var L=["⚠️ #زبون_ما_كمّل (مو طلب، اتصلوا بيه)","كتب رقمه بصفحة "+pname()+" وما ثبّت الطلب ("+why+")","الاسم: "+(f.name||"ما كتب"),"الرقم: "+f.phone];
  if(f.phone2&&okPhone(f.phone2))L.push("رقم ثاني: "+f.phone2);if(f.gov)L.push("المحافظة: "+f.gov);if(f.addr)L.push("العنوان: "+f.addr);if(f.pick)L.push("كان مختار: "+f.pick);
  L.push("الوقت: "+now(),"المصدر: صفحة "+pname());
  send({kind:"lead",ref:"LEAD-"+Date.now().toString(36).toUpperCase(),name:f.name.length>=2?f.name.slice(0,80):"بدون اسم",phone:f.phone,governorate:f.gov,summary:"ما كمّل · "+(f.pick||""),text:L.join("\n").slice(0,1500)},why!=="3 دقايق").catch(function(){})}
function armLead(){if(leadSent||window.AJ_ORD||leadT)return;if(okPhone(normPhone(val("ph"))))leadT=setTimeout(function(){leadT=null;sendLead("3 دقايق")},LEAD_MS)}
document.addEventListener("input",function(e){if(e.target&&e.target.id==="ph")armLead()},true);
document.addEventListener("change",function(e){if(e.target&&e.target.id==="ph")armLead()},true);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")sendLead("طلع من الصفحة")});
window.addEventListener("pagehide",function(){sendLead("طلع من الصفحة")});

/* ===== 1) طلب احتياطي إذا المحرك وكع ===== */
function bad(id,on){var e=el(id);if(!e)return on;var w=e.closest?e.closest(".f"):null;if(w)w.classList[on?"add":"remove"]("err");return on}
/* القرار وقت الضغط (مو على نسخة المحرك): المحرك أول سطر بمعالجه e.preventDefault().
   إذا الحدث وصل لـ document وما أحد منعه = المحرك ما مربوط (وكع) → نمسكه احنا. وإذا المحرك نفسه وكع بنص المعالجة قبل ما يستلم الطلب → نمسكه هم. */
var inSub=false,errSub=false;
document.addEventListener("submit",function(e){if(e.target&&e.target.id==="form"){inSub=true;errSub=false}},true);
document.addEventListener("submit",function(e){var form=e.target;if(!form||form.id!=="form")return;inSub=false;
  if(e.defaultPrevented&&!(errSub&&!window.AJ_ORD))return;
  e.preventDefault();if(window.AJ_ORD)return;
  var f=fields(),b=[bad("nm",f.name.length<2),bad("ph",!okPhone(f.phone)),bad("gv",!f.gov),bad("ad",f.addr.length<4)];
  if(b.some(Boolean)){alert("كمّل معلوماتك: الاسم، رقم الموبايل (07xxxxxxxxx)، المحافظة، والعنوان");return}
  window.AJ_ORD=1;clearTimeout(leadT);
  var ref=(LPv().code||"LP")+"-G"+Date.now().toString(36).toUpperCase();
  var L=["🆘 #طلب_احتياطي "+ref,"الصفحة صار بيها خلل والطلب انمسك بالحماية. اتصلوا بالزبون وأكدوا الطلب والسعر.","الاسم: "+f.name,"الرقم: "+f.phone];
  if(f.phone2&&okPhone(f.phone2))L.push("رقم ثاني: "+f.phone2);L.push("المحافظة: "+f.gov,"العنوان: "+f.addr,"الطلب: "+(f.pick||pname()));if(f.cpn)L.push("كود الخصم: "+f.cpn);
  L.push("الوقت: "+now(),"المصدر: صفحة "+pname());
  var body={kind:"order",ref:ref,name:f.name.slice(0,80),phone:f.phone,phone2:f.phone2||"",governorate:f.gov,summary:"احتياطي · "+(f.pick||pname()),text:L.join("\n").slice(0,1500)};
  var btn=form.querySelector("[type=submit],button");if(btn){btn.disabled=true;btn.textContent="لحظة..."}
  function thanks(){form.innerHTML='<div style="text-align:center;padding:28px 12px;line-height:1.9"><div style="font-size:42px;color:#2e7d32">✓</div><b style="font-size:20px">وصل طلبك</b><p style="margin:8px 0 0">راح نتصل بيك على <b dir="ltr">'+f.phone+'</b> حتى نأكد الطلب ويّاك.</p></div>'}
  send(body,false).then(function(j){if(j&&j.ok===false&&j.error!=="busy")throw 0;thanks()}).catch(function(){send(body,true);thanks()});
  try{if(window.fbq&&!TEST)fbq("trackCustom","LP_GuardOrder",{page:slug()})}catch(x){}
});

/* المحرك يعبّي قائمة المحافظات؛ إذا وكع قبلها تبقى فاضية والزبون ما يكدر يختار → نعبيها احنا */
var GOV=["بغداد","البصرة","نينوى","أربيل","النجف","كربلاء","بابل","ذي قار","الأنبار","ديالى","صلاح الدين","كركوك","واسط","ميسان","الديوانية","المثنى","السليمانية","دهوك","حلبجة"];
function fillGov(){var g=el("gv");if(!g||g.tagName!=="SELECT"||g.options.length>1)return;
  g.innerHTML+=GOV.map(function(x){return"<option>"+x+"</option>"}).join("")}
document.addEventListener("DOMContentLoaded",fillGov);window.addEventListener("load",fillGov);
document.addEventListener("pointerdown",function(e){if(e.target&&e.target.id==="gv")fillGov()},true);
document.addEventListener("focusin",function(e){if(e.target&&e.target.id==="gv")fillGov()},true);

/* ===== 3) خطأ بالمحرك → حدث بكسل ===== */
window.addEventListener("error",function(e){var src=String((e&&e.filename)||"");if(src.indexOf("engine.js")<0)return;if(inSub)errSub=true;if(errSent)return;errSent=true;
  var p={page:slug(),line:e.lineno||0,msg:String(e.message||"").slice(0,90)};
  if(TEST){try{console.log("[TEST] guard: LP_Error",p)}catch(x){}return}
  try{if(window.fbq)fbq("trackCustom","LP_Error",p)}catch(x){}});
})();
