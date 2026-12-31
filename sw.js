const prefix='game-'+self.registration.scope+'-',cache=prefix+'de5975dc970ad67d',files=["./", "./app.mjs", "./bay.webp", "./cargo2.webp", "./cargo3.webp", "./cargo4.webp", "./harbor.svg", "./icon192.png", "./icon512.png", "./index.html", "./manifest.webmanifest", "./privacy.html", "./register.js", "./style.css", "./tug.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request))||fetch(e.request)))
});