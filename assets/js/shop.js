(function () {
  'use strict';
  var KEY = 'figurer.cart.v2';
  var ORD = 'figurer.orders.v1';
  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(a)) return [];
      var out = [], seen = {};
      a.forEach(function (x) { if (x && x.slug && !seen[x.slug]) { seen[x.slug] = 1; out.push({ slug: String(x.slug), qty: 1 }); } });
      return out;
    } catch (e) { return []; }
  }
  function write(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} updateBadges(true); try { document.dispatchEvent(new CustomEvent('fig:cart')); } catch (e) {} }
  function product(slug) { var P = (window.FIG && window.FIG.products) || []; for (var i = 0; i < P.length; i++) { if (P[i].slug === slug) return P[i]; } return null; }
  function items() { return read().map(function (x) { return { slug: x.slug, qty: x.qty, p: product(x.slug) }; }).filter(function (x) { return x.p; }); }
  function count() { return items().length; }
  function has(slug) { return read().some(function (x) { return x.slug === slug; }); }
  function add(slug) { var it = read(); if (has(slug)) { return false; } it.push({ slug: slug, qty: 1 }); write(it); return true; }
  function remove(slug) { write(read().filter(function (x) { return x.slug !== slug; })); }
  function clear() { write([]); }
  function base() {
    var b = document.documentElement.getAttribute('data-base');
    if (b) return b;
    var p = location.pathname;
    if (/\/products\/[^\/]+\/(index\.html)?$/.test(p)) return '../../';
    if (/\/products\/(index\.html)?$/.test(p)) return '../';
    return '';
  }
  function yen(n) { return '¥' + Number(n).toLocaleString('ja-JP'); }
  function updateBadges(pop) {
    var n = count();
    Array.prototype.forEach.call(document.querySelectorAll('.cart-badge, #cartBadge'), function (b) {
      b.hidden = n === 0; b.textContent = n > 99 ? '99+' : String(n);
      if (pop) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
    });
  }
  var toastTimer = 0;
  function toast(msg, linkHref, linkLabel) {
    var t = document.getElementById('figToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'figToast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'assertive'); document.body.appendChild(t);
    }
    t.innerHTML = '';
    var ic = document.createElement('span'); ic.className = 'toast-icon'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '✓'; t.appendChild(ic);
    var s = document.createElement('span'); s.className = 'toast-msg'; s.textContent = msg; t.appendChild(s);
    if (linkHref) {
      var a = document.createElement('a'); a.className = 'toast-link'; a.href = linkHref; a.textContent = linkLabel || ('カートを見る' + (count() ? '（' + count() + '点）' : '')); t.appendChild(a);
      a.addEventListener('click', function () { t.classList.remove('is-show'); });
    }
    var c = document.createElement('button'); c.type = 'button'; c.className = 'toast-close'; c.setAttribute('aria-label', '閉じる'); c.textContent = '×';
    c.addEventListener('click', function () { t.classList.remove('is-show'); }); t.appendChild(c);
    t.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('is-show'); }, 7000);
  }
  function wire() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-add-to-cart]') : null;
      if (!a) return;
      e.preventDefault();
      var slug = a.getAttribute('data-add-to-cart');
      var p = product(slug);
      if (!p || p.stock_status !== 'preorder') { toast('ただいまお取り扱いできません'); return; }
      var isNew = add(slug);
      var go = a.getAttribute('data-go');
      if (go) { location.href = go; return; }
      toast(isNew ? 'カートに追加しました（お一人様1個まで）' : 'すでにカートに入っています', base() + 'cart.html', 'カートを見る（' + count() + '点）');
    });
  }
  function saveOrder(o) { try { var a = JSON.parse(localStorage.getItem(ORD) || '[]'); a.unshift(o); localStorage.setItem(ORD, JSON.stringify(a.slice(0, 20))); } catch (e) {} }
  function orders() { try { var a = JSON.parse(localStorage.getItem(ORD) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  window.FIGSHOP = { read: read, items: items, product: product, count: count, has: has, add: add, remove: remove, clear: clear, yen: yen, toast: toast, updateBadges: updateBadges, saveOrder: saveOrder, orders: orders, base: base };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { updateBadges(); wire(); });
  else { updateBadges(); wire(); }
})();
