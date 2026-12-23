// เก็บไฟล์เกมไว้ในเครื่อง: อัปเดตเวอร์ชันใหม่ทันทีบนมือถือ และแคชโมเดล 3D + เสียงพากย์อัตโนมัติ
const CACHE = "farm-island-v7";
// แคชเฉพาะไฟล์หลักขนาดเล็กตอนติดตั้ง เพื่อให้ติดตั้งสำเร็จ 100% บนมือถือทุกเครือข่าย
const CORE = ["./", "./index.html", "./config.js", "./questions.js", "./audio/voices.js"];
const LIBS = /(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/;
const STATIC_ASSET = /\.(glb|mp3|png|jpg|webp)$/i;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // ไม่แคชการเชื่อมต่อ Google Sheet
  if (/script\.google(usercontent)?\.com/.test(url.host)) return;

  // ไลบรารีและฟอนต์: Cache-First
  if (LIBS.test(url.host)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }

  if (url.origin === self.location.origin) {
    // ไฟล์โมเดล 3D (.glb) และเสียงพากย์ (.mp3): Cache-First (ใช้ query ?v=... เพื่อเปลี่ยนเวอร์ชัน)
    if (STATIC_ASSET.test(url.pathname)) {
      e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })));
      return;
    }

    // ไฟล์โค้ดหลัก (index.html, config.js, questions.js, voices.js): Network-First เพื่อให้มือถือได้เวอร์ชันใหม่ทันที!
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match(req, { ignoreSearch: true }).then(hit => {
        if (!done && hit) { done = true; resolve(hit); }
      });
      const timer = setTimeout(fallback, 5000);
      fetch(req, { cache: "no-cache" }).then(res => {
        clearTimeout(timer);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        if (!done) { done = true; resolve(res); }
      }).catch(() => {
        clearTimeout(timer);
        caches.match(req, { ignoreSearch: true }).then(hit => {
          if (!done) { done = true; resolve(hit || Response.error()); }
        });
      });
    }));
  }
});
