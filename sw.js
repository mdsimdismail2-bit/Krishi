// মাঠের হাট: অফলাইন সার্ভিস ওয়ার্কার
const V = 'mh-v6', CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const EXT = ["firebase-app.js", "firebase-auth.js", "firebase-firestore.js"].map(m => 'https://www.gstatic.com/firebasejs/10.14.1/' + m);
const LIVE = /firestore\.googleapis\.com|identitytoolkit|securetoken|generativelanguage|open-meteo|firebaseinstallations|google\.com\/recaptcha/;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(CORE.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => { })));
  await Promise.all(EXT.map(u => fetch(u).then(r => r.ok && c.put(u, r)).catch(() => { })));
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const cacheable = u => u.origin === self.location.origin || u.hostname === 'www.gstatic.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (LIVE.test(r.url) || !cacheable(u)) return;
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; };
  if (r.mode === 'navigate') {
    // অনলাইনে নতুন সংস্করণ, অফলাইনে সংরক্ষিত পাতা
    e.respondWith(fetch(r).then(save).catch(async () => (await caches.match(r, { ignoreSearch: true })) || (await caches.match('index.html')) || (await caches.match('./'))));
    return;
  }
  // ফাইল, ফন্ট ও Firebase লাইব্রেরি: আগে সংরক্ষিত, পেছনে নতুন করে আনা
  e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(save).catch(() => hit); return hit || net; }));
});
