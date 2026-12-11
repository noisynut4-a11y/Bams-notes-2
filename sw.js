// App shell offline. Notes are NOT cached here: the app saves a note itself (cache "bams-c1") when the user opens/downloads it.
var V='bams-shell-v2';
var SHELL=['./','index.html','app.js','style.css','data.js','seed.js','config.js','manifest.json','pdfjs/pdf.min.js','pdfjs/pdf.worker.min.js','app.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('bams-shell-')===0&&k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.indexOf('/files/')>=0||u.pathname.indexOf('/__c/')>=0)return; // notes: handled by the app
 e.respondWith(fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})}))});
