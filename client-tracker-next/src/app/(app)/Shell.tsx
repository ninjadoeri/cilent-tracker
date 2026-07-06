"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./store";
import {
  BellIcon, BoxIcon, CalendarIcon, ChartIcon, CheckIcon, ChevronDownIcon,
  HomeIcon, PlusIcon, SearchIcon, SlidersIcon, UsersIcon,
} from "./icons";
import { s, IN_PROGRESS, matchesCard, dayOff } from "@/lib/meta";
import { ClientDetailPanel } from "./ClientDetailPanel";
import { ClientFormModal } from "./ClientFormModal";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { href: "/clients", label: "Clients", icon: UsersIcon },
  { href: "/products", label: "Products", icon: BoxIcon },
  { href: "/follow-ups", label: "Follow Ups", icon: CalendarIcon },
  { href: "/reminders", label: "Reminders", icon: BellIcon },
  { href: "/reports", label: "Reports", icon: ChartIcon },
  { href: "/settings", label: "Settings", icon: SlidersIcon },
];

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/clients": "Clients",
  "/products": "Products",
  "/follow-ups": "Follow Ups",
  "/reminders": "Reminders",
  "/reports": "Reports",
  "/settings": "Settings",
};

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const store = useStore();
  const { clients, q, setQ, openAdd, toast, signOut } = store;
  const [userMenu, setUserMenu] = useState(false);

  const counts = {
    total: clients.length,
    needFU: clients.filter((c) => matchesCard(c, "needFU")).length,
    today: clients.filter((c) => dayOff(c.followup_date) === 0).length,
    interested: clients.filter((c) => c.status === "Interested").length,
    inProgress: clients.filter((c) => IN_PROGRESS.includes(c.status)).length,
  };
  const notifCount = clients.filter((c) => c.reminder_on && c.followup_date).length;

  return (
    <div style={s("display:flex;width:100%;height:100vh;overflow:hidden;font-family:'Instrument Sans',sans-serif;background:#F5F7FB;color:#131C2E")}>
      {/* ============ SIDEBAR ============ */}
      <aside style={s("width:232px;flex-shrink:0;background:#FFFFFF;border-right:1px solid #E7EBF3;display:flex;flex-direction:column")}>
        <div style={s("display:flex;align-items:center;gap:10px;padding:18px 20px 16px")}>
          <div style={s("width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#2A62F6,#5B8CFF);display:flex;align-items:center;justify-content:center;flex-shrink:0")}>
            <UsersIcon size={17} stroke="#fff" strokeWidth={2.2} />
          </div>
          <div style={s("font-size:16.5px;font-weight:700;letter-spacing:-0.2px")}>Client Tracker</div>
        </div>

        <nav style={s("display:flex;flex-direction:column;gap:2px;padding:6px 10px")}>
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={active ? "" : "hover:!bg-[#F1F5FD]"}
                style={{
                  ...s("display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:9px;cursor:pointer;font-size:13.5px;font-weight:600;text-decoration:none"),
                  background: active ? "#EAF0FE" : "transparent",
                  color: active ? "#2A62F6" : "#43506A",
                }}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div style={{ flex: 1 }} />

        <div style={s("margin:14px;padding:14px 16px;border:1px solid #E7EBF3;border-radius:12px;background:#FAFBFE")}>
          <div style={s("font-size:13px;font-weight:700;margin-bottom:10px")}>Today&apos;s Summary</div>
          <div style={s("display:flex;flex-direction:column;gap:7px")}>
            <div style={s("display:flex;justify-content:space-between;font-size:12.5px")}>
              <span style={s("color:#B54708;font-weight:600")}>Need Follow-up</span>
              <span style={s("font-weight:700;color:#B54708")}>{counts.needFU}</span>
            </div>
            <div style={s("display:flex;justify-content:space-between;font-size:12.5px")}>
              <span style={s("color:#2A62F6;font-weight:600")}>Today&apos;s Follow-ups</span>
              <span style={s("font-weight:700;color:#2A62F6")}>{counts.today}</span>
            </div>
            <div style={s("display:flex;justify-content:space-between;font-size:12.5px")}>
              <span style={s("color:#067647;font-weight:600")}>Interested</span>
              <span style={s("font-weight:700;color:#067647")}>{counts.interested}</span>
            </div>
            <div style={s("display:flex;justify-content:space-between;font-size:12.5px")}>
              <span style={s("color:#6941C6;font-weight:600")}>In Progress</span>
              <span style={s("font-weight:700;color:#6941C6")}>{counts.inProgress}</span>
            </div>
            <div style={s("display:flex;justify-content:space-between;font-size:12.5px;border-top:1px solid #E7EBF3;padding-top:7px")}>
              <span style={s("color:#5F6C85;font-weight:600")}>Total Clients</span>
              <span style={s("font-weight:700")}>{counts.total}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ============ MAIN COLUMN ============ */}
      <div style={s("flex:1;display:flex;flex-direction:column;min-width:0")}>
        <header style={s("height:64px;flex-shrink:0;background:#FFFFFF;border-bottom:1px solid #E7EBF3;display:flex;align-items:center;gap:16px;padding:0 24px;position:sticky;top:0;z-index:20")}>
          <div style={s("font-size:17px;font-weight:700;letter-spacing:-0.2px;min-width:120px")}>
            {TITLES[pathname] ?? "Clients"}
          </div>
          <div style={s("flex:1;display:flex;justify-content:center")}>
            <div style={s("position:relative;width:min(460px,100%)")}>
              <span style={s("position:absolute;left:13px;top:50%;transform:translateY(-50%);display:flex")}>
                <SearchIcon />
              </span>
              <input
                className="ct-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by client name, phone or product ID…"
                style={s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:10px;padding:0 14px 0 38px;font-size:13.5px;color:#131C2E;background:#F8FAFD;outline:none")}
              />
            </div>
          </div>
          <div style={s("display:flex;align-items:center;gap:12px")}>
            <button
              onClick={openAdd}
              className="hover:!bg-[#1D50DC]"
              style={s("display:flex;align-items:center;gap:7px;background:#2A62F6;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s")}
            >
              <PlusIcon />
              Add Client
            </button>
            <div
              onClick={() => router.push("/reminders")}
              className="hover:!bg-[#F1F5FD]"
              style={s("position:relative;width:38px;height:38px;border-radius:10px;border:1px solid #E7EBF3;display:flex;align-items:center;justify-content:center;cursor:pointer;background:#fff")}
            >
              <BellIcon size={17} stroke="#43506A" />
              <div style={s("position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;border-radius:999px;background:#E5484D;color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px;border:2px solid #fff")}>
                {notifCount}
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <div
                onClick={() => setUserMenu((v) => !v)}
                className="hover:!bg-[#F1F5FD]"
                style={s("display:flex;align-items:center;gap:9px;padding:5px 10px 5px 5px;border-radius:10px;cursor:pointer")}
              >
                <div style={s("width:30px;height:30px;border-radius:50%;background:#EAF0FE;color:#2A62F6;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center")}>AD</div>
                <div style={s("font-size:13.5px;font-weight:600")}>Admin</div>
                <ChevronDownIcon />
              </div>
              {userMenu && (
                <div style={s("position:absolute;top:46px;right:0;background:#fff;border:1px solid #E7EBF3;border-radius:10px;box-shadow:0 10px 30px rgba(23,37,84,0.12);padding:6px;min-width:150px;z-index:50")}>
                  <button
                    onClick={signOut}
                    className="hover:!bg-[#F1F5FD]"
                    style={s("width:100%;text-align:left;border:none;background:transparent;border-radius:7px;padding:8px 11px;font-size:13px;font-weight:600;color:#43506A;cursor:pointer")}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main style={s("flex:1;overflow-y:auto")}>{children}</main>
      </div>

      <ClientDetailPanel />
      <ClientFormModal />

      {/* toast */}
      {toast && (
        <div style={s("position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:80;background:#131C2E;color:#fff;border-radius:10px;padding:11px 18px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(16,24,40,0.3);animation:ctFadeIn .2s ease;display:flex;align-items:center;gap:8px")}>
          <CheckIcon size={15} stroke="#5BE49B" />
          {toast}
        </div>
      )}
    </div>
  );
}
