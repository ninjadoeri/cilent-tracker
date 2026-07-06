"use client";

// Firebase Cloud Messaging — browser side.
// Env vars come from your Firebase web app (Project Settings → General).
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
  type Messaging,
  type MessagePayload,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function firebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

let messagingPromise: Promise<Messaging | null> | null = null;

async function getMessagingIfSupported(): Promise<Messaging | null> {
  if (!firebaseConfigured()) return null;
  if (!(await isSupported().catch(() => false))) return null;
  const app: FirebaseApp = getApps()[0] ?? initializeApp(firebaseConfig);
  return getMessaging(app);
}

export function messagingInstance(): Promise<Messaging | null> {
  if (!messagingPromise) messagingPromise = getMessagingIfSupported();
  return messagingPromise;
}

/**
 * Request permission (if needed), get an FCM token bound to our service
 * worker, and register it with the backend. Returns true when push is live.
 */
export async function enablePush(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  const messaging = await messagingInstance();
  if (!messaging) return false;

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
  if (Notification.permission !== "granted") return false;

  const reg = await navigator.serviceWorker.ready;
  const token = await getToken(messaging, {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: reg,
  }).catch(() => null);
  if (!token) return false;

  await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return true;
}

/** Foreground messages (app open). Returns an unsubscribe fn. */
export async function onForegroundMessage(
  cb: (payload: MessagePayload) => void
): Promise<() => void> {
  const messaging = await messagingInstance();
  if (!messaging) return () => {};
  return onMessage(messaging, cb);
}
