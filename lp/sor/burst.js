/* انكسار سور (2026-12-11، محمد): أول ما تنفتح الصفحة القنينة موجودة، بعدين تنكسر وتطلع مكوناتها،
   المكونات تتطشر على الصفحة وترجع تتجمع وتبقى القنينة، والمي يطير على أزرار «اطلب» ويطشر عليها ويبقى قطرات.
   الفيديو بخلفية بيضة 255 + multiply حتى ما يبين إنه فيديو. ما يلمس الطلب ولا الأزرار (pointer-events:none).
   ملفاته: lp/sor/burst.mp4 · burst.webp · ing.webp (يطلعها src/sor_burst_assets.py) */
(function(){
"use strict";
var LP=window.LP||{};if(!LP.burst)return;
var B=LP.burst,BASE=B.base||"../lp/sor/";
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var NC=navigator.connection||{};if(RM||NC.saveData||/(^|-)2g$/.test(NC.effectiveType||""))return;
/* multiply لازم على .sbv نفسه (z-index يسوي مجموعة معزولة؛ لو على الفيديو يبيّض الكتابة اللي جوّاه) */
/* الفريم 1080x1920: القنينة من x316 لـ767، ومن y357 لـ1629 */
var FW=1080,FH=1920,BX0=316,BX1=767,BY0=357,BY1=1629;
/* أوقات المقطع (ثانية): الانفجار، بداية الرجعة، القنينة رجعت */
var TB=.37,TR=3.32,TE=4.12;
/* للفحص بس: ?sbt=1.2 يوكف الحركة على هذا الوقت */
var FREEZE=+((location.search.match(/[?&]sbt=([\d.]+)/)||[])[1]||0);
var ING={"grapefruit":[0,0,128,119],"ginger":[130,0,128,106],"tonka":[260,0,107,128],"lichen":[369,0,128,123],"leaf2":[499,0,92,90],"jasmine":[593,0,128,119],"leaf":[723,0,90,128],"amber":[815,0,115,128],"petal":[932,0,58,86],"amber2":[992,0,73,100]};
var PICK=["grapefruit","jasmine","leaf","ginger","amber","petal","grapefruit","leaf2","jasmine","lichen","amber2","tonka","petal","leaf"];
var DPR=Math.min(window.devicePixelRatio||1,2);
function cl(v,a,b){return v<a?a:v>b?b:v}
function eo(t){return 1-Math.pow(1-t,3)}
function ei(t){return t*t*t}
function rnd(a,b){return a+Math.random()*(b-a)}

function css(){var s=document.createElement("style");s.textContent=
".sbv{position:absolute;z-index:2;pointer-events:none;mix-blend-mode:multiply;opacity:0;transition:opacity .35s ease;transform-origin:50% 51.7%}"+
".sbv.on{opacity:1}.sbv video{display:block;width:100%;height:100%;"+
"-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 78%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 78%,transparent 100%)}"+
".stage img.btl.sbHide{opacity:0!important;transition:opacity .35s ease}"+
"canvas.sbo{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:55;pointer-events:none;display:none}"+
"canvas.sbd{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1;border-radius:inherit}";
document.head.appendChild(s)}

function init(){
  var st=document.querySelector(".hero .stage"),img=st&&st.querySelector("img.btl");
  if(!st||!img)return;
  css();
  var wrap=document.createElement("div");wrap.className="sbv";
  var v=document.createElement("video");
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");
  v.setAttribute("webkit-playsinline","");v.preload="auto";v.disablePictureInPicture=true;v.setAttribute("aria-hidden","true");
  v.poster=BASE+"burst.webp";
  wrap.appendChild(v);st.appendChild(wrap);

  /* مكان الفيديو: القنينة بالفيديو فوك القنينة بالصورة بالضبط */
  function place(){
    var h=img.offsetHeight;if(!h)return;var k=h/(BY1-BY0);
    var W=FW*k,H=FH*k,sr=st.getBoundingClientRect(),ir=img.getBoundingClientRect();
    /* x من المستطيل الحقيقي (الطفو بس فوك وجوه)، وy من offsetTop حتى الطفو ما يدخل بالقياس */
    var cx=ir.left-sr.left+ir.width/2,top=img.offsetTop-BY0*k;
    wrap.style.width=W+"px";wrap.style.height=H+"px";
    wrap.style.left=(cx-((BX0+BX1)/2)*k)+"px";wrap.style.top=top+"px";
  }
  place();addEventListener("resize",place);

  /* الطفو: نفس أنيميشن الصورة وبنفس الطور، حتى التبديل ما يبين */
  function syncFloat(){
    try{var ia=img.getAnimations&&img.getAnimations()[0];if(!ia)return;
      var cs=getComputedStyle(img);wrap.style.animation=cs.animationName+" "+cs.animationDuration+" "+cs.animationTimingFunction+" infinite";
      var wa=wrap.getAnimations()[0];if(wa)wa.currentTime=ia.currentTime}catch(e){}
  }

  var ov=document.createElement("canvas");ov.className="sbo";document.body.appendChild(ov);
  var ox=ov.getContext("2d"),atlas=new Image();atlas.src=BASE+"ing.webp";

  /* ===== قطرات على الأزرار ===== */
  var PADS=[];
  function pad(el){
    for(var i=0;i<PADS.length;i++)if(PADS[i].el===el)return PADS[i];
    if(getComputedStyle(el).position==="static")el.style.position="relative";
    var c=document.createElement("canvas");c.className="sbd";c.setAttribute("aria-hidden","true");el.appendChild(c);
    var p={el:el,c:c,x:c.getContext("2d"),beads:[],w:0,h:0,live:0};PADS.push(p);
    if(window.ResizeObserver)new ResizeObserver(function(){wake()}).observe(el);
    return p;
  }
  function targets(){
    var t=[],vh=innerHeight;
    [].forEach.call(document.querySelectorAll(".sticky .go, .hero a.cta"),function(el){
      var r=el.getBoundingClientRect();if(r.width>40&&r.height>20)t.push({el:el,r:r,vis:r.bottom>0&&r.top<vh});
    });return t;
  }
  function addBead(p,x,y,r){
    if(p.beads.length>34)p.beads.shift();
    /* تلزق وحدة بوحدة: إذا قريبة من قطرة تندمج */
    for(var i=0;i<p.beads.length;i++){var b=p.beads[i],dx=b.x-x,dy=b.y-y;if(dx*dx+dy*dy<(b.r+r)*(b.r+r)*.6){b.r=Math.min(7.5,Math.sqrt(b.r*b.r+r*r));b.born=performance.now();return}}
    p.beads.push({x:x,y:y,r:r,vy:0,s:0,born:performance.now(),ph:Math.random()*6.28});
  }
  function drawBead(g,b,now){
    var a=cl((now-b.born)/180,0,1),r=b.r*(.6+.4*a),x=b.x,y=b.y;
    if(b.s){/* لو تنزل: تطول شوية */g.save();g.translate(x,y);g.scale(.92,1+Math.min(.35,b.vy/180));x=0;y=0}
    var sh=g.createRadialGradient(x,y+r*.45,0,x,y+r*.45,r*1.15);sh.addColorStop(0,"rgba(20,10,2,.22)");sh.addColorStop(1,"rgba(20,10,2,0)");
    g.fillStyle=sh;g.beginPath();g.arc(x,y+r*.45,r*1.15,0,6.283);g.fill();
    var bd=g.createRadialGradient(x,y+r*.25,r*.1,x,y,r);bd.addColorStop(0,"rgba(255,246,232,.22)");bd.addColorStop(.7,"rgba(255,246,232,.06)");bd.addColorStop(1,"rgba(24,12,2,.5)");
    g.fillStyle=bd;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();
    g.strokeStyle="rgba(255,240,220,.55)";g.lineWidth=Math.max(.7,r*.18);g.beginPath();g.arc(x,y,r*.66,.3,2.8);g.stroke();
    g.fillStyle="rgba(255,255,255,.95)";g.beginPath();g.ellipse(x-r*.32,y-r*.36,Math.max(.7,r*.3),Math.max(.5,r*.19),-.6,0,6.283);g.fill();
    if(b.s)g.restore();
  }
  var padRun=0,lastT=0;
  function padTick(now){
    var dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;var busy=false;
    PADS.forEach(function(p){
      var w=p.el.clientWidth,h=p.el.clientHeight;
      if(w!==p.w||h!==p.h){p.w=w;p.h=h;p.c.width=w*DPR;p.c.height=h*DPR}
      var g=p.x;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,w,h);
      for(var i=p.beads.length-1;i>=0;i--){var b=p.beads[i];
        if(now-b.born<200)busy=true;
        if(b.s){busy=true;b.vy=Math.min(70,b.vy+120*dt);b.y+=b.vy*dt;b.x+=Math.sin(now/260+b.ph)*.15;
          if(Math.random()<dt*3&&b.r>3.2){b.r*=.97;p.beads.push({x:b.x+rnd(-1,1),y:b.y-b.r-1,r:rnd(1,1.7),vy:0,s:0,born:now,ph:0})}
          for(var j=0;j<p.beads.length;j++){var o=p.beads[j];if(o!==b&&!o.s&&Math.abs(o.x-b.x)<b.r+o.r-1&&Math.abs(o.y-b.y)<b.r+o.r-1){b.r=Math.min(8,Math.sqrt(b.r*b.r+o.r*o.r));p.beads.splice(j,1);if(j<i)i--;break}}
          if(b.y-b.r>h){p.beads.splice(i,1);continue}}
        drawBead(g,b,now)}
    });
    if(busy)padRun=requestAnimationFrame(padTick);else{padRun=0;lastT=0}
  }
  function wake(){if(!padRun)padRun=requestAnimationFrame(padTick)}
  /* كل كم ثانية قطرة كبيرة تنزل مثل المطر على الزجاج، والصغار يبقون */
  setInterval(function(){if(document.hidden)return;
    PADS.forEach(function(p){var big=p.beads.filter(function(b){return !b.s&&b.r>4.3});
      if(big.length&&p.beads.length>5&&Math.random()<.7){big[Math.floor(Math.random()*big.length)].s=1;wake()}})},3200);

  /* ===== العرض: مكونات + قطرات طايرة ===== */
  var parts=[],drops=[],splash=[],fired=false,show=false,raf=0;
  function vCenter(){var r=wrap.getBoundingClientRect(),k=r.height/FH;return {x:r.left+((BX0+BX1)/2)*k,y:r.top+((BY0+BY1)/2)*k,k:k,w:(BX1-BX0)*k,h:(BY1-BY0)*k}}
  function plan(){
    var c=vCenter(),W=innerWidth,H=innerHeight,n=PICK.length;parts=[];
    for(var i=0;i<n;i++){
      var a=(i/n)*6.283+rnd(-.22,.22)-1.57,rx=W*rnd(.34,.52),ry=Math.min(H*.42,330)*rnd(.55,1.05);
      var tx=cl(c.x+Math.cos(a)*rx,22,W-22),ty=cl(c.y+Math.sin(a)*ry,70,H-140);
      parts.push({n:PICK[i],sx:c.x+rnd(-c.w*.3,c.w*.3),sy:c.y+rnd(-c.h*.3,c.h*.3),tx:tx,ty:ty,
        s:rnd(30,54)*(PICK[i]==="petal"||PICK[i]==="amber2"?.7:1),r0:rnd(-1,1),spin:rnd(-.9,.9),ph:rnd(0,6.28),d:rnd(0,.12)});
    }
  }
  function launch(){
    var c=vCenter(),T=targets(),now=performance.now();if(!T.length)return;
    T.forEach(function(t){
      var p=pad(t.el);
      if(!t.vis){/* زر مو باين: نخلي عليه قطرات من هسه حتى يلكاها الزبون من ينزل */
        for(var i=0;i<14;i++)addBead(p,rnd(.05,.95)*t.r.width,rnd(.12,.85)*t.r.height,i<6?rnd(3.2,6):rnd(1.2,2.6));wake();return}
      var n=t.el.closest(".sticky")?14:9;
      for(var i=0;i<n;i++){
        /* أغلب القطرات على الأطراف حتى كتابة الزر تبقى تنقرا */
        var fx=Math.random()<.72?(Math.random()<.5?rnd(.05,.3):rnd(.7,.95)):rnd(.3,.7);
        var tx=t.r.left+fx*t.r.width,ty=t.r.top+rnd(.1,.55)*t.r.height,sx=c.x+rnd(-c.w*.25,c.w*.25),sy=c.y+rnd(-c.h*.2,c.h*.1);
        drops.push({sx:sx,sy:sy,cx:(sx+tx)/2+rnd(-90,90),cy:Math.min(sy,ty)-rnd(120,260),tx:tx,ty:ty,t0:now+rnd(0,420)+i*45,dur:rnd(620,900),r:rnd(3.2,6.4),pad:p,el:t.el});
      }
    });
  }
  function bez(a,b,c,u){var m=1-u;return m*m*a+2*m*u*b+u*u*c}
  function frame(now){
    var W=innerWidth,H=innerHeight;
    if(ov.width!==Math.round(W*DPR)||ov.height!==Math.round(H*DPR)){ov.width=Math.round(W*DPR);ov.height=Math.round(H*DPR)}
    var g=ox;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
    var t=v.currentTime;
    if(!fired&&t>=TB){fired=true;plan();launch()}
    /* الفيديو يكبر شوية وقت الطيران حتى المكونات تاخذ مساحة أكبر، ويرجع لقياسه قبل لا تتجمع القنينة */
    var up=t<TB?0:t<TB+.55?eo((t-TB)/.55):t<TR?1:t<TE?1-eo((t-TR)/(TE-TR)):0;
    wrap.style.transform=up>0?"scale("+(1+.22*up).toFixed(4)+")":"";
    var c=vCenter();
    /* المكونات */
    if(fired&&atlas.complete&&atlas.naturalWidth){
      parts.forEach(function(p){
        var tt=t-TB-p.d;if(tt<0)return;var x,y,sc,al,rot;
        if(t<TR){var u=eo(cl(tt/.75,0,1));x=p.sx+(p.tx-p.sx)*u;y=p.sy+(p.ty-p.sy)*u;sc=.35+.65*u;al=cl(tt/.12,0,1);
          var fl=cl((tt-.75)/.6,0,1);x+=Math.sin(t*1.1+p.ph)*7*fl;y+=Math.cos(t*.9+p.ph)*6*fl;rot=p.r0+p.spin*(u*2.2+t*.25)}
        else{var u2=ei(cl((t-TR)/(TE-TR-.08),0,1)),fx=p.tx+Math.sin(TR*1.1+p.ph)*7,fy=p.ty+Math.cos(TR*.9+p.ph)*6;
          x=fx+(c.x-fx)*u2;y=fy+(c.y-fy)*u2;sc=1-.75*u2;al=1-cl((u2-.55)/.45,0,1);rot=p.r0+p.spin*(2.2+TR*.25+u2*2)}
        if(al<=0)return;var a=ING[p.n],s=p.s*sc/Math.max(a[2],a[3]);
        g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(rot);g.drawImage(atlas,a[0],a[1],a[2],a[3],-a[2]*s/2,-a[3]*s/2,a[2]*s,a[3]*s);g.restore();
      });
    }
    /* القطرات الطايرة */
    for(var i=drops.length-1;i>=0;i--){var d=drops[i],u=(now-d.t0)/d.dur;if(u<0)continue;
      if(u>=1){var r=d.el.getBoundingClientRect(),lx=d.tx-r.left,ly=d.ty-r.top;
        addBead(d.pad,cl(lx,4,r.width-4),cl(ly,4,r.height-4),d.r*rnd(.8,1.05));
        for(var s2=0,ns=1+(Math.random()*3|0);s2<ns;s2++)addBead(d.pad,cl(lx+rnd(-16,16),3,r.width-3),cl(ly+rnd(-6,14),3,r.height-3),rnd(1.2,2.6));wake();
        for(var k=0;k<7;k++)splash.push({x:d.tx,y:d.ty,vx:rnd(-130,130),vy:rnd(-250,-90),r:rnd(.8,1.9),t0:now});
        drops.splice(i,1);continue}
      var e=u*u*(3-2*u)*.25+u*.75,x=bez(d.sx,d.cx,d.tx,e),y=bez(d.sy,d.cy,d.ty,e),x2=bez(d.sx,d.cx,d.tx,Math.max(0,e-.04)),y2=bez(d.sy,d.cy,d.ty,Math.max(0,e-.04));
      var ang=Math.atan2(y-y2,x-x2),rr=d.r*(.7+.3*Math.min(1,u*4));
      g.save();g.translate(x,y);g.rotate(ang);g.scale(1.55,.85);
      var gr=g.createRadialGradient(-rr*.2,-rr*.25,0,0,0,rr);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.35,"rgba(214,228,238,.55)");gr.addColorStop(1,"rgba(92,112,128,.55)");
      g.fillStyle=gr;g.beginPath();g.arc(0,0,rr,0,6.283);g.fill();g.restore();
    }
    /* الرذاذ من تضرب القطرة بالزر */
    for(i=splash.length-1;i>=0;i--){var q=splash[i],a2=(now-q.t0)/1000;if(a2>.5){splash.splice(i,1);continue}
      var sx=q.x+q.vx*a2,sy=q.y+q.vy*a2+450*a2*a2;g.globalAlpha=1-a2*2;g.fillStyle="rgba(150,175,195,.9)";
      g.beginPath();g.arc(sx,sy,q.r,0,6.283);g.fill();g.fillStyle="rgba(255,255,255,.95)";g.beginPath();g.arc(sx-q.r*.3,sy-q.r*.3,q.r*.4,0,6.283);g.fill();g.globalAlpha=1}
    var live=FREEZE||held||!v.paused&&!v.ended||drops.length||splash.length;
    if(live)raf=requestAnimationFrame(frame);else{raf=0;g.clearRect(0,0,W,H);ov.style.display="none";wrap.style.transform="";show=false}
  }
  var lastPlay=0;
  function play(){
    if(show)return;show=true;fired=false;lastPlay=Date.now();
    try{v.currentTime=FREEZE||0}catch(e){}
    ov.style.display="block";
    if(FREEZE){v.pause();if(!raf)raf=requestAnimationFrame(frame);return}
    var pr=v.play();if(pr&&pr.catch)pr.catch(function(){show=false;ov.style.display="none";back()});
    if(!raf)raf=requestAnimationFrame(frame);
  }
  function back(){img.classList.remove("sbHide");wrap.classList.remove("on")}
  var ready=false;
  function swap(){if(ready)return;ready=true;place();syncFloat();wrap.classList.add("on");img.classList.add("sbHide");setTimeout(play,650)}
  v.addEventListener("loadeddata",function(){if(document.readyState==="complete")swap();else addEventListener("load",function(){setTimeout(swap,250)})});
  v.addEventListener("error",back);
  /* الفيديو ينزل بعد ما الصفحة تفتح، حتى ما يأخر صورة الهيرو */
  function load(){v.src=BASE+"burst.mp4?v="+(B.v||"1");v.load()}
  if(document.readyState==="complete")setTimeout(load,120);else addEventListener("load",function(){setTimeout(load,120)});
  /* تعيده: تدوس على القنينة، أو ترجع للهيرو بعد ما نزلت */
  st.addEventListener("click",function(e){if(ready&&!e.target.closest("a,button,.seal"))play()});
  if("IntersectionObserver" in window){var away=false;new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.intersectionRatio<.05)away=true;else if(away&&en.intersectionRatio>.6&&ready&&Date.now()-lastPlay>9000){away=false;play()}})},{threshold:[0,.05,.6]}).observe(st)}
  /* يطلع من التطبيق بنص الحركة: نوكفها، ومن يرجع تكمل من نفس المكان (ما تبقى واكفة على المكونات) */
  var held=false;document.addEventListener("visibilitychange",function(){if(FREEZE)return;
    if(document.hidden){if(show&&!v.paused){held=true;v.pause()}}
    else if(held){held=false;ov.style.display="block";var r=v.play();if(r&&r.catch)r.catch(function(){});if(!raf)raf=requestAnimationFrame(frame)}});
}
/* 2026-12-12 سرعة: كل شي (البوستر، ing.webp، القياسات) يبدي بعد load، حتى ما يزاحم صورة الهيرو ولا أول رسم. القنينة بالصورة تبقى لحد ما الفيديو يجهز */
if(document.readyState==="complete")setTimeout(init,0);else addEventListener("load",function(){setTimeout(init,0)});
})();
