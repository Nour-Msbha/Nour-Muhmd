var CACHE = "masbaha-friends-v18";
var SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-180.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).then(function () { return c.add("./quran.json").catch(function () {}); }); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && (res.ok || res.type === "opaque")) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});

var REM = [
  ["صلاة على النبي ﷺ", "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ"],
  ["ذكر", "سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ الْعَظِيمِ"],
  ["ذكر", "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ"],
  ["استغفار", "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ"],
  ["دعاء", "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ"],
  ["دعاء", "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ"],
  ["صلاة على النبي ﷺ", "صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ"]
];
function remind() {
  var r = REM[Math.floor(Math.random() * REM.length)];
  return self.registration.showNotification(r[0] + " · مسبحتي", {
    body: r[1], icon: "icon-192.png", tag: "masbaha-rem", renotify: true, lang: "ar", dir: "rtl"
  }).then(function () {
    return new Promise(function (ok) { setTimeout(ok, 5000); });
  }).then(function () {
    return self.registration.getNotifications({ tag: "masbaha-rem" }).then(function (l) { l.forEach(function (n) { n.close(); }); });
  });
}
self.addEventListener("periodicsync", function (e) { if (e.tag === "masbaha-rem") e.waitUntil(remind()); });
self.addEventListener("message", function (e) { if (e.data === "test-rem") e.waitUntil(remind()); });
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (cs) { return cs.length ? cs[0].focus() : self.clients.openWindow("./"); }));
});
