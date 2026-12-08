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
    bag: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 34h48l-4 46a4 4 0 0 1-4 3.6H34a4 4 0 0 1-4-3.6z" fill="#1D3FB5"/><path d="M26 34h48l-1 11H27z" fill="#152E86"/><path d="M38 34v-7a12 12 0 0 1 24 0v7" fill="none" stroke="#FFC531" stroke-width="5" stroke-linecap="round"/><rect x="36" y="56" width="28" height="4" rx="2" fill="#E8ECFB"/></svg>',
    bottle: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M43 20h14v9l7 11v40a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6V40l7-11z" fill="#1D3FB5"/><rect x="43" y="20" width="14" height="8" rx="3" fill="#FFC531"/><rect x="42" y="52" width="22" height="16" rx="2" fill="#E8ECFB"/><rect x="46" y="58" width="14" height="2.6" rx="1.3" fill="#1D3FB5"/><rect x="46" y="63" width="9" height="2.6" rx="1.3" fill="#152E86"/></svg>',
    box: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="24" y="30" width="52" height="46" rx="5" fill="#1D3FB5"/><rect x="24" y="30" width="52" height="13" rx="5" fill="#152E86"/><rect x="44" y="30" width="12" height="46" fill="#FFC531"/><rect x="32" y="56" width="14" height="3" rx="1.5" fill="#E8ECFB"/></svg>',
    can: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="33" y="24" width="34" height="54" rx="9" fill="#1D3FB5"/><rect x="33" y="36" width="34" height="10" fill="#FFC531"/><rect x="33" y="58" width="34" height="4" fill="#152E86"/><ellipse cx="50" cy="24" rx="17" ry="5" fill="#E8ECFB"/></svg>',
    pen: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M32 68l7-17 29-29 12 12-29 29z" fill="#FFC531"/><path d="M32 68l7-17 12 12z" fill="#1D3FB5"/><path d="M68 22l12 12-5 5-12-12z" fill="#152E86"/><rect x="46" y="42" width="9" height="3" rx="1.5" fill="#fff" transform="rotate(-45 50 43)"/></svg>',
    book: '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="26" y="22" width="48" height="56" rx="5" fill="#1D3FB5"/><rect x="26" y="22" width="10" height="56" fill="#152E86"/><rect x="42" y="34" width="24" height="4" rx="2" fill="#FFC531"/><rect x="42" y="44" width="18" height="4" rx="2" fill="#E8ECFB"/><rect x="42" y="54" width="21" height="4" rx="2" fill="#E8ECFB"/></svg>'
  };
  function ic(a) { return ART[a] || ART.box; }
  function t(p) { var a = p.split("."), v = data; for (var i = 0; i < a.length; i++) { if (v == null) return ""; v = v[a[i]]; } return v == null ? "" : v; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function waLink(x) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(x); }
  function href(k) { return k === "home" ? "index.html" : k + ".html"; }
  function tel() { return "tel:" + (C.phone || "").replace(/\s/g, ""); }
  function orderMsg(p) { return t("js.orderTpl").replace("{name}", p.name).replace("{price}", p.price).replace("{unit}", p.unit); }

  /* ---- cart ---- */
  var CK = C.cartKey || "dokkan-cart";
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function num(v) {
    return parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return ARD.indexOf(d); }).replace(/[^0-9.]/g, "")) || 0;
  }
  function fmt(n) { return String(Math.round(n * 100) / 100); }
  function cartGet() { try { return JSON.parse(localStorage.getItem(CK) || "[]"); } catch (e) { return []; } }
  function cartSet(v) { try { localStorage.setItem(CK, JSON.stringify(v)); } catch (e) {} }
  function cartBadge() {
    var b = document.getElementById("cartCount");
    if (!b) return;
    var n = cartGet().reduce(function (a, i) { return a + i.q; }, 0);
    b.textContent = fmt(n);
    b.className = "badge num" + (n ? "" : " hide");
  }
  function cartTotal() { return cartGet().reduce(function (a, i) { return a + i.p * i.q; }, 0); }
  function cartAdd(id, kind, name, price, unit) {
    var c = cartGet(), f = null;
    for (var i = 0; i < c.length; i++) { if (c[i].id === id) f = c[i]; }
    if (f) { f.q += 1; } else { c.push({ id: id, k: kind, n: name, p: num(price), u: unit, q: 1 }); }
    cartSet(c); cartRender(); toast(t("cart.added"));
  }
  function cartQty(id, d) {
    var c = cartGet();
    for (var i = 0; i < c.length; i++) {
      if (c[i].id === id) { c[i].q += d; if (c[i].q < 1) { c.splice(i, 1); } break; }
    }
    cartSet(c); cartRender();
  }
  function cartRemove(id) { cartSet(cartGet().filter(function (x) { return x.id !== id; })); cartRender(); }
  function cartMsg() {
    var c = cartGet();
    var lines = c.map(function (i) { return "• " + i.n + " × " + fmt(i.q) + " — " + fmt(i.p * i.q) + " " + t("js.egp"); });
    return t("cart.msgHdr") + "\n" + lines.join("\n") + "\n" + t("cart.msgTotal") + ": " + fmt(cartTotal()) + " " + t("js.egp");
  }
  function cartRender() {
    var box = document.getElementById("cartItems");
    if (!box) return;
    var c = cartGet();
    box.innerHTML = c.length ? c.map(function (i) {
      return '<div class="ci"><div class="ci-t"><b>' + esc(i.n) + '</b><span>' + esc(i.u) + "</span></div>" +
        '<div class="ci-q"><button type="button" data-q="-1" data-id="' + esc(i.id) + '" aria-label="-">−</button><b class="num">' + fmt(i.q) + "</b>" +
        '<button type="button" data-q="1" data-id="' + esc(i.id) + '" aria-label="+">+</button></div>' +
        '<b class="ci-p num">' + fmt(i.p * i.q) + "</b>" +
        '<button type="button" class="ci-x" data-rm="' + esc(i.id) + '" aria-label="' + esc(t("cart.remove")) + '">×</button></div>';
    }).join("") : '<p class="ci-empty">' + esc(t("cart.empty")) + "</p>";
    var tot = document.getElementById("cartTotal");
    if (tot) tot.textContent = fmt(cartTotal()) + " " + t("js.egp");
    var snd = document.getElementById("cartSend");
    if (snd) { snd.href = waLink(cartMsg()); snd.className = "btn send" + (c.length ? "" : " off"); }
    cartBadge();
  }
  function toast(m) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = m; el.className = "toast on";
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.className = "toast"; }, 1800);
  }
  function cartOpen(open) {
    var d = document.getElementById("cartDrawer");
    if (!d) return;
    var on = open === undefined ? !d.classList.contains("open") : !!open;
    d.classList.toggle("open", on);
    var ov = document.getElementById("cartOv");
    if (ov) ov.classList.toggle("open", on);
    document.documentElement.classList.toggle("lock", on);
  }
  function cartShell() {
    if (document.getElementById("cartShell")) return;
    var el = document.createElement("div");
    el.id = "cartShell"; el.className = "cartshell";
    el.innerHTML = '<div class="cartov" id="cartOv"></div>' +
      '<aside class="cartdrw" id="cartDrawer" aria-label="' + esc(t("cart.h")) + '">' +
      '<div class="cart-hd"><b>' + esc(t("cart.h")) + '</b><button type="button" id="cartClose" aria-label="' + esc(t("cart.close")) + '">×</button></div>' +
      '<div class="cart-bd" id="cartItems"></div>' +
      '<div class="cart-ft"><div class="cart-tot"><span>' + esc(t("cart.total")) + '</span><b id="cartTotal" class="num"></b></div>' +
      '<a class="btn send off" id="cartSend" href="#" target="_blank" rel="noopener">' + esc(t("cart.send")) + '</a>' +
      '<p class="cart-note">' + esc(t("cart.note")) + '</p></div></aside>' +
      '<div class="toast" id="toast"></div>';
    document.body.appendChild(el);
    cartRender();
  }

  function card(p, i) {
    return '<article class="p" data-cat="' + esc(p.cat) + '" data-name="' + esc((p.name || "").toLowerCase()) + '">' +
      '<div class="img">' + (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "") + ic(p.art) + "</div>" +
      '<div class="body"><span class="cat">' + esc(p.catL) + "</span><h3>" + esc(p.name) + "</h3>" +
      '<span class="unit">' + esc(p.unit) + "</span>" +
      '<div class="foot"><span class="price num">' + esc(p.price) + " <small>" + esc(t("js.egp")) + "</small>" +
      (p.old ? ' <small style="text-decoration:line-through">' + esc(p.old) + "</small>" : "") + "</span>" +
      '<div class="foot-b"><button class="add" type="button" data-add="p' + i + '" data-k="p" data-n="' + esc(p.name) + '" data-p="' + esc(p.price) + '" data-u="' + esc(p.unit) + '">' + esc(t("cart.add")) + "</button>" +
      '<a class="ord" href="' + waLink(orderMsg(p)) + '" target="_blank" rel="noopener">' + esc(t("cta.order")) + "</a></div></div></div></article>";
  }

  function chrome() {
    var top = document.getElementById("site-top");
    if (top) {
      top.innerHTML = '<div class="wrap">' +
        '<a class="brand" href="index.html"><span class="dot">د</span>' + esc(t("brand.nameAr")) + "</a>" +
        '<nav class="nav" aria-label="Main">' + NAV.map(function (k) {
          return '<a href="' + href(k) + '"' + (page === k ? ' aria-current="page"' : "") + ">" + esc(t("nav." + k)) + "</a>";
        }).join("") + "</nav>" +
        '<div class="top-end"><a class="tel num phn" dir="ltr" href="' + tel() + '">' + esc(C.phone || "") + "</a>" +
        '<button class="cartbtn" type="button" id="cartBtn" aria-label="' + esc(t("cart.h")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1.2 10.5a2 2 0 0 1-2 1.5H9.2a2 2 0 0 1-2-1.5z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/></svg><span class="badge num hide" id="cartCount">0</span></button>' +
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
        '<div><h4>' + esc(t("home.allCats")) + "</h4>" + (t("cats") || []).slice(0, 4).map(function (c) { return '<a href="index.html">' + esc(c.label) + "</a>"; }).join("") + "</div>" +
        '<div><h4>' + esc(t("foot.contactH")) + "</h4>" +
        '<a class="num phn" dir="ltr" href="' + tel() + '">' + esc(C.phone || "") + "</a>" +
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
  var VIS2 = '<svg class="vis2" viewBox="0 0 460 300" role="img" aria-label="دكان">' +
    '<rect width="460" height="300" rx="16" fill="#E8ECFB"/>' +
    '<circle cx="360" cy="70" r="72" fill="#FFFDF7" opacity=".75"/>' +
    '<rect x="0" y="232" width="460" height="68" fill="#D7DEF7"/>' +
    '<path d="M120 120h180l-14 110H134z" fill="#1D3FB5"/>' +
    '<path d="M120 120h180l-4 26H124z" fill="#152E86"/>' +
    '<path d="M150 120v-14a60 60 0 0 1 120 0v14" fill="none" stroke="#FFC531" stroke-width="12" stroke-linecap="round"/>' +
    '<rect x="164" y="160" width="60" height="42" rx="6" fill="#FFC531"/>' +
    '<rect x="172" y="170" width="44" height="5" rx="2.5" fill="#152E86"/>' +
    '<rect x="172" y="182" width="30" height="5" rx="2.5" fill="#152E86" opacity=".6"/>' +
    '<rect x="238" y="150" width="42" height="52" rx="8" fill="#FFFDF7"/>' +
    '<rect x="246" y="162" width="26" height="4" rx="2" fill="#1D3FB5"/>' +
    '<rect x="246" y="172" width="18" height="4" rx="2" fill="#1D3FB5" opacity=".5"/>' +
    '<g transform="translate(300 26) rotate(9)"><rect width="126" height="46" rx="12" fill="#FFC531"/><text x="63" y="29" text-anchor="middle" font-family="Rubik,sans-serif" font-size="16" font-weight="700" fill="#152E86">توصيل سريع</text></g>' +
    "</svg>";

  R.home = function () {
    var cats = t("cats") || [], prods = t("products") || [];
    return '<section class="band"><div class="wrap"><div class="hero2">' +
      '<div class="hero2-t"><span class="eyebrow">' + esc(t("home.eyebrow")) + "</span><h1>" + esc(t("home.h1")) + "</h1><p>" + esc(t("home.p")) + "</p>" +
      '<div class="searchbox"><input id="q" type="search" placeholder="' + esc(t("home.searchPh")) + '" aria-label="' + esc(t("home.searchPh")) + '"><button type="button" id="qBtn">' + esc(t("home.searchBtn")) + "</button></div>" +
      '<div class="hero-pts">' + (t("trust") || []).slice(0, 2).map(function (x) { return "<span><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20 6L9 17l-5-5\"/></svg>" + esc(x.a) + "</span>"; }).join("") + "</div></div>" +
      '<div class="hero2-v">' + VIS2 + "</div>" +
      "</div></div></section>" +
      '<section class="trustbar"><div class="wrap">' + (t("trust") || []).map(function (x, i) {
        var ics = ['<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>', '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/></svg>', '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/></svg>'];
        return '<div><span class="ic">' + ics[i % 3] + "</span><span><b>" + esc(x.a) + "</b><small>" + esc(x.b) + "</small></span></div>";
      }).join("") + "</div></section>" +
      '<div class="wrap"><div class="chips" id="chips">' + cats.map(function (c, i) {
        return '<button class="chip' + (i === 0 ? " on" : "") + '" type="button" data-cat="' + esc(c.id) + '">' + esc(c.label) + "</button>";
      }).join("") + "</div>" +
      '<div class="sect"><div class="sect-head"><h2>' + esc(t("home.popTitle")) + "</h2><span id=\"count\">" + prods.length + " " + esc(t("home.results")) + "</span></div>" +
      '<div class="grid" id="popGrid">' + prods.map(function (p, i) { return p.pop ? card(p, i) : ""; }).join("") + "</div></div>" +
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
      '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><small style="font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">' + esc(t("contact.phoneH")) + '</small><b style="display:block;margin-top:5px;font-size:16.5px"><a class="num phn" href="' + tel() + '">' + esc(C.phone || "") + "</a></b>" +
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
      cartShell();
      var host = document.querySelector("[data-render]");
      var key = host ? host.getAttribute("data-render") : page;
      if (R[key]) host.innerHTML = R[key]();
      if (key === "home") wireCatalog();
    }).catch(function (e) { console.error(e); });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-add]");
    if (a) { e.preventDefault(); cartAdd(a.getAttribute("data-add"), a.getAttribute("data-k") || "p", a.getAttribute("data-n"), a.getAttribute("data-p"), a.getAttribute("data-u")); return; }
    var q = e.target.closest("[data-q]");
    if (q) { e.preventDefault(); cartQty(q.getAttribute("data-id"), parseInt(q.getAttribute("data-q"), 10)); return; }
    var r = e.target.closest("[data-rm]");
    if (r) { e.preventDefault(); cartRemove(r.getAttribute("data-rm")); return; }
    if (e.target.closest("#cartBtn")) { e.preventDefault(); cartOpen(); return; }
    if (e.target.closest("#cartClose") || e.target.closest("#cartOv")) { e.preventDefault(); cartOpen(false); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cartOpen(false); });

  load();
})();
