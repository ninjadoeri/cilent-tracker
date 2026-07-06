"use client";

import { useEffect, useState } from "react";
import { useStore } from "../store";
import {
  BellIcon, DownloadIcon, EditIcon, EyeIcon, FilterIcon, PhoneIcon,
  ChevronLeftIcon, ChevronRightIcon, SearchIcon, SortIcon, TrashIcon,
} from "../icons";
import {
  s, STATUS_META, ALL_STATUSES, IN_PROGRESS, avatarColor, initials,
  matchesCard, dayOff, relOff, fmtOff, fmtTime,
} from "@/lib/meta";
import type { Client } from "@/lib/types";

const PER_PAGE = 8;
const th = (extra = "") =>
  s("padding:10px 8px;font-size:11.5px;font-weight:700;color:#5F6C85;text-transform:uppercase;letter-spacing:0.4px" + extra);
const GRID = "1.5fr 1.05fr 0.85fr 1.15fr 1.15fr 1.05fr 0.75fr 0.9fr 96px";

const SORT_LABELS: Record<string, string> = { fu: "Next Follow-up", name: "Name", last: "Last Contacted" };

export default function ClientsPage() {
  const store = useStore();
  const { clients, products, q, setQ, selId, setSelId, openEdit, deleteClient, loading } = store;
  const [filter, setFilter] = useState("all");
  const [card, setCard] = useState<string | null>(null);
  const [sort, setSort] = useState<"fu" | "name" | "last">("fu");
  const [page, setPage] = useState(1);

  // Deep link from push notifications: /clients?client=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("client");
    if (id) setSelId(id);
  }, [setSelId]);

  const catName = (pid: string) => products.find((p) => p.id === pid)?.name ?? pid;

  const counts = {
    total: clients.length,
    needFU: clients.filter((c) => matchesCard(c, "needFU")).length,
    today: clients.filter((c) => dayOff(c.followup_date) === 0).length,
    interested: clients.filter((c) => c.status === "Interested").length,
    inProgress: clients.filter((c) => IN_PROGRESS.includes(c.status)).length,
    completed: clients.filter((c) => c.status === "Completed").length,
  };

  const query = q.trim().toLowerCase();
  let list = clients.filter((c) => {
    if (query) {
      const hay = (
        c.name + " " + c.phone.replace(/\s/g, "") + " " + c.phone + " " +
        c.client_products.map((p) => p.product_id + " " + catName(p.product_id)).join(" ")
      ).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (filter !== "all" && c.status !== filter) return false;
    if (card && !matchesCard(c, card)) return false;
    return true;
  });
  list = [...list].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "last") {
      const av = a.last_contacted ? dayOff(a.last_contacted)! : -999;
      const bv = b.last_contacted ? dayOff(b.last_contacted)! : -999;
      return bv - av;
    }
    const av = a.followup_date ? dayOff(a.followup_date)! : 999;
    const bv = b.followup_date ? dayOff(b.followup_date)! : 999;
    return av - bv;
  });

  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const curPage = Math.min(page, totalPages);
  const paged = list.slice((curPage - 1) * PER_PAGE, curPage * PER_PAGE);

  const cardDefs: [string, string, number, string, string][] = [
    ["total", "Total Clients", counts.total, "#2A62F6", "#131C2E"],
    ["needFU", "Need Follow-up", counts.needFU, "#F79009", "#B54708"],
    ["today", "Today's Follow-ups", counts.today, "#2A62F6", "#2A62F6"],
    ["interested", "Interested", counts.interested, "#17B26A", "#067647"],
    ["inProgress", "In Progress", counts.inProgress, "#7A5AF8", "#6941C6"],
    ["completed", "Completed", counts.completed, "#15B79E", "#0E9384"],
  ];

  function exportCsv() {
    const rows = [["Client Name", "Phone", "Product IDs", "Product Names", "Status", "Next Follow-up", "Time", "Reminder", "Last Contacted"]];
    for (const c of list) {
      rows.push([
        c.name, c.phone,
        c.client_products.map((p) => p.product_id).join("; "),
        c.client_products.map((p) => catName(p.product_id)).join("; "),
        c.status,
        c.followup_date ? fmtOff(dayOff(c.followup_date)) : "",
        c.followup_time ? fmtTime(c.followup_time) : "",
        c.reminder_on ? "On" : "Off",
        c.last_contacted ? fmtOff(dayOff(c.last_contacted)) : "—",
      ]);
    }
    const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "clients.csv";
    a.click();
    store.showToast("Exported " + list.length + " clients to CSV");
  }

  const fuInfo = (c: Client) => {
    const off = dayOff(c.followup_date);
    return {
      date: c.followup_date ? relOff(off) : "—",
      time: c.followup_time ? fmtTime(c.followup_time) : "",
      color: off !== null && off < 0 ? "#D92D20" : off === 0 ? "#B54708" : "#1B2540",
    };
  };

  return (
    <div data-screen-label="Clients" style={s("padding:22px 24px 32px;display:flex;flex-direction:column;gap:18px")}>
      {/* Summary cards */}
      <div style={s("display:grid;grid-template-columns:repeat(6,1fr);gap:12px")}>
        {cardDefs.map(([key, label, value, dot, fg]) => (
          <div
            key={key}
            onClick={() => { setCard(card === key ? null : key); setPage(1); }}
            className="hover:!shadow-[0_4px_14px_rgba(23,37,84,0.08)] hover:!-translate-y-px"
            style={{
              ...s("background:#fff;border-radius:12px;padding:14px 16px;cursor:pointer;transition:all .15s"),
              border: "1px solid " + (card === key ? "#2A62F6" : "#E7EBF3"),
            }}
          >
            <div style={s("display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:#5F6C85")}>
              <span style={{ ...s("width:8px;height:8px;border-radius:3px"), background: dot }} />
              {label}
            </div>
            <div style={{ ...s("font-size:24px;font-weight:700;letter-spacing:-0.5px;margin-top:6px"), color: fg }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;overflow:hidden")}>
        {/* toolbar */}
        <div style={s("display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #EEF1F7")}>
          <div style={s("font-size:15px;font-weight:700")}>Clients</div>
          <div style={s("font-size:12.5px;font-weight:600;color:#5F6C85;background:#F1F5FD;border-radius:999px;padding:3px 10px")}>{list.length}</div>
          <div style={{ flex: 1 }} />
          <div style={s("display:flex;align-items:center;gap:8px")}>
            <div style={s("display:flex;align-items:center;gap:6px;border:1px solid #DDE3EE;border-radius:9px;padding:0 10px;height:34px;background:#fff")}>
              <FilterIcon />
              <select
                value={filter}
                onChange={(e) => { setFilter(e.target.value); setPage(1); }}
                style={s("border:none;outline:none;font-size:13px;font-weight:600;color:#43506A;background:transparent;cursor:pointer;max-width:170px")}
              >
                <option value="all">All statuses</option>
                {ALL_STATUSES.map((x) => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setSort(sort === "fu" ? "name" : sort === "name" ? "last" : "fu")}
              className="hover:!bg-[#F1F5FD]"
              style={s("display:flex;align-items:center;gap:6px;border:1px solid #DDE3EE;border-radius:9px;height:34px;padding:0 12px;background:#fff;font-size:13px;font-weight:600;color:#43506A;cursor:pointer")}
            >
              <SortIcon />Sort: {SORT_LABELS[sort]}
            </button>
            <button
              onClick={exportCsv}
              className="hover:!bg-[#F1F5FD]"
              style={s("display:flex;align-items:center;gap:6px;border:1px solid #DDE3EE;border-radius:9px;height:34px;padding:0 12px;background:#fff;font-size:13px;font-weight:600;color:#43506A;cursor:pointer")}
            >
              <DownloadIcon />Export
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 1060 }}>
            {/* header row */}
            <div style={{ ...s("padding:0 16px;background:#FAFBFE;border-bottom:1px solid #EEF1F7;display:grid"), gridTemplateColumns: GRID }}>
              <div style={th(";padding-left:0")}>Client Name</div>
              <div style={th()}>Phone</div>
              <div style={th()}>Product ID(s)</div>
              <div style={th()}>Product Name(s)</div>
              <div style={th()}>Status</div>
              <div style={th()}>Next Follow-up</div>
              <div style={th()}>Reminder</div>
              <div style={th()}>Last Contacted</div>
              <div style={th(";padding-right:0")}>Actions</div>
            </div>

            {/* rows */}
            {paged.map((c) => {
              const st = STATUS_META[c.status];
              const fu = fuInfo(c);
              return (
                <div
                  key={c.id}
                  onClick={() => setSelId(c.id)}
                  className="hover:!bg-[#F6F9FF]"
                  style={{
                    ...s("align-items:center;padding:0 16px;border-bottom:1px solid #EEF1F7;cursor:pointer;transition:background .12s;display:grid"),
                    gridTemplateColumns: GRID,
                    background: selId === c.id ? "#F1F5FD" : "transparent",
                  }}
                >
                  <div style={s("display:flex;align-items:center;gap:10px;padding:13px 8px 13px 0")}>
                    <div style={{ ...s("width:32px;height:32px;border-radius:50%;flex-shrink:0;font-size:11.5px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#fff"), background: avatarColor(c.name) }}>
                      {initials(c.name)}
                    </div>
                    <div style={s("font-size:13.5px;font-weight:600;color:#1B2540")}>{c.name}</div>
                  </div>
                  <div style={s("padding:8px;font-size:13px;color:#43506A;display:flex;align-items:center;gap:6px")}>
                    <PhoneIcon />{c.phone}
                  </div>
                  <div style={s("padding:8px;display:flex;flex-wrap:wrap;gap:4px")}>
                    {c.client_products.map((p) => (
                      <span key={p.id} style={s("font-size:11px;font-weight:700;color:#2A62F6;background:#EAF0FE;border-radius:6px;padding:2.5px 7px")}>{p.product_id}</span>
                    ))}
                  </div>
                  <div style={s("padding:8px;font-size:12.5px;color:#43506A;line-height:1.45")}>
                    {c.client_products.map((p) => catName(p.product_id)).join(", ")}
                  </div>
                  <div style={s("padding:8px")}>
                    <span style={{ ...s("font-size:12px;font-weight:600;border-radius:999px;padding:4px 11px;white-space:nowrap"), background: st.bg, color: st.fg }}>{c.status}</span>
                  </div>
                  <div style={s("padding:8px;font-size:12.5px;color:#1B2540")}>
                    <div style={{ ...s("font-weight:600"), color: fu.color }}>{fu.date}</div>
                    <div style={s("color:#98A2B8;font-size:11.5px;margin-top:1px")}>{fu.time}</div>
                  </div>
                  <div style={{ ...s("padding:8px;display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600"), color: c.reminder_on ? "#2A62F6" : "#98A2B8" }}>
                    <BellIcon size={13} />
                    {c.reminder_on ? (c.followup_time ? fmtTime(c.followup_time) : "On") : "Off"}
                  </div>
                  <div style={s("padding:8px;font-size:12.5px;color:#43506A")}>{relOff(dayOff(c.last_contacted))}</div>
                  <div style={s("padding:8px 0 8px 8px;display:flex;gap:4px")}>
                    <button title="View" onClick={() => setSelId(c.id)} className="hover:!bg-[#EAF0FE] hover:!text-[#2A62F6]" style={s("width:28px;height:28px;border:none;border-radius:7px;background:transparent;color:#98A2B8;cursor:pointer;display:flex;align-items:center;justify-content:center")}>
                      <EyeIcon />
                    </button>
                    <button title="Edit" onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="hover:!bg-[#EAF0FE] hover:!text-[#2A62F6]" style={s("width:28px;height:28px;border:none;border-radius:7px;background:transparent;color:#98A2B8;cursor:pointer;display:flex;align-items:center;justify-content:center")}>
                      <EditIcon />
                    </button>
                    <button title="Delete" onClick={(e) => { e.stopPropagation(); deleteClient(c.id); }} className="hover:!bg-[#FEF0EF] hover:!text-[#D92D20]" style={s("width:28px;height:28px;border:none;border-radius:7px;background:transparent;color:#98A2B8;cursor:pointer;display:flex;align-items:center;justify-content:center")}>
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* empty state */}
            {paged.length === 0 && (
              <div style={s("display:flex;flex-direction:column;align-items:center;gap:12px;padding:64px 20px")}>
                <div style={s("width:54px;height:54px;border-radius:16px;background:#F1F5FD;display:flex;align-items:center;justify-content:center")}>
                  <SearchIcon size={24} stroke="#8FA8DE" strokeWidth={1.8} />
                </div>
                <div style={s("font-size:15px;font-weight:700")}>{loading ? "Loading clients…" : "No clients match"}</div>
                <div style={s("font-size:13px;color:#5F6C85;max-width:280px;text-align:center;line-height:1.5")}>
                  {loading ? "Fetching your data from Supabase." : "Try a different search or clear the active filters to see all clients."}
                </div>
                {!loading && (
                  <button
                    onClick={() => { setQ(""); setFilter("all"); setCard(null); setPage(1); }}
                    className="hover:!bg-[#F1F5FD]"
                    style={s("border:1px solid #DDE3EE;background:#fff;border-radius:9px;padding:8px 16px;font-size:13px;font-weight:600;color:#2A62F6;cursor:pointer")}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* pagination */}
        {paged.length > 0 && (
          <div style={s("display:flex;align-items:center;justify-content:space-between;padding:12px 16px")}>
            <div style={s("font-size:12.5px;color:#5F6C85")}>
              Showing {(curPage - 1) * PER_PAGE + 1}–{Math.min(curPage * PER_PAGE, list.length)} of {list.length} clients
            </div>
            <div style={s("display:flex;align-items:center;gap:5px")}>
              <button onClick={() => setPage(Math.max(1, curPage - 1))} className="hover:!bg-[#F1F5FD]" style={s("width:30px;height:30px;border:1px solid #DDE3EE;border-radius:8px;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#43506A")}>
                <ChevronLeftIcon />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  style={{
                    ...s("min-width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600"),
                    border: "1px solid " + (n === curPage ? "#2A62F6" : "#DDE3EE"),
                    background: n === curPage ? "#2A62F6" : "#fff",
                    color: n === curPage ? "#fff" : "#43506A",
                  }}
                >
                  {n}
                </button>
              ))}
              <button onClick={() => setPage(Math.min(totalPages, curPage + 1))} className="hover:!bg-[#F1F5FD]" style={s("width:30px;height:30px;border:1px solid #DDE3EE;border-radius:8px;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#43506A")}>
                <ChevronRightIcon />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
