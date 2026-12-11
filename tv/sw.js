/* 店頭スライドショー：ページと動画を保存しておき、ネットが切れても保存した物で流す。
   動画を差し替えた時は C の名前を変える（例 tv-v3）と、次に開いた時に取り直す */
var C = "tv-v2";
var FILES = ["./", "index.html", "v.mp4", "h.mp4"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (/\.mp4$/.test(url.pathname) && !url.search) {
    /* 動画は保存した物を先に使う（無ければ取りに行く） */
    e.respondWith(caches.match(url.pathname.split("/").pop()).then(function(r){ return r || fetch(e.request); }));
    return;
  }
  e.respondWith(
    fetch(e.request).then(function(r){
      if (r && r.status === 200 && !/\.mp4$/.test(url.pathname)) { var copy = r.clone(); caches.open(C).then(function(c){ return c.put(e.request, copy); }).catch(function(){}); }
      return r;
    }).catch(function(){ return caches.match(e.request, {ignoreSearch: true}); })
  );
});
