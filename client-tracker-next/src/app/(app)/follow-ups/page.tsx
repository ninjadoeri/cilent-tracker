"use client";

import { useRouter } from "next/navigation";
import { useStore } from "../store";
import { CheckIcon } from "../icons";
import { s, STATUS_META, avatarColor, initials, dayOff, fmtTime } from "@/lib/meta";
import type { Client } from "@/lib/types";

const GROUPS: [string, (off: number) => boolean, string, string][] = [
  ["Overdue", (off) => off < 0, "#D92D20", "#FEF0EF"],
  ["Today", (off) => off === 0, "#2A62F6", "#EAF0FE"],
  ["Tomorrow", (off) => off === 1, "#B54708", "#FFF6E6"],
  ["This Week", (off) => off > 1 && off <= 7, "#067647", "#ECFDF3"],
  ["Later", (off) => off > 7, "#5F6C85", "#F2F4F7"],
];

export default function FollowUpsPage() {
  const router = useRouter();
  const { clients, products, setSelId, markContacted } = useStore();
  const catName = (pid: string) => products.find((p) => p.id === pid)?.name ?? pid;

  const withFu = clients
    .filter((c) => c.followup_date && c.status !== "Completed" && c.status !== "Not Interested")
    .sort((a, b) => dayOff(a.followup_date)! - dayOff(b.followup_date)!);

  const groups = GROUPS.map(([label, test, color, tagBg]) => ({
    label,
    color,
    tagBg,
    items: withFu.filter((c) => test(dayOff(c.followup_date)!)),
  })).filter((g) => g.items.length > 0);

  const open = (c: Client) => {
    setSelId(c.id);
    router.push("/clients");
  };

  return (
    <div data-screen-label="Follow Ups" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:18px;animation:ctFadeIn .25s ease")}>
      {groups.map((g) => (
        <div key={g.label}>
          <div style={s("display:flex;align-items:center;gap:8px;margin-bottom:10px")}>
            <div style={{ ...s("font-size:13.5px;font-weight:700"), color: g.color }}>{g.label}</div>
            <div style={{ ...s("font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 8px"), background: g.tagBg, color: g.color }}>{g.items.length}</div>
          </div>
          <div style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;overflow:hidden")}>
            {g.items.map((c) => {
              const st = STATUS_META[c.status];
              return (
                <div key={c.id} className="hover:!bg-[#F6F9FF]" style={s("display:flex;align-items:center;gap:14px;padding:13px 16px;border-bottom:1px solid #EEF1F7")}>
                  <div style={s("width:60px;font-size:13px;font-weight:700;color:#2A62F6")}>{fmtTime(c.followup_time)}</div>
                  <div style={{ ...s("width:32px;height:32px;border-radius:50%;flex-shrink:0;font-size:11.5px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#fff"), background: avatarColor(c.name) }}>
                    {initials(c.name)}
                  </div>
                  <div style={s("flex:1;min-width:0")}>
                    <div style={s("font-size:13.5px;font-weight:600")}>{c.name}</div>
                    <div style={s("font-size:12px;color:#5F6C85;margin-top:1px")}>
                      {c.phone} · {c.client_products.map((p) => catName(p.product_id)).join(", ")}
                    </div>
                  </div>
                  <span style={{ ...s("font-size:12px;font-weight:600;border-radius:999px;padding:4px 11px;white-space:nowrap"), background: st.bg, color: st.fg }}>{c.status}</span>
                  <button onClick={() => open(c)} className="hover:!bg-[#F1F5FD]" style={s("border:1px solid #DDE3EE;background:#fff;border-radius:8px;padding:7px 13px;font-size:12.5px;font-weight:600;color:#43506A;cursor:pointer")}>Open</button>
                  <button onClick={() => markContacted(c)} className="hover:!bg-[#1D50DC]" style={s("border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:7px 13px;font-size:12.5px;font-weight:600;cursor:pointer")}>Mark Contacted</button>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {groups.length === 0 && (
        <div style={s("display:flex;flex-direction:column;align-items:center;gap:12px;padding:80px 20px;background:#fff;border:1px solid #E7EBF3;border-radius:12px")}>
          <div style={s("width:54px;height:54px;border-radius:16px;background:#ECFDF3;display:flex;align-items:center;justify-content:center")}>
            <CheckIcon size={24} stroke="#17B26A" strokeWidth={2} />
          </div>
          <div style={s("font-size:15px;font-weight:700")}>All caught up</div>
          <div style={s("font-size:13px;color:#5F6C85")}>No follow-ups scheduled right now.</div>
        </div>
      )}
    </div>
  );
}
