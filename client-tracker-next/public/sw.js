/* eslint-disable no-undef */
/**
 * Client Tracker service worker
 *  - Offline caching (network-first pages, cache-first static assets)
 *  - Firebase Cloud Messaging background push
 *
 * ⚠️ FILL IN your Firebase web config below (Project Settings → General →
 * Your apps → Web app). These values are public — safe to commit.
 */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: "TODO",
  authDomain: "TODO.firebaseapp.com",
  projectId: "TODO",
  messagingSenderId: "TODO",
  appId: "TODO",
};

if (firebaseConfig.apiKey !== "TODO") {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  // Background (app closed / tab not focused): show a system notification.
  messaging.onBackgroundMessage((payload) => {
    const d = payload.data || {};
    self.registration.showNotification(d.title || "Client Tracker reminder", {
      body: d.body || "You have a follow-up due.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: d.clientId ? "reminder-" + d.clientId : "reminder",
      data: { url: d.clientId ? "/clients?client=" + d.clientId : "/clients" },
    });
  });
}

// Tapping the notification opens (or focuses) the corresponding client.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/clients";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const win of wins) {
        if (win.url.includes(self.location.origin)) {
          win.focus();
          return win.navigate(url);
        }
      }
      return clients.openWindow(url);
    })
  );
});

// ---------------------------------------------------------------------
// Offline caching
// ---------------------------------------------------------------------
const CACHE = "ct-cache-v1";
const PRECACHE = ["/", "/clients", "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // never cache data

  if (request.mode === "navigate") {
    // network-first for pages, fall back to cache when offline
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match("/clients")))
    );
    return;
  }

  // cache-first for static assets (_next/static, icons, fonts)
  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((res) => {
          if (res.ok && (url.pathname.startsWith("/_next/static") || url.pathname.startsWith("/icons"))) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
    )
  );
});
