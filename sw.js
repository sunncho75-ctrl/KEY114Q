/* KEY114 빠른 접수 앱 서비스 워커
 * · 기사용 KEY114 앱과 주소(저장소)를 나눠야 휴대폰에 아이콘이 따로 설치됨
 * · 감싸기 HTML · 배포 주소(/KEY114/config.js): 인터넷 먼저 · 아이콘 · manifest: 저장본 먼저 · 구글 서버는 손대지 않음 */
const VER = 'k114q-shell-v1';
const SHELL = ['./', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('k114q-shell-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname) || /\/config\.js$/.test(url.pathname)) {
    const key = url.origin + url.pathname.replace(/index\.html$/, '');
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(key, cp)); } return r; }).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; })));
});
