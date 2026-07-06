"use client";

import { useEffect, useState } from "react";
import { s } from "@/lib/meta";

/**
 * Registers the service worker and renders the install experience:
 *  - Android / Windows / macOS (Chrome, Edge): custom install banner via
 *    the captured `beforeinstallprompt` event.
 *  - iOS Safari: "Add to Home Screen" instructions (no install API on iOS).
 * Mounted in the root layout so the app is installable from any page.
 */
export function PwaRegister() {
  const [installEvt, setInstallEvt] = useState<Event | null>(null);
  const [showIos, setShowIos] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    setDismissed(localStorage.getItem("ct-install-dismissed") === "1");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    // iOS Safari, not already installed
    const nav = navigator as Navigator & { standalone?: boolean };
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    if (isIos && !standalone) setShowIos(true);

    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function dismiss() {
    localStorage.setItem("ct-install-dismissed", "1");
    setDismissed(true);
  }

  async function install() {
    const evt = installEvt as (Event & { prompt: () => Promise<void> }) | null;
    if (!evt) return;
    await evt.prompt();
    setInstallEvt(null);
    dismiss();
  }

  if (dismissed || (!installEvt && !showIos)) return null;

  return (
    <div style={s("position:fixed;bottom:20px;right:20px;z-index:90;background:#fff;border:1px solid #E7EBF3;border-radius:12px;box-shadow:0 10px 30px rgba(23,37,84,0.14);padding:14px 16px;width:320px;font-family:'Instrument Sans',sans-serif;color:#131C2E;animation:ctFadeIn .2s ease")}>
      <div style={s("display:flex;align-items:center;gap:10px")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={36} height={36} style={s("border-radius:9px")} />
        <div style={s("flex:1;min-width:0")}>
          <div style={s("font-size:13.5px;font-weight:700")}>Install Client Tracker</div>
          <div style={s("font-size:12px;color:#5F6C85;margin-top:1px")}>
            {installEvt
              ? "Add it to your device for quick access."
              : "Tap Share, then “Add to Home Screen”."}
          </div>
        </div>
      </div>
      <div style={s("display:flex;justify-content:flex-end;gap:8px;margin-top:12px")}>
        <button onClick={dismiss} className="hover:!bg-[#F1F5FD]" style={s("border:1px solid #DDE3EE;background:#fff;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:600;color:#43506A;cursor:pointer")}>
          Not now
        </button>
        {installEvt && (
          <button onClick={install} className="hover:!bg-[#1D50DC]" style={s("border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:7px 14px;font-size:12.5px;font-weight:600;cursor:pointer")}>
            Install
          </button>
        )}
      </div>
    </div>
  );
}
