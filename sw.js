/* 메이크토익 학습실 앱 설치용 서비스워커 — 캐시하지 않고 항상 최신 화면을 받는다 */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () { });
/* 관리자 결제 알림 (2027-01-02): 관리자 화면에서 알림을 켠 휴대폰에만 온다 */
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) { }
  e.waitUntil(self.registration.showNotification(d.title || "메이크토익", { body: d.body || "", icon: "/app/icon-192.png", tag: d.tag || "mk", renotify: true, requireInteraction: true, data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.openWindow((e.notification.data && e.notification.data.url) || "/"));
});
