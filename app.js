/* دهان وبلاط — حاسبة كمية الدهان والبلاط. بدون أى مكتبة خارجية. */
(function () {
  'use strict';
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function toAr(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function $(id) { return document.getElementById(id); }
  function num(id, def) {
    var v = parseFloat($(id).value);
    return isFinite(v) && v >= 0 ? v : (def || 0);
  }
  function fmt(n, d) {
    var x = Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0);
    return toAr(x.toFixed(d || 0)).replace('.', '\u066B');  // فاصلة عشرية عربية
  }
  function money(n) {
    var s = String(Math.round(n)), out = '', c = 0;
    for (var i = s.length - 1; i >= 0; i--) { out = s[i] + out; if (++c % 3 === 0 && i > 0) out = '\u066C' + out; }
    return toAr(out);
  }
  // تنسيق بدون أصفار زيادة: ٩٫٠ ⇒ ٩ · ٧٫٧٠ ⇒ ٧٫٧
  function fmtShort(n, d) {
    var x = Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0);
    var s;
    if (!d) {
      s = String(x);                                   // رقم صحيح زى ما هو — ممنوع نمسح أصفاره (١٠ مش ١)
    } else {
      s = x.toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');  // الأصفار من الكسر بس
    }
    return toAr(s).replace('.', '\u066B');
  }
  // جمع عربى صحيح: ٣–١٠ جمع، وغير كده مفرد
  function unit(n, one, few) { return (n >= 3 && n <= 10) ? few : one; }

  function paint() {
    var L = num('pL'), W = num('pW'), H = num('pH');
    var doors = num('pDoors'), doorA = num('pDoorArea');
    var wins = num('pWins'), winA = num('pWinArea');
    var cover = Math.max(0.1, num('pCover', 10)), coats = Math.max(1, num('pCoats', 2));
    var can = Math.max(0.1, num('pCan', 9)), price = num('pPrice');

    var gross = 2 * (L + W) * H;                 // الجدران الأربعة
    var ceiling = L * W;                          // السقف (اختيارى — بنحسبه لوحده)
    var openings = doors * doorA + wins * winA;
    var walls = Math.max(0, gross - openings);
    var withCeil = $('pCeil').checked;            // السقف اختيارى — مش داخل اللترات غير لما يتعلّم
    var area = walls + (withCeil ? ceiling : 0);
    var liters = area * coats / cover;
    var cans = Math.ceil(liters / can);
    var cost = cans * price;

    $('pOut').innerHTML =
      cell('مساحة الجدران', fmt(walls, 2) + ' <small>م²</small>') +
      cell('بدون خصم الفتحات', fmt(gross, 2) + ' <small>م²</small>') +
      cell('الفتحات المخصومة', fmt(openings, 2) + ' <small>م²</small>') +
      cell(withCeil ? 'السقف (داخل الحساب)' : 'السقف (مش داخل اللترات)', fmt(ceiling, 2) + ' <small>م²</small>') +
      cell('اللترات المطلوبة', fmt(liters, 1) + ' <small>لتر</small>') +
      cell('عدد العلب', fmt(cans, 0) + ' <small>' + unit(cans, 'علبة', 'علب') + ' · كل علبة ' + fmtShort(can, 1) + '\u00A0لتر</small>') +
      (price > 0 ? cell('التكلفة التقديرية', money(cost) + ' <small>جنيه</small>') : '') +
      '<div class="big"><div class="k">هتشترى</div><div class="v">' + fmt(cans, 0) + ' ' + unit(cans, 'علبة', 'علب') + ' · ' + fmtShort(cans * can, 1) + ' لتر</div></div>';
  }

  function tile() {
    var L = num('tL'), W = num('tW'), given = num('tArea');
    var area = given > 0 ? given : L * W;
    var tw = Math.max(1, num('tTileW', 60)) / 100, th = Math.max(1, num('tTileH', 60)) / 100;
    var per = Math.max(1, num('tPerBox', 4)), waste = num('tWaste', 7), price = num('tPrice');
    var tileArea = tw * th;
    var withWaste = area * (1 + waste / 100);
    var count = tileArea > 0 ? Math.ceil(withWaste / tileArea) : 0;
    var boxes = Math.ceil(count / per);
    var cost = boxes * price;

    $('tOut').innerHTML =
      cell('المساحة', fmt(area, 2) + ' <small>م²</small>') +
      cell('مع الهالك ' + fmt(waste, 0) + '٪', fmt(withWaste, 2) + ' <small>م²</small>') +
      cell('مساحة البلاطة', fmt(tileArea, 3) + ' <small>م²</small>') +
      cell('عدد البلاطات', fmt(count, 0) + ' <small>' + unit(count, 'بلاطة', 'بلاطات') + '</small>') +
      cell('عدد الكراتين', fmt(boxes, 0) + ' <small>' + unit(boxes, 'كرتونة', 'كراتين') + ' · كل كرتونة ' + fmtShort(per, 0) + '\u00A0' + unit(per, 'بلاطة', 'بلاطات') + '</small>') +
      (price > 0 ? cell('التكلفة التقديرية', money(cost) + ' <small>جنيه</small>') : '') +
      '<div class="big"><div class="k">هتشترى</div><div class="v">' + fmt(boxes, 0) + ' ' + unit(boxes, 'كرتونة', 'كراتين') + ' · ' + fmt(boxes * per, 0) + ' ' + unit(boxes * per, 'بلاطة', 'بلاطات') + '</div></div>';
  }

  function cell(k, v) { return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; }

  function recalc() { paint(); tile(); save(); }

  function save() {
    try {
      var o = {};
      ['pL','pW','pH','pDoors','pDoorArea','pWins','pWinArea','pCover','pCoats','pCan','pPrice',
       'tL','tW','tArea','tTileW','tTileH','tPerBox','tWaste','tPrice'].forEach(function (id) { o[id] = $(id).value; });
      o.tab = $('tabTile').classList.contains('on') ? 'tile' : 'paint';
      o.pCeil = $('pCeil').checked ? '1' : '0';
      localStorage.setItem('dihan-v1', JSON.stringify(o));
    } catch (e) {}
  }
  function restore() {
    try {
      var raw = localStorage.getItem('dihan-v1');
      if (!raw) return;
      var o = JSON.parse(raw);
      Object.keys(o).forEach(function (k) {
        if (k === 'tab') return;
        if (k === 'pCeil') { $('pCeil').checked = o[k] === '1'; return; }
        if ($(k)) $(k).value = o[k];
      });
      if (o.tab === 'tile') showTab(true);
    } catch (e) {}
  }

  function showTab(isTile) {
    $('paintCard').hidden = isTile;
    $('tileCard').hidden = !isTile;
    $('tabPaint').classList.toggle('on', !isTile);
    $('tabTile').classList.toggle('on', isTile);
    $('tabPaint').setAttribute('aria-selected', String(!isTile));
    $('tabTile').setAttribute('aria-selected', String(isTile));
  }

  $('tabPaint').addEventListener('click', function () { showTab(false); save(); });
  $('tabTile').addEventListener('click', function () { showTab(true); save(); });
  $('pCeil').addEventListener('change', recalc);
  Array.prototype.forEach.call(document.querySelectorAll('input[type=number]'), function (inp) {
    inp.addEventListener('input', recalc);
    inp.addEventListener('change', recalc);
  });

  window.__dihanDebug = function () {
    return { paint: $('pOut').textContent.replace(/\s+/g, ' ').trim().slice(0, 120),
             tile: $('tOut').textContent.replace(/\s+/g, ' ').trim().slice(0, 120),
             tab: $('tabTile').classList.contains('on') ? 'tile' : 'paint' };
  };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  restore();
  paint(); tile();
})();
