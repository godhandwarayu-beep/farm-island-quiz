// เก็บไฟล์เกมไว้ในเครื่อง: เปิดครั้งต่อไปเร็วขึ้น และเล่นได้แม้อินเทอร์เน็ตหลุด
const CACHE = "farm-island-v1";
const CORE = ["./", "./index.html", "./config.js", "./questions.js"];
const LIBS = /(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // ไม่แคชการเชื่อมต่อ Google Sheet
  if (/script\.google(usercontent)?\.com/.test(url.host)) return;

  // ไลบรารีและฟอนต์: ใช้ของในเครื่องก่อน (ไม่ค่อยเปลี่ยน)
  if (LIBS.test(url.host)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
    return;
  }

  // ไฟล์ของเกม: ลองโหลดใหม่จากเน็ตก่อน (ได้เวอร์ชันล่าสุด) ถ้าช้าเกิน 4 วินาทีหรือออฟไลน์ ใช้ของในเครื่อง
  if (url.origin === self.location.origin) {
    e.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match(req, { ignoreSearch: true }).then(hit => { if (!done && hit) { done = true; resolve(hit); } });
      const timer = setTimeout(fallback, 4000);
      fetch(req).then(res => {
        clearTimeout(timer);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        if (!done) { done = true; resolve(res); }
      }).catch(() => { clearTimeout(timer); caches.match(req, { ignoreSearch: true }).then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } }); });
    }));
  }
});
