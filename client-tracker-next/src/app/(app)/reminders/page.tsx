"use client";

import { useStore } from "../store";
import { BellIcon } from "../icons";
import { s, dayOff, relOff, fmtTime } from "@/lib/meta";

export default function RemindersPage() {
  const { clients, snooze, reschedule, completeReminder } = useStore();

  const items = clients
    .filter((c) => c.reminder_on && c.followup_date)
    .sort((a, b) => dayOff(a.followup_date)! - dayOff(b.followup_date)!);

  return (
    <div data-screen-label="Reminders" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:12px;max-width:820px;animation:ctFadeIn .25s ease")}>
      <div style={s("font-size:13px;color:#5F6C85;margin-bottom:2px")}>Upcoming reminders across all clients</div>
      {items.map((c) => {
        const off = dayOff(c.followup_date)!;
        const od = off < 0;
        const title =
          (c.status === "Payment Pending" ? "Payment follow-up — " : c.status === "New Lead" ? "First call — " : "Follow-up call — ") + c.name;
        const tagLabel = od ? "Overdue" : off === 0 ? "Today" : "Upcoming";
        const tagBg = od ? "#FEF0EF" : off === 0 ? "#EAF0FE" : "#ECFDF3";
        const tagFg = od ? "#B42318" : off === 0 ? "#2A62F6" : "#067647";
        return (
          <div key={c.id} style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:15px 18px;display:flex;align-items:center;gap:14px")}>
            <div style={{ ...s("width:38px;height:38px;border-radius:11px;flex-shrink:0;display:flex;align-items:center;justify-content:center"), background: od ? "#FEF0EF" : "#EAF0FE", color: od ? "#D92D20" : "#2A62F6" }}>
              <BellIcon size={17} />
            </div>
            <div style={s("flex:1;min-width:0")}>
              <div style={s("font-size:13.5px;font-weight:600")}>{title}</div>
              <div style={s("font-size:12.5px;color:#5F6C85;margin-top:2px")}>
                {relOff(off)}, {fmtTime(c.followup_time)} · {c.reminder_freq} · {c.client_products.map((p) => p.product_id).join(", ")}
              </div>
            </div>
            <span style={{ ...s("font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 10px"), background: tagBg, color: tagFg }}>{tagLabel}</span>
            <div style={s("display:flex;gap:6px")}>
              <button onClick={() => snooze(c)} className="hover:!bg-[#F1F5FD]" style={s("border:1px solid #DDE3EE;background:#fff;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:600;color:#43506A;cursor:pointer")}>Snooze</button>
              <button onClick={() => reschedule(c, 3)} className="hover:!bg-[#F1F5FD]" style={s("border:1px solid #DDE3EE;background:#fff;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:600;color:#43506A;cursor:pointer")}>Reschedule</button>
              <button onClick={() => completeReminder(c)} className="hover:!bg-[#0E8A54]" style={s("border:none;background:#17B26A;color:#fff;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:600;cursor:pointer")}>Complete</button>
            </div>
          </div>
        );
      })}

      {items.length === 0 && (
        <div style={s("display:flex;flex-direction:column;align-items:center;gap:12px;padding:80px 20px;background:#fff;border:1px solid #E7EBF3;border-radius:12px")}>
          <div style={s("width:54px;height:54px;border-radius:16px;background:#F1F5FD;display:flex;align-items:center;justify-content:center")}>
            <BellIcon size={24} stroke="#8FA8DE" strokeWidth={1.8} />
          </div>
          <div style={s("font-size:15px;font-weight:700")}>No reminders</div>
          <div style={s("font-size:13px;color:#5F6C85")}>Reminders you set on clients will appear here.</div>
        </div>
      )}
    </div>
  );
}
