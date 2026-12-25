// Shows notifications. It does not cache anything, so the app is always the latest version.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  const url = typeof d.url === "string" && d.url.startsWith("/") && !d.url.startsWith("//") ? d.url : "/";
  e.waitUntil(self.registration.showNotification(d.title || "Black Diamond", {
    body: d.body || "", icon: "/icon-192.png", tag: d.tag || undefined, renotify: !!d.tag, data: { url },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (open.length) {
      open[0].postMessage({ open: url });
      return open[0].focus();
    }
    return self.clients.openWindow(url);
  })());
});
