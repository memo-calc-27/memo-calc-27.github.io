/* 店頭スライドショー：ページと画像を保存しておき、ネットが切れても保存した物で流す。
   ネットがつながっている時は新しい物を取りに行き、保存し直す（画像の差し替えが反映される） */
var C = "tv-v1";
var FILES = ["./", "index.html", "keepawake.mp4"];
for (var i = 1; i <= 13; i++) FILES.push((i < 10 ? "0" + i : i) + ".jpg");
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function(r){
      if (r && r.ok) { var copy = r.clone(); caches.open(C).then(function(c){ c.put(e.request, copy); }); }
      return r;
    }).catch(function(){
      return caches.match(e.request, {ignoreSearch: true});
    })
  );
});
