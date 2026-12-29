// Keeps the app on the phone, so it opens without internet. The shop's book is stored elsewhere and is never touched here.
const PRE='shop-book-app-',NAME=PRE+'c772778bd8';
const FILES=["./", "icon-192.png", "icon-512.png", "icon-mask-512.png", "manifest.webmanifest", "f/ibm-plex-sans-arabic-arabic-400-normal.woff2", "f/ibm-plex-sans-arabic-arabic-700-normal.woff2", "f/ibm-plex-sans-arabic-latin-400-normal.woff2", "f/ibm-plex-sans-arabic-latin-700-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return; // the dollar rate and the weather always come from the internet
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
