"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "./store";
import { BellIcon, XIcon } from "./icons";
import { s } from "@/lib/meta";
import { enablePush, onForegroundMessage, firebaseConfigured } from "@/lib/firebase";

interface Popup {
  title: string;
  body: string;
  clientId?: string;
}

/** Short two-tone chime via WebAudio — no asset file needed. */
function playChime() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    const play = (freq: number, at: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.55);
    };
    play(880, 0);
    play(1174.66, 0.18);
  } catch {
    /* audio blocked — fine */
  }
}

/**
 * Runs after login (this tree is behind the auth middleware):
 *  1. Requests notification permission and registers the FCM token.
 *  2. Handles foreground pushes: in-app popup + chime + bell refresh.
 */
export function Notifications() {
  const router = useRouter();
  const { setSelId, refresh } = useStore();
  const [popup, setPopup] = useState<Popup | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!firebaseConfigured()) return;
    let unsub: (() => void) | undefined;

    // 1. permission + token, shortly after the app shell settles
    const t = setTimeout(() => {
      enablePush().catch(() => {});
    }, 1500);

    // 2. foreground messages
    onForegroundMessage((payload) => {
      const d = (payload.data ?? {}) as Record<string, string>;
      setPopup({
        title: d.title || "Reminder",
        body: d.body || "You have a follow-up due.",
        clientId: d.clientId,
      });
      playChime();
      refresh(); // recount the notification bell + reminder lists
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setPopup(null), 12000);
    }).then((u) => {
      unsub = u;
    });

    return () => {
      clearTimeout(t);
      unsub?.();
    };
  }, [refresh]);

  if (!popup) return null;

  return (
    <div style={s("position:fixed;top:76px;right:20px;z-index:90;background:#fff;border:1px solid #E7EBF3;border-radius:12px;box-shadow:0 10px 30px rgba(23,37,84,0.16);padding:14px 16px;width:340px;font-family:'Instrument Sans',sans-serif;color:#131C2E;animation:ctSlideIn .22s ease")}>
      <div style={s("display:flex;align-items:flex-start;gap:11px")}>
        <div style={s("width:36px;height:36px;border-radius:10px;background:#EAF0FE;color:#2A62F6;display:flex;align-items:center;justify-content:center;flex-shrink:0")}>
          <BellIcon size={16} />
        </div>
        <div style={s("flex:1;min-width:0")}>
          <div style={s("font-size:13.5px;font-weight:700")}>{popup.title}</div>
          <div style={s("font-size:12.5px;color:#5F6C85;margin-top:2px;line-height:1.45")}>{popup.body}</div>
        </div>
        <button onClick={() => setPopup(null)} className="hover:!bg-[#F1F5FD]" style={s("width:26px;height:26px;border:none;border-radius:7px;background:transparent;color:#5F6C85;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0")}>
          <XIcon size={13} />
        </button>
      </div>
      {popup.clientId && (
        <div style={s("display:flex;justify-content:flex-end;margin-top:10px")}>
          <button
            onClick={() => {
              setSelId(popup.clientId!);
              router.push("/clients");
              setPopup(null);
            }}
            className="hover:!bg-[#1D50DC]"
            style={s("border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:7px 14px;font-size:12.5px;font-weight:600;cursor:pointer")}
          >
            Open client
          </button>
        </div>
      )}
    </div>
  );
}
