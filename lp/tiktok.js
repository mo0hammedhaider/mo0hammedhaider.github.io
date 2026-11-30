/* بكسل تيك توك — دار الجسمي (2026-11-30)
   البكسل: «Aljassmi Web aljassmi.store» · pixel_id 7713735028773027847 · الحساب 7651352359330906132.
   ملف واحد. ينحمّل قبل engine.js بالصفحات اللي عليها إعلانات تيك توك (أولها bf-haiba).
   الربط بـ engine.js:  داخل track():      if(window.AJ_TT)AJ_TT(ev,p,o);
                        داخل matchUser():  if(window.AJ_TT_USER)AJ_TT_USER(o.phone);
   ما يرسل شي من localhost أو ?test=1 (نفس حماية بكسل ميتا). */
(function () {
  var TT_PIXEL = "DC6BDEJC77U1E07499L0"; // pixel_code
  var CUR = "IQD";                        // نفس عملة الحساب الإعلاني

  var LOCAL = /^(localhost|127\.0\.0\.1|192\.168\..*|10\..*)$/.test(location.hostname);
  var TEST = /[?&]test=1/.test(location.search);
  window.AJ_TT = function () {};
  window.AJ_TT_USER = function () {};
  if (!TT_PIXEL || LOCAL || TEST) return;

  !function (w, d, t) {
    w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
    ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
    ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
    for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
    ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
    ttq.load = function (e, n) {
      var r = "https://analytics.tiktok.com/i18n/pixel/events.js";
      ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {};
      var s = d.createElement("script"); s.type = "text/javascript"; s.async = !0; s.src = r + "?sdkid=" + e + "&lib=" + t;
      var f = d.getElementsByTagName("script")[0]; f.parentNode.insertBefore(s, f);
    };
    ttq.load(TT_PIXEL);
    ttq.page();
  }(window, document, "ttq");

  // أسماء أحداث ميتا ← أسماء تيك توك. الأحداث المخصصة (Sec_، ApplyCoupon، QuizDone…) ما تنرسل.
  var MAP = {
    ViewContent: "ViewContent",
    AddToCart: "AddToCart",
    InitiateCheckout: "InitiateCheckout",
    AddPaymentInfo: "AddPaymentInfo",
    Purchase: "CompletePayment"
  };

  window.AJ_TT = function (ev, p, o) {
    try {
      var t = MAP[ev];
      if (!t) return;
      p = p || {};
      var d = {};
      if (p.content_ids) d.contents = p.content_ids.map(function (id) { return { content_id: String(id), content_type: "product", quantity: 1 }; });
      if (p.value != null) { d.value = +p.value || 0; d.currency = CUR; }
      var opt = {};
      if (o && o.eventID) opt.event_id = String(o.eventID); // رقم الطلب: نفسه بالسيرفر لاحقاً حتى ما ينحسب مرتين
      ttq.track(t, d, opt);
    } catch (e) {}
  };

  // رقم الزبون بلحظة «ثبّت» حتى تيك توك يطابقه بحساب (المكتبة تشفّره بالمتصفح قبل الإرسال)
  window.AJ_TT_USER = function (phone) {
    try {
      var ph = String(phone || "").replace(/\D/g, "");
      if (!ph) return;
      if (ph.charAt(0) === "0") ph = "964" + ph.slice(1);
      ttq.identify({ phone_number: "+" + ph });
    } catch (e) {}
  };
})();
