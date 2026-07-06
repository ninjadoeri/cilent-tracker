"use client";

import { useStore } from "../store";
import { s, STATUS_META, ALL_STATUSES, dayOff } from "@/lib/meta";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DashboardPage() {
  const { clients, products } = useStore();

  const total = clients.length;
  const today = clients.filter((c) => dayOff(c.followup_date) === 0).length;
  const upcoming = clients.filter((c) => {
    const off = dayOff(c.followup_date);
    return off !== null && off > 0 && off <= 7;
  }).length;
  const overdue = clients.filter((c) => {
    const off = dayOff(c.followup_date);
    return off !== null && off < 0 && c.status !== "Completed" && c.status !== "Not Interested";
  }).length;
  const active = clients.filter((c) => c.status !== "Completed" && c.status !== "Not Interested").length;
  const completedToday = clients.filter((c) => dayOff(c.last_contacted) === 0).length;

  const dashCards = [
    { label: "Total Clients", value: total, sub: "All time", dot: "#2A62F6", fg: "#131C2E" },
    { label: "Today's Calls", value: today, sub: "Scheduled for today", dot: "#2A62F6", fg: "#2A62F6" },
    { label: "Upcoming Follow-ups", value: upcoming, sub: "Next 7 days", dot: "#6172F3", fg: "#131C2E" },
    { label: "Completed Today", value: completedToday, sub: "Calls finished", dot: "#17B26A", fg: "#067647" },
    { label: "Missed Follow-ups", value: overdue, sub: "Needs attention", dot: "#F04438", fg: "#B42318" },
    { label: "Active Clients", value: active, sub: "Open conversations", dot: "#15B79E", fg: "#131C2E" },
  ];

  const distOrder = ALL_STATUSES.filter((k) => clients.some((c) => c.status === k));
  const maxDist = Math.max(...distOrder.map((k) => clients.filter((c) => c.status === k).length), 1);
  const statusDist = distOrder.map((k) => {
    const count = clients.filter((c) => c.status === k).length;
    return { label: k, count, pct: Math.round((count / maxDist) * 100), color: STATUS_META[k].bar };
  });

  // Monthly follow-up activity — computed from the activity log
  const now = new Date();
  const monthlyBuckets: { label: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyBuckets.push({ label: MONTH_LABELS[d.getMonth()], count: 0 });
  }
  const dailyBuckets = DAY_LABELS.map((label) => ({ label, count: 0 }));
  for (const c of clients) {
    for (const a of c.activities) {
      const d = new Date(a.created_at);
      const mIdx = 5 - ((now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth()));
      if (mIdx >= 0 && mIdx < 6 && (a.type === "call" || a.type === "fu" || a.type === "rem")) {
        monthlyBuckets[mIdx].count++;
      }
      const off = dayOff(a.created_at.slice(0, 10));
      if (off !== null && off <= 0 && off > -7) {
        dailyBuckets[(d.getDay() + 6) % 7].count++;
      }
    }
  }
  const mMax = Math.max(...monthlyBuckets.map((m) => m.count), 1);
  const monthly = monthlyBuckets.map((m, i) => ({
    ...m,
    h: Math.max(m.count === 0 ? 2 : 8, Math.round((m.count / mMax) * 100)),
    color: i === monthlyBuckets.length - 1 ? "#2A62F6" : "#BFD3FB",
  }));
  const dMax = Math.max(...dailyBuckets.map((d) => d.count), 1);
  const todayDow = (now.getDay() + 6) % 7;
  const daily = dailyBuckets.map((d, i) => ({
    ...d,
    h: Math.max(d.count === 0 ? 2 : 8, Math.round((d.count / dMax) * 100)),
    color: i === todayDow ? "#2A62F6" : "#BFD3FB",
  }));

  const piMax = Math.max(
    ...products.map((p) => clients.filter((c) => c.client_products.some((x) => x.product_id === p.id)).length),
    1
  );
  const prodInterest = products
    .map((p) => {
      const count = clients.filter((c) => c.client_products.some((x) => x.product_id === p.id)).length;
      return { name: p.name, count, pct: Math.round((count / piMax) * 100) };
    })
    .sort((a, b) => b.count - a.count);

  const cardTitle = s("font-size:14.5px;font-weight:700");
  const panel = s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:20px");

  return (
    <div data-screen-label="Dashboard" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:18px;animation:ctFadeIn .25s ease")}>
      <div style={s("display:grid;grid-template-columns:repeat(6,1fr);gap:12px")}>
        {dashCards.map((c) => (
          <div key={c.label} style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
            <div style={s("display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:#5F6C85")}>
              <span style={{ ...s("width:8px;height:8px;border-radius:3px"), background: c.dot }} />
              {c.label}
            </div>
            <div style={{ ...s("font-size:26px;font-weight:700;letter-spacing:-0.5px;margin-top:8px"), color: c.fg }}>{c.value}</div>
            <div style={s("font-size:11.5px;color:#98A2B8;margin-top:3px")}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={s("display:grid;grid-template-columns:1fr 1fr;gap:16px")}>
        {/* Status distribution */}
        <div style={panel}>
          <div style={{ ...cardTitle, marginBottom: 16 }}>Client Status Distribution</div>
          <div style={s("display:flex;flex-direction:column;gap:11px")}>
            {statusDist.map((x) => (
              <div key={x.label} style={s("display:grid;grid-template-columns:150px 1fr 28px;align-items:center;gap:12px")}>
                <div style={s("font-size:12.5px;font-weight:600;color:#43506A")}>{x.label}</div>
                <div style={s("height:8px;background:#F1F4F9;border-radius:999px;overflow:hidden")}>
                  <div style={{ ...s("height:100%;border-radius:999px"), width: x.pct + "%", background: x.color }} />
                </div>
                <div style={s("font-size:12.5px;font-weight:700;text-align:right")}>{x.count}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Monthly follow-ups */}
        <div style={{ ...panel, display: "flex", flexDirection: "column" }}>
          <div style={cardTitle}>Monthly Follow-ups</div>
          <div style={s("flex:1;display:flex;align-items:flex-end;gap:14px;margin-top:16px;min-height:150px")}>
            {monthly.map((m) => (
              <div key={m.label} style={s("flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end")}>
                <div style={s("font-size:11.5px;font-weight:700;color:#43506A")}>{m.count}</div>
                <div style={{ ...s("width:100%;max-width:44px;border-radius:7px 7px 3px 3px"), background: m.color, height: m.h + "%" }} />
                <div style={s("font-size:11.5px;color:#98A2B8;font-weight:600")}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Product interest */}
        <div style={panel}>
          <div style={{ ...cardTitle, marginBottom: 16 }}>Product Interest</div>
          <div style={s("display:flex;flex-direction:column;gap:11px")}>
            {prodInterest.map((p) => (
              <div key={p.name} style={s("display:grid;grid-template-columns:170px 1fr 28px;align-items:center;gap:12px")}>
                <div style={s("font-size:12.5px;font-weight:600;color:#43506A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>{p.name}</div>
                <div style={s("height:8px;background:#F1F4F9;border-radius:999px;overflow:hidden")}>
                  <div style={{ ...s("height:100%;border-radius:999px;background:#2A62F6"), width: p.pct + "%" }} />
                </div>
                <div style={s("font-size:12.5px;font-weight:700;text-align:right")}>{p.count}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Daily activity */}
        <div style={{ ...panel, display: "flex", flexDirection: "column" }}>
          <div style={cardTitle}>
            Daily Activity <span style={s("font-weight:600;font-size:12px;color:#98A2B8")}>— this week</span>
          </div>
          <div style={s("flex:1;display:flex;align-items:flex-end;gap:14px;margin-top:16px;min-height:150px")}>
            {daily.map((d) => (
              <div key={d.label} style={s("flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end")}>
                <div style={s("font-size:11.5px;font-weight:700;color:#43506A")}>{d.count}</div>
                <div style={{ ...s("width:100%;max-width:36px;border-radius:7px 7px 3px 3px"), background: d.color, height: d.h + "%" }} />
                <div style={s("font-size:11.5px;color:#98A2B8;font-weight:600")}>{d.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
