/* بكسل سناب شات — دار الجسمي (2026-11-26)
   ملف واحد لكل الصفحات. ما يشتغل لحد ما ينحط رقم البكسل بـ SNAP_PIXEL.
   الربط: سطر واحد داخل track() بكل محرّك:  if(window.AJ_SNAP)AJ_SNAP(ev,p,o);
   وداخل matchUser (لحظة «ثبّت»):           if(window.AJ_SNAP_USER)AJ_SNAP_USER(o.phone);
   ما يرسل شي من localhost أو ?test=1 (نفس حماية بكسل ميتا). */
(function () {
  var SNAP_PIXEL = "a0a6273a-69f4-486a-a81c-64471731242d"; // «giggi_black Pixel»، حساب giggi_black (Promofix) — الوحيد المعتمد (2026-12-01)
  var RATE = 1310;          // دينار لكل دولار: سناب يحسب العائد بالدولار مثل الصرف
  var CUR = "USD";

  var LOCAL = /^(localhost|127\.0\.0\.1|192\.168\..*|10\..*)$/.test(location.hostname);
  var TEST = /[?&]test=1/.test(location.search);
  window.AJ_SNAP = function () {};
  window.AJ_SNAP_USER = function () {};
  if (!SNAP_PIXEL || LOCAL || TEST) return;

  (function (e, t, n) {
    if (e.snaptr) return;
    var a = (e.snaptr = function () {
      a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments);
    });
    a.queue = [];
    var r = t.createElement("script");
    r.async = !0;
    r.src = n;
    var u = t.getElementsByTagName("script")[0];
    u.parentNode.insertBefore(r, u);
  })(window, document, "https://sc-static.net/scevent.min.js");

  snaptr("init", SNAP_PIXEL, {});
  snaptr("track", "PAGE_VIEW");

  // أسماء أحداث ميتا ← أسماء سناب. الأحداث المخصصة (Sec_، ApplyCoupon…) ما تنرسل لسناب.
  var MAP = {
    ViewContent: "VIEW_CONTENT",
    AddToCart: "ADD_CART",
    InitiateCheckout: "START_CHECKOUT",
    AddPaymentInfo: "ADD_BILLING",
    Purchase: "PURCHASE"
  };
  var usd = function (iqd) { return Math.round((+iqd || 0) / RATE * 100) / 100; };

  window.AJ_SNAP = function (ev, p, o) {
    try {
      var s = MAP[ev];
      if (!s) return;
      p = p || {};
      var d = {};
      if (p.content_ids) d.item_ids = p.content_ids.map(String);
      if (p.value != null) { d.price = String(p.currency || "IQD").toUpperCase() === "USD" ? Math.round(+p.value * 100) / 100 : usd(p.value); d.currency = CUR; }
      if (p.num_items != null) d.number_items = p.num_items;
      if (s === "PURCHASE" && o && o.eventID) {
        d.transaction_id = String(o.eventID);
        d.client_dedup_id = String(o.eventID);
      }
      snaptr("track", s, d);
    } catch (e) {}
  };

  // رقم الزبون بلحظة «ثبّت» حتى سناب يطابقه بحساب (يتشفّر بالمتصفح قبل الإرسال)
  window.AJ_SNAP_USER = function (phone) {
    try {
      var ph = String(phone || "").replace(/\D/g, "");
      if (!ph) return;
      if (ph.charAt(0) === "0") ph = "964" + ph.slice(1);
      snaptr("init", SNAP_PIXEL, { user_phone_number: ph });
    } catch (e) {}
  };
})();
