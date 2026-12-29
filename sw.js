// Keeps the app on the phone, so it opens without internet. The shop's book is stored elsewhere and is never touched here.
const PRE='shop-book-app-',NAME=PRE+'5ca149ecba';
const FILES={"icon-192.png": "0da7142716c204a1", "icon-512.png": "87289a7a53a7d390", "icon-mask-512.png": "3f9a5dbf39f8f7a5", "manifest.webmanifest": "4b06e803f4d46c58", "f/ibm-plex-sans-arabic-arabic-400-normal.woff2": "1b4244b65b40e531", "f/ibm-plex-sans-arabic-arabic-700-normal.woff2": "2a44540776d2bd5c", "f/ibm-plex-sans-arabic-latin-400-normal.woff2": "637eacdd0dcd5583", "f/ibm-plex-sans-arabic-latin-700-normal.woff2": "5d0e7d15ab9cf994"}; // fonts and icons with their fingerprints
const print=async r=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
// A page is trusted only if it arrived whole and is this app, not an error or a page from the network provider.
const page=async r=>{if(!r.ok||r.redirected)return null;const t=await r.clone().text();return t.includes("KEY='shop-book-v1'")&&t.trimEnd().endsWith('</html>')?r:null};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME),p=await page(await fetch(new Request('./',{cache:'reload'})));if(!p)throw new Error('page');await c.put('./',p);
  // Files that didn't change are taken from the version before. One that can't be loaded now is loaded later and never blocks the update.
  await Promise.all(Object.entries(FILES).map(async([f,h])=>{try{const o=await caches.match(f),r=o&&await print(o)===h?o:await fetch(new Request(f,{cache:'reload'}));if(r.ok)await c.put(f,r)}catch(e){}}));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const k=(await caches.keys()).filter(n=>n.startsWith(PRE)&&n!==NAME);await Promise.all(k.map(n=>caches.delete(n)));await self.clients.claim();
  // The first three versions can't start a new version by themselves.
  if(['d3e1914977','28484b5470','c772778bd8'].some(x=>k.includes(PRE+x)))for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{})})()));
// Opening the app: the newest page if it arrives within 2 seconds, otherwise the saved one. A late page is kept for the next time.
const open=async e=>{const c=await caches.open(NAME),old=await c.match('./'),net=fetch(new Request('./',{cache:'no-cache'})).then(page).then(async r=>{if(r)await c.put('./',r.clone());return r}).catch(()=>null);
  if(!old)return await net||fetch(e.request);e.waitUntil(net);return await Promise.race([net,new Promise(r=>setTimeout(r,2e3))])||old};
const file=async(q,f)=>{const c=await caches.open(NAME),o=await c.match(q,{ignoreSearch:true});if(o)return o;const r=await fetch(q);if(r.ok&&FILES[f])await c.put(f,r.clone());return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),s=new URL('./',location);if(e.request.method!=='GET'||u.origin!==s.origin||u.searchParams.has('new'))return; // the dollar rate, the weather and the update button always use the internet
  e.respondWith(e.request.mode==='navigate'?open(e):file(e.request,u.pathname.slice(s.pathname.length)))});
