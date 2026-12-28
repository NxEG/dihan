/* دهان وبلاط — service worker: أوفلاين بعد أول فتح + تنقّل network-first */
var CACHE = 'dihan-v4';
/* الأصول + index.html كنسخة أوفلاين بس — التنقّل نفسه network-first، فالنسخة دى بتتحدّث مع كل فتح ناجح. */
var FILES = ['index.html', 'styles.css', 'app.js',
  'fonts/cairo-400.woff2', 'fonts/cairo-600.woff2', 'fonts/cairo-700.woff2',
  'icon.svg', 'manifest.webmanifest', 'privacy.html', 'licenses.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function isNav(req) {
  if (req.mode === 'navigate') return true;
  var a = req.headers.get('accept') || '';
  return a.indexOf('text/html') > -1;
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var req = e.request;
  if (isNav(req)) {
    // التنقّل: الشبكة الأول (عشان أى نشر جديد يظهر فورًا)، والكاش للأوفلاين بس
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('index.html');
      });
    }));
    return;
  }
  // الأصول: مطابقة بالظبط الأول (?v= بيخلى الجديد يعدّى للشبكة)، وبعدين الشبكة، وأخيرًا الكاش للأوفلاين
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req, { ignoreSearch: true }); });
  }));
});
