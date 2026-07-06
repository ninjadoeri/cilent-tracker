"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { s } from "@/lib/meta";
import type { UserSettings } from "@/lib/types";

const label = s("font-size:12px;font-weight:600;color:#5F6C85;margin-bottom:6px");
const input = s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:9px;padding:0 12px;font-size:13.5px;outline:none");

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{ ...s("width:38px;height:22px;border-radius:999px;cursor:pointer;position:relative;transition:background .15s"), background: on ? "#2A62F6" : "#D6DDEA" }}
    >
      <div style={{ ...s("position:absolute;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,0.25);transition:left .15s"), left: on ? "19px" : "3px" }} />
    </div>
  );
}

export default function SettingsPage() {
  const { showToast } = useStore();
  const [settings, setSettings] = useState<(UserSettings & { email?: string }) | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => showToast("Failed to load settings"));
  }, [showToast]);

  function update(patch: Partial<UserSettings>) {
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      showToast("Settings saved");
    }, 500);
  }

  if (!settings) {
    return (
      <div data-screen-label="Settings" style={s("padding:22px 24px 32px;max-width:640px")}>
        <div style={s("font-size:13px;color:#5F6C85")}>Loading settings…</div>
      </div>
    );
  }

  return (
    <div data-screen-label="Settings" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:16px;max-width:640px;animation:ctFadeIn .25s ease")}>
      <div style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:22px")}>
        <div style={s("font-size:14.5px;font-weight:700;margin-bottom:16px")}>Profile</div>
        <div style={s("display:grid;grid-template-columns:1fr 1fr;gap:14px")}>
          <div>
            <div style={label}>Full Name</div>
            <input className="ct-input" value={settings.full_name} onChange={(e) => update({ full_name: e.target.value })} style={input} />
          </div>
          <div>
            <div style={label}>Phone</div>
            <input className="ct-input" value={settings.phone} onChange={(e) => update({ phone: e.target.value })} style={input} />
          </div>
        </div>
      </div>
      <div style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:22px")}>
        <div style={s("font-size:14.5px;font-weight:700;margin-bottom:14px")}>Notifications</div>
        <div style={s("display:flex;flex-direction:column;gap:14px")}>
          <div style={s("display:flex;align-items:center;justify-content:space-between")}>
            <div>
              <div style={s("font-size:13.5px;font-weight:600")}>Follow-up reminders</div>
              <div style={s("font-size:12px;color:#5F6C85;margin-top:2px")}>Notify me before each scheduled follow-up</div>
            </div>
            <Toggle on={settings.notif_followup} onClick={() => update({ notif_followup: !settings.notif_followup })} />
          </div>
          <div style={s("display:flex;align-items:center;justify-content:space-between")}>
            <div>
              <div style={s("font-size:13.5px;font-weight:600")}>WhatsApp alerts</div>
              <div style={s("font-size:12px;color:#5F6C85;margin-top:2px")}>Send reminder alerts on WhatsApp</div>
            </div>
            <Toggle on={settings.notif_whatsapp} onClick={() => update({ notif_whatsapp: !settings.notif_whatsapp })} />
          </div>
          <div style={s("display:flex;align-items:center;justify-content:space-between")}>
            <div>
              <div style={s("font-size:13.5px;font-weight:600")}>Daily summary</div>
              <div style={s("font-size:12px;color:#5F6C85;margin-top:2px")}>Email a summary of the day&apos;s follow-ups every morning</div>
            </div>
            <Toggle on={settings.notif_daily} onClick={() => update({ notif_daily: !settings.notif_daily })} />
          </div>
        </div>
      </div>
    </div>
  );
}
