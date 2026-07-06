"use client";

import { Fragment } from "react";
import { useStore } from "../store";
import { s, STATUS_META, ALL_STATUSES } from "@/lib/meta";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ReportsPage() {
  const { clients, products } = useStore();

  // ---- stats -------------------------------------------------------
  const withFu = clients.filter((c) => c.followup_date);
  const overdue = withFu.filter((c) => {
    const d = new Date(c.followup_date + "T00:00:00");
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return d < t && c.status !== "Completed" && c.status !== "Not Interested";
  }).length;
  const completionRate =
    withFu.length + overdue === 0 ? 100 : Math.round(((withFu.length - overdue) / Math.max(withFu.length, 1)) * 100);
  const completed = clients.filter((c) => c.status === "Completed").length;

  const reportStats = [
    { label: "Follow-up Completion Rate", value: completionRate + "%", trend: overdue === 0 ? "All follow-ups on track" : overdue + " overdue", trendColor: overdue === 0 ? "#067647" : "#B42318" },
    { label: "Active Clients", value: clients.filter((c) => c.status !== "Completed" && c.status !== "Not Interested").length, trend: "Open conversations", trendColor: "#067647" },
    { label: "Total Conversions", value: completed, trend: "Marked Completed", trendColor: "#067647" },
  ];

  // ---- interested vs purchased, month-wise --------------------------
  const now = new Date();
  const buckets: { label: string; i: number; p: number }[] = [];
  for (let idx = 5; idx >= 0; idx--) {
    const d = new Date(now.getFullYear(), now.getMonth() - idx, 1);
    buckets.push({ label: MONTH_LABELS[d.getMonth()], i: 0, p: 0 });
  }
  const monthIdx = (iso: string) => {
    const d = new Date(iso);
    return 5 - ((now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth()));
  };
  for (const c of clients) {
    const ci = monthIdx(c.created_at);
    if (ci >= 0 && ci < 6) buckets[ci].i++;
    if (c.status === "Completed") {
      const done = c.activities.find((a) => a.type === "status" && a.label.includes("Completed"));
      const pi = monthIdx(done ? done.created_at : c.created_at);
      if (pi >= 0 && pi < 6) buckets[pi].p++;
    }
  }
  const cMax = Math.max(...buckets.map((m) => m.i), 1);
  const convMonthly = buckets.map((m) => ({
    ...m,
    ih: Math.max(4, Math.round((m.i / cMax) * 100)),
    ph: Math.max(4, Math.round((m.p / cMax) * 100)),
    rate: m.i === 0 ? "0%" : Math.round((m.p / m.i) * 100) + "%",
  }));

  // ---- interested vs purchased, by product --------------------------
  const cpMax = Math.max(
    ...products.map((pr) => clients.filter((c) => c.client_products.some((x) => x.product_id === pr.id)).length),
    1
  );
  const convByProduct = products
    .map((pr) => {
      const i = clients.filter((c) => c.client_products.some((x) => x.product_id === pr.id)).length;
      const p = clients.filter((c) => c.status === "Completed" && c.client_products.some((x) => x.product_id === pr.id)).length;
      return { name: pr.name, i, p, ipct: Math.round((i / cpMax) * 100), ppct: Math.round((p / cpMax) * 100) };
    })
    .sort((a, b) => b.i - a.i);

  // ---- status breakdown ---------------------------------------------
  const distOrder = ALL_STATUSES.filter((k) => clients.some((c) => c.status === k));
  const maxDist = Math.max(...distOrder.map((k) => clients.filter((c) => c.status === k).length), 1);
  const statusDist = distOrder.map((k) => {
    const count = clients.filter((c) => c.status === k).length;
    return { label: k, count, pct: Math.round((count / maxDist) * 100), color: STATUS_META[k].bar };
  });

  // ---- follow-ups completed by month (from activity log) -------------
  const fuBuckets = buckets.map((b) => ({ label: b.label, count: 0 }));
  for (const c of clients) {
    for (const a of c.activities) {
      if (a.type !== "call" && a.type !== "fu" && a.type !== "rem") continue;
      const bi = monthIdx(a.created_at);
      if (bi >= 0 && bi < 6) fuBuckets[bi].count++;
    }
  }
  const fMax = Math.max(...fuBuckets.map((m) => m.count), 1);
  const monthly = fuBuckets.map((m, i) => ({
    ...m,
    h: Math.max(m.count === 0 ? 2 : 8, Math.round((m.count / fMax) * 100)),
    color: i === fuBuckets.length - 1 ? "#2A62F6" : "#BFD3FB",
  }));

  const panel = s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:20px");

  return (
    <div data-screen-label="Reports" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:16px;animation:ctFadeIn .25s ease")}>
      <div style={s("display:grid;grid-template-columns:repeat(3,1fr);gap:12px")}>
        {reportStats.map((x) => (
          <div key={x.label} style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;padding:18px")}>
            <div style={s("font-size:12.5px;font-weight:600;color:#5F6C85")}>{x.label}</div>
            <div style={s("font-size:28px;font-weight:700;letter-spacing:-0.6px;margin-top:6px")}>{x.value}</div>
            <div style={{ ...s("font-size:12px;margin-top:4px;font-weight:600"), color: x.trendColor }}>{x.trend}</div>
          </div>
        ))}
      </div>

      {/* Interested vs Purchased — month wise */}
      <div style={panel}>
        <div style={s("display:flex;align-items:center;justify-content:space-between;margin-bottom:4px")}>
          <div style={s("font-size:14.5px;font-weight:700")}>
            Interested vs Purchased <span style={s("font-weight:600;font-size:12px;color:#98A2B8")}>— month wise</span>
          </div>
          <div style={s("display:flex;align-items:center;gap:16px;font-size:12px;font-weight:600;color:#43506A")}>
            <span style={s("display:flex;align-items:center;gap:6px")}><span style={s("width:10px;height:10px;border-radius:3px;background:#2A62F6")} />Interested</span>
            <span style={s("display:flex;align-items:center;gap:6px")}><span style={s("width:10px;height:10px;border-radius:3px;background:#17B26A")} />Purchased</span>
          </div>
        </div>
        <div style={s("display:flex;align-items:flex-end;gap:22px;margin-top:14px;height:190px")}>
          {convMonthly.map((m) => (
            <div key={m.label} style={s("flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;height:100%;justify-content:flex-end")}>
              <div style={s("font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:#ECFDF3;color:#067647")}>{m.rate}</div>
              <div style={s("display:flex;align-items:flex-end;gap:5px;width:100%;max-width:76px;flex:1")}>
                <div style={s("flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:4px")}>
                  <div style={s("font-size:11px;font-weight:700;color:#2A62F6;text-align:center")}>{m.i}</div>
                  <div style={{ ...s("width:100%;border-radius:6px 6px 3px 3px;background:#2A62F6"), height: m.ih + "%" }} />
                </div>
                <div style={s("flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:4px")}>
                  <div style={s("font-size:11px;font-weight:700;color:#067647;text-align:center")}>{m.p}</div>
                  <div style={{ ...s("width:100%;border-radius:6px 6px 3px 3px;background:#17B26A"), height: m.ph + "%" }} />
                </div>
              </div>
              <div style={s("font-size:11.5px;color:#98A2B8;font-weight:600")}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interested vs Purchased — by product */}
      <div style={panel}>
        <div style={s("font-size:14.5px;font-weight:700;margin-bottom:16px")}>
          Interested vs Purchased <span style={s("font-weight:600;font-size:12px;color:#98A2B8")}>— by product</span>
        </div>
        <div style={s("display:grid;grid-template-columns:170px 1fr 130px;align-items:center;gap:12px;row-gap:13px")}>
          {convByProduct.map((p) => (
            <Fragment key={p.name}>
              <div style={s("font-size:12.5px;font-weight:600;color:#43506A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>{p.name}</div>
              <div style={s("display:flex;flex-direction:column;gap:4px")}>
                <div style={s("height:8px;background:#F1F4F9;border-radius:999px;overflow:hidden")}>
                  <div style={{ ...s("height:100%;border-radius:999px;background:#2A62F6"), width: p.ipct + "%" }} />
                </div>
                <div style={s("height:8px;background:#F1F4F9;border-radius:999px;overflow:hidden")}>
                  <div style={{ ...s("height:100%;border-radius:999px;background:#17B26A"), width: p.ppct + "%" }} />
                </div>
              </div>
              <div style={s("font-size:12px;font-weight:700;text-align:right;color:#43506A")}>
                {p.i} interested · <span style={s("color:#067647")}>{p.p} bought</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      <div style={s("display:grid;grid-template-columns:1fr 1fr;gap:16px")}>
        <div style={panel}>
          <div style={s("font-size:14.5px;font-weight:700;margin-bottom:16px")}>Status Breakdown</div>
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
        <div style={{ ...panel, display: "flex", flexDirection: "column" }}>
          <div style={s("font-size:14.5px;font-weight:700")}>Follow-ups Completed by Month</div>
          <div style={s("flex:1;display:flex;align-items:flex-end;gap:14px;margin-top:16px;min-height:160px")}>
            {monthly.map((m) => (
              <div key={m.label} style={s("flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end")}>
                <div style={s("font-size:11.5px;font-weight:700;color:#43506A")}>{m.count}</div>
                <div style={{ ...s("width:100%;max-width:44px;border-radius:7px 7px 3px 3px"), background: m.color, height: m.h + "%" }} />
                <div style={s("font-size:11.5px;color:#98A2B8;font-weight:600")}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
