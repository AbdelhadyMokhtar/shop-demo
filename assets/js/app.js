/* Dokkan — renderer */
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var LK = C.storageKey || "dokkan-lang";
  var lang = localStorage.getItem(LK) || C.defaultLang || "ar";
  var data = null;
  var page = document.body.getAttribute("data-page") || "home";
  var NAV = ["home", "offers", "delivery", "about", "contact"];

  var ART = {
    bag: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 36h44l-4 44H32z"/><path d="M40 36v-8a10 10 0 0 1 20 0v8"/><path d="M36 50h28"/></svg>',
    bottle: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M43 22h14v10l6 10v38a6 6 0 0 1-6 6H43a6 6 0 0 1-6-6V42l6-10z"/><path d="M40 52h20M40 64h14"/></svg>',
    box: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="26" y="30" width="48" height="44" rx="4"/><path d="M26 44h48M50 30v14M38 58h24"/></svg>',
    can: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="34" y="26" width="32" height="50" rx="8"/><path d="M34 40h32M34 60h32"/></svg>',
    pen: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M34 66l6-16 28-28 10 10-28 28z"/><path d="M40 50l10 10M68 22l10 10"/></svg>',
    book: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="28" y="24" width="44" height="52" rx="4"/><path d="M36 24v52M44 40h20M44 52h14"/></svg>'
  };
  function ic(a) { return ART[a] || ART.box; }
  function t(p) { var a = p.split("."), v = data; for (var i = 0; i < a.length; i++) { if (v == null) return ""; v = v[a[i]]; } return v == null ? "" : v; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function waLink(x) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(x); }
  function href(k) { return k === "home" ? "index.html" : k + ".html"; }
  function tel() { return "tel:" + (C.phone || "").replace(/\s/g, ""); }
  function orderMsg(p) { return t("js.orderTpl").replace("{name}", p.name).replace("{price}", p.price).replace("{unit}", p.unit); }

  function card(p) {
    return '<article class="p" data-cat="' + esc(p.cat) + '" data-name="' + esc((p.name || "").toLowerCase()) + '">' +
      '<div class="img">' + (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "") + ic(p.art) + "</div>" +
      '<div class="body"><span class="cat">' + esc(p.catL) + "</span><h3>" + esc(p.name) + "</h3>" +
      '<span class="unit">' + esc(p.unit) + "</span>" +
      '<div class="foot"><span class="price num">' + esc(p.price) + " <small>" + esc(t("js.egp")) + "</small>" +
      (p.old ? ' <small style="text-decoration:line-through">' + esc(p.old) + "</small>" : "") + "</span>" +
      '<a class="ord" href="' + waLink(orderMsg(p)) + '" target="_blank" rel="noopener">' + esc(t("cta.order")) + "</a></div></div></article>";
  }

  function chrome() {
    var top = document.getElementById("site-top");
    if (top) {
      top.innerHTML = '<div class="wrap">' +
        '<a class="brand" href="index.html"><span class="dot">د</span>' + esc(t("brand.nameAr")) + "</a>" +
        '<nav class="nav" aria-label="Main">' + NAV.map(function (k) {
          return '<a href="' + href(k) + '"' + (page === k ? ' aria-current="page"' : "") + ">" + esc(t("nav." + k)) + "</a>";
        }).join("") + "</nav>" +
        '<div class="top-end"><a class="tel num" dir="ltr" href="' + tel() + '">' + esc(C.phone || "") + "</a>" +
        '<button class="lang" type="button" id="langBtn">' + (lang === "ar" ? "EN" : "ع") + "</button></div></div>";
      var lb = document.getElementById("langBtn");
      if (lb) lb.addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem(LK, lang); load(); });
    }
    var foot = document.getElementById("site-foot");
    if (foot) {
      foot.innerHTML = '<div class="wrap"><div class="cols">' +
        '<div><b style="font-family:var(--h);font-size:20px">' + esc(t("brand.nameAr")) + " · " + esc(t("brand.name")) + "</b>" +
        '<p style="margin-top:10px;font-size:14px;color:#CFD8F7">' + esc(t("foot.about")) + "</p>" +
        '<span class="demo-tag">' + esc(t("foot.demo")) + "</span></div>" +
        '<div><h4>' + esc(t("foot.linksH")) + "</h4>" + NAV.map(function (k) { return '<a href="' + href(k) + '">' + esc(t("nav." + k)) + "</a>"; }).join("") + "</div>" +
        '<div><h4>' + esc(t("foot.contactH")) + "</h4>" +
        '<a class="num" dir="ltr" href="' + tel() + '">' + esc(C.phone || "") + "</a>" +
        '<a href="' + waLink(t("js.waIntro")) + '" target="_blank" rel="noopener">WhatsApp</a>' +
        "<span>" + esc(t("contact.addr")) + "</span>" +
        "<span>" + esc(t("delivery.hours.0.d")) + " · " + esc(t("delivery.hours.0.t")) + "</span></div>" +
        "</div><div class=\"base\"><span>© " + new Date().getFullYear() + " " + esc(t("brand.nameAr")) + " — " + esc(t("foot.rights")) + "</span><span>" + esc(t("foot.demo")) + "</span></div></div>";
    }
    var m = document.getElementById("mcta");
    if (m) m.innerHTML = '<a class="wa" href="' + waLink(t("js.waIntro")) + '" target="_blank" rel="noopener">' + esc(t("cta.wa")) + "</a>" +
      '<a class="cl" href="' + tel() + '">' + esc(t("cta.call")) + "</a>";
  }

  function pageHead(k) {
    return '<section class="phead"><div class="wrap"><div class="crumbs">' + esc(t("nav." + k)) + " · " + esc(t("brand.name")) + "</div><h1>" + esc(t(k + ".h")) + "</h1><p>" + esc(t(k + ".p")) + "</p></div></section>";
  }

  var R = {};
  R.home = function () {
    var cats = t("cats") || [], prods = t("products") || [];
    return '<section class="band"><div class="wrap"><h1>' + esc(t("home.h1")) + "</h1><p>" + esc(t("home.p")) + "</p>" +
      '<div class="searchbox"><input id="q" type="search" placeholder="' + esc(t("home.searchPh")) + '" aria-label="' + esc(t("home.searchPh")) + '"><button type="button" id="qBtn">' + esc(t("home.searchBtn")) + "</button></div>" +
      "</div></section>" +
      '<div class="wrap"><div class="chips" id="chips">' + cats.map(function (c, i) {
        return '<button class="chip' + (i === 0 ? " on" : "") + '" type="button" data-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="sect"><div class="sect-head"><h2>' + esc(t("home.popTitle")) + "</h2><span id=\"count\">" + prods.length + " " + esc(t("home.results")) + "</span></div>" +
      '<div class="grid" id="popGrid">' + prods.filter(function (p) { return p.pop; }).map(card).join("") + "</div></div>" +
      '<div class="sect"><div class="sect-head"><h2>' + esc(t("home.allCats")) + '</h2><span></span></div>' +
      '<div class="grid" id="allGrid">' + prods.map(card).join("") + '</div><p class="empty" id="empty">' + esc(t("home.noResults")) + "</p></div></div>" +
      '<div class="info"><div class="wrap"><span>✓ ' + esc(t("delivery.p")) + "</span></div></div>";
  };

  R.offers = function () {
    return pageHead("offers") + '<section class="sect"><div class="wrap"><div class="grid">' +
      (t("offers.items") || []).map(function (o, i) {
        var art = ["book", "bag", "box"][i] || "box";
        return '<article class="p"><div class="img"><span class="badge">' + esc(t("offers.h")) + "</span>" + ic(art) + "</div>" +
          '<div class="body"><h3>' + esc(o.name) + "</h3><p style=\"font-size:13.5px;color:var(--muted)\">" + esc(o.desc) + "</p>" +
          '<div class="foot"><span class="price num">' + esc(o.price) + " <small>" + esc(t("js.egp")) + "</small> <small style=\"text-decoration:line-through\">" + esc(o.old) + "</small></span>" +
          '<a class="ord" href="' + waLink(t("js.orderTpl").replace("{name}", o.name).replace("{price}", o.price).replace("{unit}", "")) + '" target="_blank" rel="noopener">' + esc(t("cta.order")) + "</a></div></div></article>";
      }).join("") + '</div><p style="margin-top:20px;font-size:13.5px;color:var(--muted)">' + esc(t("offers.note")) + "</p></div></section>";
  };

  R.delivery = function () {
    return pageHead("delivery") + '<section class="sect"><div class="wrap">' +
      '<div style="border:1px solid var(--line);border-radius:14px;overflow:hidden">' +
      (t("delivery.rows") || []).map(function (r) {
        return '<div style="display:grid;grid-template-columns:1.4fr 1fr auto;gap:14px;padding:14px 16px;border-bottom:1px solid var(--line);align-items:center">' +
          "<b>" + esc(r.z) + '</b><span style="color:var(--muted);font-size:14px">' + esc(r.t) + '</span><b class="num">' + esc(r.f) + "</b></div>";
      }).join("") + "</div>" +
      '<p style="margin-top:18px;font-size:14px;color:var(--muted)">' + esc(t("delivery.note")) + "</p>" +
      '<div style="margin-top:26px"><h2 style="font-size:20px;margin-bottom:10px">' + esc(t("delivery.hoursH")) + "</h2>" +
      (t("delivery.hours") || []).map(function (h) {
        return '<div style="display:flex;justify-content:space-between;max-width:380px;font-size:14.5px;padding:6px 0;border-bottom:1px dotted var(--line)"><span>' + esc(h.d) + "</span><b>" + esc(h.t) + "</b></div>";
      }).join("") + "</div></div></section>";
  };

  R.about = function () {
    return pageHead("about") + '<section class="sect"><div class="wrap" style="max-width:760px">' +
      '<p style="font-size:16.5px">' + esc(t("about.storyP")) + "</p>" +
      '<p style="margin-top:12px;color:var(--muted)">' + esc(t("about.storyP2")) + "</p>" +
      '<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:26px">' + (t("about.vals") || []).map(function (v, i) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:16px"><b style="font-family:var(--h);font-size:17px">' + esc(v.t) + "</b><p style=\"font-size:14px;color:var(--muted);margin-top:6px\">" + esc(v.d) + "</p></div>";
      }).join("") + "</div></div></section>";
  };

  R.contact = function () {
    return pageHead("contact") + '<section class="sect"><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:36px">' +
      "<div>" +
      '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><small style="font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">' + esc(t("contact.addrH")) + "</small><b style=\"display:block;margin-top:5px;font-size:16.5px\">" + esc(t("contact.addr")) + '</b><p style="font-size:13.5px;color:var(--muted);margin-top:4px">' + esc(t("contact.addrNote")) + "</p></div>" +
      '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><small style="font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">' + esc(t("contact.phoneH")) + '</small><b style="display:block;margin-top:5px;font-size:16.5px"><a class="num" href="' + tel() + '">' + esc(C.phone || "") + "</a></b>" +
      '<p style="font-size:13.5px;color:var(--muted);margin-top:4px">' + esc(t("contact.phoneNote")) + "</p></div>" +
      '<div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><a class="ord" style="padding:13px 18px" href="' + waLink(t("js.waIntro")) + '" target="_blank" rel="noopener">' + esc(t("cta.wa")) + "</a>" +
      '<a class="ord" style="padding:13px 18px;background:var(--yellow);color:var(--blue-d)" href="' + tel() + '">' + esc(t("cta.call")) + "</a></div></div>" +
      "<div><h2 style=\"font-size:20px;margin-bottom:10px\">" + esc(t("contact.faqH")) + "</h2>" +
      (t("contact.faq") || []).map(function (f) {
        return '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><b style="font-family:var(--h);font-size:16px">' + esc(f.q) + '</b><p style="font-size:14px;color:var(--muted);margin-top:5px">' + esc(f.a) + "</p></div>";
      }).join("") + "</div></div></section>";
  };

  function wireCatalog() {
    var chips = document.getElementById("chips"), all = document.getElementById("allGrid");
    var pop = document.getElementById("popGrid"), empty = document.getElementById("empty"), cnt = document.getElementById("count");
    var q = document.getElementById("q"), qb = document.getElementById("qBtn");
    if (!all) return;
    var cur = "all";
    function apply() {
      var term = (q && q.value || "").trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(all.querySelectorAll(".p"), function (el) {
        var okCat = cur === "all" || el.getAttribute("data-cat") === cur;
        var okTxt = !term || (el.getAttribute("data-name") || "").indexOf(term) > -1;
        var show = okCat && okTxt;
        el.style.display = show ? "" : "none";
        if (show) shown++;
      });
      if (pop) pop.style.display = (term || cur !== "all") ? "none" : "";
      if (empty) empty.style.display = shown ? "none" : "block";
      if (cnt) cnt.textContent = shown + " " + t("home.results");
    }
    if (chips) chips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return;
      cur = b.getAttribute("data-cat");
      Array.prototype.forEach.call(chips.querySelectorAll(".chip"), function (x) { x.classList.toggle("on", x === b); });
      apply();
    });
    if (q) q.addEventListener("input", apply);
    if (qb) qb.addEventListener("click", apply);
    apply();
  }

  function load() {
    fetch("content/" + lang + ".json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      data = d;
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      document.title = t("meta.title");
      var m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute("content", t("meta.desc"));
      chrome();
      var host = document.querySelector("[data-render]");
      var key = host ? host.getAttribute("data-render") : page;
      if (R[key]) host.innerHTML = R[key]();
      if (key === "home") wireCatalog();
    }).catch(function (e) { console.error(e); });
  }
  load();
})();
