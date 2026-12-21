/* figurer.jp — レンダラ（4 SKU・ダークテーマ） */
(function () {
  'use strict';
  document.documentElement.classList.add('has-js');
  var FIG = window.FIG || {};
  var P = FIG.products || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var TODAY = FIG.TODAY || new Date().toISOString().slice(0, 10);
  var yen = function (n) { return '¥' + Number(n).toLocaleString('ja-JP'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var fmtDate = function (d) { var a = d.split('-'); return a[0] + '.' + Number(a[1]) + '.' + Number(a[2]); };
  var daysBetween = function (a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); };

  var STATUS = {
    preorder: { label: '予約受付中', cls: 'badge--preorder', pill: 'pill--preorder' },
    in_stock: { label: '頒布中', cls: 'badge--instock', pill: 'pill--instock' },
    coming_soon: { label: '発売予定', cls: 'badge--soon', pill: 'pill--restock' },
    sold_out: { label: '販売終了・完売御礼', cls: 'badge--soldout', pill: 'pill--soldout' },
    order_closed: { label: '予約終了', cls: 'badge--closed', pill: 'pill--soldout' },
    restock_pending: { label: '再販準備（調整中）', cls: 'badge--restock', pill: 'pill--maintenance' },
    discontinued: { label: '終売', cls: 'badge--closed', pill: 'pill--soldout' }
  };

  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    window.__figEvents = window.__figEvents || [];
    window.__figEvents.push([name, params || {}]);
  }
  function productUrl(p) { return 'products/' + p.slug + '/'; }
  function priceHtml(p, cls) { return p.price_tax ? '<span class="'+cls+'">' + yen(p.price_tax) + (cls==='bigcard-price' ? '<small>税込</small>' : '') + '</span>' : '<span class="'+cls+'">販売終了</span>'; }

  /* ---------- 4 体ショーケース ---------- */
  var sc = document.getElementById('showcase');
  if (sc) {
    sc.innerHTML = P.map(function (p, i) {
      var st = STATUS[p.stock_status] || { label: '', pill: 'pill--soldout' };
      var no = ('0' + (i + 1)).slice(-2);
      var bonus = (p.bonus && p.bonus.length) ? '<p class="bigcard-bonus">✦ ' + esc(p.bonus[0].label) + '（' + esc(p.bonus[0].type) + '）</p>' : '';
      var dateTxt = p.stock_status === 'preorder' && p.preorder_deadline ? '予約締切 ' + fmtDate(p.preorder_deadline) + '（予定）' : (p.release_date ? ((p.stock_status === 'restock_pending' ? '再販予定 ' : (p.stock_status === 'preorder' ? '納品予定 ' : '発売日 ')) + fmtDate(p.release_date) + (p.stock_status === 'sold_out' ? '' : '（予定）')) : '');
      return '<article class="bigcard' + (p.stock_status === 'sold_out' ? ' bigcard--sold' : '') + (p.aspect === 'wide' ? ' bigcard--wide' : '') + '">' +
        '<a class="bigcard-media" href="' + productUrl(p) + '" data-track="card_click" data-slug="' + esc(p.slug) + '" aria-label="' + esc(p.title) + ' の詳細">' +
          '<span class="bigcard-no">No.' + no + '</span>' +
          '<span class="bigcard-status"><span class="pill ' + st.pill + '"><span class="pill-dot"></span>' + st.label + '</span></span>' +
          ((p.card_video && p.video) ? '<video class="card-video" muted loop playsinline preload="metadata" poster="' + esc(p.video.poster) + '" width="900" height="1200" aria-label="' + esc(p.title) + ' の販促映像"><source src="' + esc(p.video.src) + '" type="video/mp4"></video>' : '<img src="' + esc(p.images[0].url) + '" alt="' + esc(p.images[0].alt) + '" width="900" height="1200" loading="lazy" decoding="async">') +
          (p.sample_overlay ? '<span class="sample-mark" aria-hidden="true">SAMPLE</span><span class="sample-cr" aria-hidden="true">' + esc(p.copyright) + '</span>' : '') +
        '</a>' +
        '<div class="bigcard-body">' +
          '<span class="bigcard-series">' + esc([p.series, p.manufacturer, p.scale].filter(Boolean).join(' ／ ')) + '</span>' +
          '<a class="bigcard-title" href="' + productUrl(p) + '" data-track="card_click" data-slug="' + esc(p.slug) + '">' + esc(p.title) + '</a>' +
          '<div class="bigcard-meta">' + (p.price_tax ? '<span class="bigcard-price">' + yen(p.price_tax) + '<small>税込</small></span>' : '<span class="bigcard-price bigcard-price--end">販売終了・完売御礼</span>') + '<span class="bigcard-date">' + dateTxt + '</span></div>' +
          bonus +
          (p.stock_status === 'preorder' ? '<button type="button" class="btn btn--primary btn--sm card-add" data-add-to-cart="' + esc(p.slug) + '">カートに入れる</button>' : '') +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- BOARD：いまの状態 ---------- */
  function boardCol(el, items, emptyText) {
    if (!el) return;
    if (!items.length) { el.innerHTML = '<li class="board-empty">' + emptyText + '</li>'; return; }
    el.innerHTML = items.map(function (p) {
      return '<li><a class="board-item" href="' + productUrl(p) + '" data-track="card_click" data-slug="' + esc(p.slug) + '">' +
        '<img src="' + esc(p.images[0].url) + '" alt="" width="64" height="80" loading="lazy">' +
        '<span><b>' + esc(p.title) + '</b><span>' + esc(p.series) + ' ／ ' + (p.price_tax ? yen(p.price_tax) : '販売終了') + '</span></span></a></li>';
    }).join('');
  }
  boardCol(document.getElementById('boardLive'), P.filter(function (p) { return p.stock_status === 'in_stock' || p.stock_status === 'sold_out'; }), 'ただいま準備中です。');
  boardCol(document.getElementById('boardFix'), P.filter(function (p) { return p.stock_status === 'restock_pending' || p.stock_status === 'coming_soon' || p.stock_status === 'preorder'; }), 'ただいま準備中です。');

  /* ---------- ランキング（4 体・Tabs） ---------- */
  var rankList = document.getElementById('rankList');
  function renderRank(key, tabEl) {
    var items = P.filter(function (p) { return p.ranking && p.ranking[key]; })
      .sort(function (a, b) { return a.ranking[key] - b.ranking[key]; });
    if (!items.length) { rankList.innerHTML = '<li class="rail-empty">ただいま準備中です。</li>'; return; }
    rankList.innerHTML = items.map(function (p, i) {
      return '<li><a class="rank-item" href="' + productUrl(p) + '" data-track="ranking_click" data-rank="' + key + '" data-pos="' + (i + 1) + '">' +
        '<span class="rank-no">' + (i + 1) + '</span>' +
        '<img class="rank-thumb" src="' + esc(p.images[0].url) + '" alt="" width="52" height="64" loading="lazy">' +
        '<span class="rank-info"><span class="rank-title">' + esc(p.title) + '</span>' +
        '<span class="rank-meta"><span>' + esc(p.series) + '</span>' + (p.price_tax ? '<span class="price">' + yen(p.price_tax) + '</span>' : '') + '<span>' + (STATUS[p.stock_status] || {}).label + '</span></span></span>' +
      '</a></li>';
    }).join('');
    if (tabEl) rankList.setAttribute('aria-labelledby', tabEl.id);
  }
  var tabs = $$('.tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', 'false'); x.setAttribute('tabindex', '-1'); });
      t.setAttribute('aria-selected', 'true'); t.removeAttribute('tabindex');
      renderRank(t.getAttribute('data-rank'), t);
      track('tab_change', { tab: t.getAttribute('data-rank') });
    });
    t.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(t), n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); n.focus(); n.click(); }
    });
  });
  if (rankList && tabs.length) renderRank('all', tabs[0]);

  /* ---------- レビュー（過去実績・一騎当千の「表示例」） ---------- */
  var rv = document.getElementById('reviewList');
  if (rv) {
    var rvList = FIG.reviews || [];
    if (!rvList.length) {
      rv.innerHTML = '<div class="review-empty"><p class="review-empty-title">表示例（過去実績）</p></div>';
    } else {
      rv.innerHTML = rvList.map(function (r) {
        var stars = '';
        for (var i = 0; i < 5; i++) stars += (i < r.rating ? '★' : '☆');
        return '<article class="review">' +
          '<div class="review-photo"><img src="' + esc(r.photo) + '" alt="' + esc(r.product) + ' の表示例" width="400" height="400" loading="lazy"></div>' +
          '<div class="review-stars" aria-label="星' + r.rating + 'つ（表示例）">' + stars + '</div>' +
          '<h3 class="review-title">' + esc(r.title) + '</h3>' +
          '<p class="review-body">' + esc(r.body) + '</p>' +
          '<p class="review-product">' + esc(r.product) + '</p>' +
          '<p class="review-user"><span class="review-avatar" aria-hidden="true">' + esc((r.user||'?').slice(0,1)) + '</span><span>' + esc(r.user) + '</span><span class="chip-ex">表示例</span></p>' +
        '</article>';
      }).join('');
    }
  }

  /* ---------- カレンダー（今後の予定：締切・再販／発売） ---------- */
  var calEl = document.getElementById('calList');
  if (calEl) {
    var ups = [];
    P.forEach(function (p) {
      if (p.preorder_deadline && p.preorder_deadline >= TODAY) ups.push({ date: p.preorder_deadline, kind: '予約締切', p: p });
      if (p.release_date && p.release_date >= TODAY) ups.push({ date: p.release_date, kind: (p.stock_status === 'restock_pending' ? '再販予定' : '発売予定'), p: p });
    });
    ups.sort(function (a, b) { return a.date.localeCompare(b.date); });
    calEl.innerHTML = ups.length ? ups.slice(0, 6).map(function (u) {
      var d = u.date.split('-');
      var dd = daysBetween(TODAY, u.date);
      return '<li><span class="cal-day">' + Number(d[1]) + '/' + Number(d[2]) + '<small>' + d[0] + '</small></span>' +
        '<span class="cal-name"><a href="' + productUrl(u.p) + '" data-track="calendar_click">' + esc(u.p.title) + '</a></span>' +
        '<span class="deadline ' + (dd <= 3 ? 'deadline--soon' : '') + '">' + u.kind + (dd >= 0 ? '・あと' + dd + '日' : '') + '</span></li>';
    }).join('') : '<li class="rail-empty">今後の予定はただいま準備中です。</li>';
  }

  /* ---------- ニュース ---------- */
  var newsEl = document.getElementById('newsList');
  if (newsEl) {
    newsEl.innerHTML = (FIG.news || []).map(function (n) {
      return '<li><a href="coming-soon.html?p=/news/' + esc(n.date) + '" data-track="news_click">' +
        '<span class="news-date">' + esc(n.date) + '</span>' +
        '<span class="news-tag">' + esc(n.tag) + '</span>' +
        '<span class="news-title">' + esc(n.title) + '</span></a></li>';
    }).join('');
  }

  /* ---------- お知らせバー ---------- */
  var ann = document.getElementById('announce');
  var annText = document.getElementById('announceText');
  var annList = FIG.announce || [];
  var ai = 0;
  if (annList.length && annText) {
    annText.textContent = annList[0];
    if (annList.length > 1) {
      setInterval(function () {
        annText.classList.add('is-fade');
        setTimeout(function () { ai = (ai + 1) % annList.length; annText.textContent = annList[ai]; annText.classList.remove('is-fade'); }, 320);
      }, 4500);
    }
  }
  var annClose = document.getElementById('announceClose');
  if (annClose && ann) annClose.addEventListener('click', function () { ann.style.display = 'none'; });

  /* ---------- カート badge ---------- */
  try {
    var n = Number(localStorage.getItem('figurer.cart') || 0);
    var cb = document.getElementById('cartBadge');
    if (cb && n > 0) { cb.hidden = false; cb.textContent = n > 99 ? '99+' : String(n); }
  } catch (e) {}

  /* ---------- ドロワー ---------- */
  var drawer = document.getElementById('drawer'), burger = document.getElementById('burger');
  function openDrawer(open) {
    if (!drawer || !burger) return;
    drawer.hidden = !open; drawer.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = drawer.querySelector('a,button,input'); if (f) f.focus(); }
  }
  if (burger) burger.addEventListener('click', function () { openDrawer(drawer.hidden); });
  if (drawer) {
    drawer.addEventListener('click', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-close')) openDrawer(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) openDrawer(false); });
  }

  /* ---------- 検索 ---------- */
  var sf = document.getElementById('searchForm');
  if (sf) sf.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = (document.getElementById('searchInput') || {}).value || '';
    track('search_submit', { q: q });
    location.href = 'coming-soon.html?p=/search&q=' + encodeURIComponent(q);
  });

  /* ---------- クリック計測 ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-track]') : null;
    if (!el) return;
    track(el.getAttribute('data-track'), { slug: el.getAttribute('data-slug') || undefined, label: (el.textContent || '').trim().slice(0, 40) });
  });

  /* ---------- 出現アニメ（.reveal → .is-visible / threshold .12・rootMargin -10% / 降級あり） ---------- */
  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var sel = '.module, .bigcard, .board-col, .rank-item, .review, .nextband, .cal-list li, #calList li, #newsList li, .rel-card';
    var els = $$(sel).filter(function (el) { return !el.classList.contains('reveal'); });
    if (!els.length) return;
    els.forEach(function (el, i) { el.classList.add('reveal'); if (!el.style.getPropertyValue('--delay')) el.style.setProperty('--delay', ((i % 4) * 60) + 'ms'); });
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (el) { io.observe(el); });
    /* フォールバック：IO が発火しない環境でも必ず表示 */
    var pending = els.slice();
    function sweep() {
      var h = window.innerHeight || document.documentElement.clientHeight;
      pending = pending.filter(function (el) {
        if (el.classList.contains('is-visible')) return false;
        var r = el.getBoundingClientRect();
        if (r.top < h * 0.9 && r.bottom > 0) { el.classList.add('is-visible'); try { io.unobserve(el); } catch (e) {} return false; }
        return true;
      });
    }
    var ticking = false;
    function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; sweep(); }); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', sweep);
    sweep(); setTimeout(sweep, 300); setTimeout(sweep, 1200);
  }
  initReveal();

  /* ---------- 背景動画：低モーション設定なら静止画に ---------- */
  (function () {
    var bgv = $$('.hero-visual-video, .nextband-video');
    if (!bgv.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bgv.forEach(function (v) {
      if (reduce) { try { v.pause(); v.removeAttribute('autoplay'); } catch (e) {} return; }
      v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    });
  })();

  /* ---------- カード動画（SKU1）：PC=hover 再生／タッチ=ミュート自動再生 ---------- */
  (function initCardVideos() {
    var vids = $$('video.card-video');
    if (!vids.length) return;
    var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    vids.forEach(function (v) {
      var card = v.closest('.bigcard') || v.parentNode;
      if (canHover) {
        card.addEventListener('mouseenter', function () { try { v.currentTime = 0; } catch (e) {} v.play().catch(function () {}); });
        card.addEventListener('mouseleave', function () { v.pause(); try { v.currentTime = 0; } catch (e) {} });
        card.addEventListener('focusin', function () { v.play().catch(function () {}); });
        card.addEventListener('focusout', function () { v.pause(); });
      } else {
        v.muted = true; v.setAttribute('autoplay', ''); v.setAttribute('loop', '');
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }
    });
  })();

  /* ---------- カスタムカーソル（.cursor-dot / .cursor-ring） ---------- */
  (function initCursor() {
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dot = document.createElement('div'); dot.className = 'cursor-dot'; dot.setAttribute('aria-hidden', 'true');
    var ring = document.createElement('div'); ring.className = 'cursor-ring'; ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot); document.body.appendChild(ring);
    document.documentElement.classList.add('has-cursor');
    var x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    function isField(el) { return el && (el.closest('input, textarea, select, [contenteditable="true"]')); }
    function isHot(el) { return el && (el.closest('a, button, .bigcard, .rank-item, .rel-card, .foot-ig, video, summary, label')); }
    function tick() {
      if (reduce) { rx = x; ry = y; } else { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; }
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      raf = requestAnimationFrame(tick);
    }
    document.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      var field = isField(e.target);
      document.documentElement.classList.toggle('cursor-text', !!field);
      ring.classList.toggle('is-hot', !field && !!isHot(e.target));
      if (!raf) tick();
    }, { passive: true });
    document.addEventListener('mousedown', function () { ring.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('is-down'); });
    document.addEventListener('mouseleave', function () { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { dot.style.opacity = ''; ring.style.opacity = ''; });
  })();

  window.figurer = { track: track, products: P };
})();
