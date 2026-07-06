"use client";

import { useState } from "react";
import { useStore } from "./store";
import { BellIcon, EditIcon, PlusIcon, WhatsAppIcon, XIcon } from "./icons";
import {
  s, STATUS_META, ALL_STATUSES, avatarColor, initials,
  relOff, dayOff, fmtTime, relDate, fmtTimestampTime,
} from "@/lib/meta";
import type { ClientStatus, ReminderFreq } from "@/lib/types";

const ACT_DOTS: Record<string, string> = {
  add: "#2A62F6", call: "#17B26A", rem: "#F79009",
  prod: "#7A5AF8", status: "#0BA5EC", fu: "#6172F3",
};

export function ClientDetailPanel() {
  const store = useStore();
  const {
    clients, products, selId, setSelId, openEdit, patchClient,
    addNote, addProduct, markContacted, reschedule, completeFollowUp,
  } = store;
  const [noteDraft, setNoteDraft] = useState("");
  const [addingProduct, setAddingProduct] = useState(false);
  const [addingPhone, setAddingPhone] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");

  const c = clients.find((x) => x.id === selId);
  if (!c) return null;

  const st = STATUS_META[c.status];
  const off = dayOff(c.followup_date);
  const fuDate = c.followup_date ? relOff(off) : "Not scheduled";
  const fuTime = c.followup_time ? fmtTime(c.followup_time) : "—";
  const fuColor = off !== null && off <= 0 ? "#B54708" : "#131C2E";
  const remOn = c.reminder_on;
  const addChoices = products.filter(
    (p) => !c.client_products.some((x) => x.product_id === p.id)
  );
  const catName = (pid: string) => products.find((p) => p.id === pid)?.name ?? pid;
  const staff = c.staff || "Priya S";

  return (
    <div
      data-screen-label="Client Details Panel"
      style={s("position:fixed;top:0;right:0;height:100vh;width:440px;background:#fff;border-left:1px solid #E7EBF3;box-shadow:-16px 0 40px rgba(23,37,84,0.10);z-index:40;display:flex;flex-direction:column;animation:ctSlideIn .22s ease")}
    >
      {/* panel header */}
      <div style={s("display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid #EEF1F7;flex-shrink:0")}>
        <div style={{ ...s("width:44px;height:44px;border-radius:50%;font-size:15px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0"), background: avatarColor(c.name) }}>
          {initials(c.name)}
        </div>
        <div style={s("flex:1;min-width:0")}>
          <div style={s("font-size:16px;font-weight:700;letter-spacing:-0.2px")}>{c.name}</div>
          <div style={s("font-size:12.5px;color:#5F6C85;margin-top:1px")}>{c.phone}</div>
        </div>
        <button onClick={() => openEdit(c)} className="hover:!bg-[#F1F5FD]" style={s("display:flex;align-items:center;gap:6px;border:1px solid #DDE3EE;background:#fff;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:600;color:#2A62F6;cursor:pointer")}>
          <EditIcon size={13} />Edit
        </button>
        <button onClick={() => setSelId(null)} className="hover:!bg-[#F1F5FD]" style={s("width:32px;height:32px;border:none;border-radius:8px;background:transparent;color:#5F6C85;cursor:pointer;display:flex;align-items:center;justify-content:center")}>
          <XIcon />
        </button>
      </div>

      <div style={s("flex:1;overflow-y:auto;padding:18px 20px 28px;display:flex;flex-direction:column;gap:16px")}>
        {/* Basic information */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("display:flex;align-items:center;justify-content:space-between;margin-bottom:12px")}>
            <div style={s("font-size:13px;font-weight:700")}>Basic Information</div>
            <a
              href={"https://wa.me/" + c.phone.replace(/\D/g, "")}
              target="_blank"
              rel="noreferrer"
              className="hover:!bg-[#0E8A54]"
              style={s("display:flex;align-items:center;gap:6px;background:#17B26A;color:#fff;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;text-decoration:none")}
            >
              <WhatsAppIcon />WhatsApp
            </a>
          </div>
          <div style={s("display:flex;flex-direction:column;gap:9px")}>
            <div style={s("display:grid;grid-template-columns:96px 1fr;align-items:center;font-size:12.5px")}>
              <span style={s("color:#98A2B8;font-weight:600")}>Phone</span>
              <span style={s("display:flex;align-items:center;gap:8px")}>
                <span style={s("color:#1B2540;font-weight:600")}>{c.phone}</span>
                <button
                  title="Add another number"
                  onClick={() => { setAddingPhone(!addingPhone); setPhoneDraft(""); }}
                  className="hover:!bg-[#2A62F6] hover:!text-white"
                  style={s("width:20px;height:20px;border:1px solid #C9D6F5;border-radius:6px;background:#EAF0FE;color:#2A62F6;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0")}
                >
                  <PlusIcon size={11} strokeWidth={2.8} />
                </button>
              </span>
            </div>
            {c.alt_phones.map((p, i) => (
              <div key={i} style={s("display:grid;grid-template-columns:96px 1fr;align-items:center;font-size:12.5px")}>
                <span style={s("color:#98A2B8;font-weight:600")}>Phone {i + 2}</span>
                <span style={s("display:flex;align-items:center;gap:8px")}>
                  <span style={s("color:#1B2540;font-weight:600")}>{p}</span>
                  <button
                    title="Remove number"
                    onClick={() => patchClient(c.id, { alt_phones: c.alt_phones.filter((_, j) => j !== i) })}
                    className="hover:!bg-[#FEF0EF] hover:!text-[#D92D20]"
                    style={s("width:20px;height:20px;border:none;border-radius:6px;background:transparent;color:#98A2B8;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0")}
                  >
                    <XIcon size={11} strokeWidth={2.6} />
                  </button>
                </span>
              </div>
            ))}
            {addingPhone && (
              <div style={s("display:flex;gap:7px")}>
                <input
                  className="ct-input"
                  value={phoneDraft}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                  placeholder="Enter another number…"
                  style={s("flex:1;height:32px;border:1px solid #DDE3EE;border-radius:8px;padding:0 11px;font-size:12.5px;outline:none")}
                />
                <button
                  onClick={() => {
                    const v = phoneDraft.trim();
                    if (!v) return;
                    patchClient(c.id, { alt_phones: [...c.alt_phones, v] });
                    setAddingPhone(false);
                    setPhoneDraft("");
                    store.showToast("Number added");
                  }}
                  className="hover:!bg-[#1D50DC]"
                  style={s("border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:0 13px;font-size:12px;font-weight:600;cursor:pointer")}
                >
                  Add
                </button>
              </div>
            )}
            <div style={s("display:grid;grid-template-columns:96px 1fr;font-size:12.5px")}>
              <span style={s("color:#98A2B8;font-weight:600")}>Email</span>
              <span style={s("color:#1B2540")}>{c.email || "—"}</span>
            </div>
            <div style={s("display:grid;grid-template-columns:96px 1fr;font-size:12.5px")}>
              <span style={s("color:#98A2B8;font-weight:600")}>Address</span>
              <span style={s("color:#1B2540;line-height:1.5")}>{c.address || "—"}</span>
            </div>
          </div>
        </div>

        {/* Status */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
            <div>
              <div style={s("font-size:13px;font-weight:700;margin-bottom:8px")}>Current Status</div>
              <span style={{ ...s("font-size:12px;font-weight:600;border-radius:999px;padding:5px 12px"), background: st.bg, color: st.fg }}>
                {c.status}
              </span>
            </div>
            <select
              value={c.status}
              onChange={(e) => {
                const v = e.target.value as ClientStatus;
                patchClient(c.id, { status: v, activity: { label: "Status changed to " + v, type: "status" } });
                store.showToast("Status updated");
              }}
              style={s("height:36px;border:1px solid #DDE3EE;border-radius:9px;padding:0 10px;font-size:13px;font-weight:600;color:#43506A;background:#fff;outline:none;cursor:pointer")}
            >
              {ALL_STATUSES.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Products interested */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;overflow:hidden")}>
          <div style={s("display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px")}>
            <div style={s("font-size:13px;font-weight:700")}>Products Interested</div>
            <button onClick={() => setAddingProduct(!addingProduct)} className="hover:!bg-[#1D50DC]" style={s("display:flex;align-items:center;gap:5px;border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:600;cursor:pointer")}>
              <PlusIcon size={12} strokeWidth={2.6} />Add Product
            </button>
          </div>
          {addingProduct && (
            <div style={s("margin:0 16px 10px;border:1px dashed #B9CBF5;border-radius:9px;padding:8px;display:flex;flex-direction:column;gap:4px;background:#F8FAFF")}>
              {addChoices.map((p) => (
                <div
                  key={p.id}
                  onClick={() => { addProduct(c.id, p.id); setAddingProduct(false); }}
                  className="hover:!bg-[#EAF0FE]"
                  style={s("display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:7px;cursor:pointer;font-size:12.5px")}
                >
                  <span style={s("font-size:11px;font-weight:700;color:#2A62F6;background:#EAF0FE;border-radius:6px;padding:2px 7px")}>{p.id}</span>
                  <span style={s("font-weight:600;color:#1B2540")}>{p.name}</span>
                  <span style={s("margin-left:auto;color:#98A2B8")}>{p.price_label}</span>
                </div>
              ))}
            </div>
          )}
          <div style={s("display:grid;grid-template-columns:76px 1.5fr 44px 0.9fr 1fr;padding:0 16px;background:#FAFBFE;border-top:1px solid #EEF1F7;border-bottom:1px solid #EEF1F7")}>
            {["ID", "Product", "Qty", "Interest", "Status"].map((h, i) => (
              <div key={h} style={s("padding:8px 6px" + (i === 0 ? ";padding-left:0" : "") + ";font-size:10.5px;font-weight:700;color:#5F6C85;text-transform:uppercase;letter-spacing:0.4px")}>{h}</div>
            ))}
          </div>
          {c.client_products.map((p) => {
            const pst = STATUS_META[(p.status as ClientStatus)] ?? STATUS_META["Interested"];
            const ifg = p.interest === "High" ? "#067647" : p.interest === "Medium" ? "#B54708" : "#98A2B8";
            return (
              <div key={p.id} style={s("display:grid;grid-template-columns:76px 1.5fr 44px 0.9fr 1fr;align-items:center;padding:0 16px;border-bottom:1px solid #F3F5FA")}>
                <div style={s("padding:10px 6px 10px 0")}>
                  <span style={s("font-size:10.5px;font-weight:700;color:#2A62F6;background:#EAF0FE;border-radius:5px;padding:2px 6px")}>{p.product_id}</span>
                </div>
                <div style={s("padding:10px 6px;font-size:12.5px;font-weight:600;color:#1B2540;line-height:1.35")}>{catName(p.product_id)}</div>
                <div style={s("padding:10px 6px;font-size:12.5px;color:#43506A")}>{p.qty}</div>
                <div style={s("padding:10px 6px")}>
                  <span style={{ ...s("font-size:11px;font-weight:700"), color: ifg }}>{p.interest}</span>
                </div>
                <div style={s("padding:10px 6px")}>
                  <span style={{ ...s("font-size:11px;font-weight:600;border-radius:999px;padding:3px 8px;white-space:nowrap"), background: pst.bg, color: pst.fg }}>{p.status}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Follow-up section */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("font-size:13px;font-weight:700;margin-bottom:12px")}>Follow-up</div>
          <div style={s("display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px")}>
            <div style={s("background:#F8FAFD;border-radius:9px;padding:10px 12px")}>
              <div style={s("font-size:11px;font-weight:600;color:#98A2B8")}>Next Follow-up</div>
              <div style={{ ...s("font-size:13.5px;font-weight:700;margin-top:3px"), color: fuColor }}>{fuDate}</div>
            </div>
            <div style={s("background:#F8FAFD;border-radius:9px;padding:10px 12px")}>
              <div style={s("font-size:11px;font-weight:600;color:#98A2B8")}>Time</div>
              <div style={s("font-size:13.5px;font-weight:700;margin-top:3px")}>{fuTime}</div>
            </div>
          </div>
          <div style={s("display:flex;flex-direction:column;gap:10px;margin-bottom:14px")}>
            <div style={s("display:flex;align-items:center;justify-content:space-between")}>
              <div style={s("font-size:12.5px;font-weight:600;color:#43506A")}>Reminder</div>
              <div style={s("display:flex;align-items:center;gap:9px")}>
                <select
                  value={c.reminder_freq}
                  onChange={(e) => patchClient(c.id, { reminder_freq: e.target.value as ReminderFreq })}
                  style={s("height:30px;border:1px solid #DDE3EE;border-radius:8px;padding:0 8px;font-size:12px;font-weight:600;color:#43506A;background:#fff;outline:none;cursor:pointer")}
                >
                  <option value="Once">Once</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                </select>
                <div
                  onClick={() => patchClient(c.id, { reminder_on: !remOn })}
                  style={{ ...s("width:38px;height:22px;border-radius:999px;cursor:pointer;position:relative;transition:background .15s"), background: remOn ? "#2A62F6" : "#D6DDEA" }}
                >
                  <div style={{ ...s("position:absolute;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,0.25);transition:left .15s"), left: remOn ? "19px" : "3px" }} />
                </div>
              </div>
            </div>
            <div style={s("display:flex;align-items:center;justify-content:space-between")}>
              <div style={s("font-size:12.5px;font-weight:600;color:#43506A")}>Assigned Staff</div>
              <div style={s("display:flex;align-items:center;gap:7px")}>
                <div style={s("width:24px;height:24px;border-radius:50%;background:#FDEAD7;color:#B54708;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center")}>{initials(staff)}</div>
                <span style={s("font-size:12.5px;font-weight:600")}>{staff}</span>
              </div>
            </div>
          </div>
          <div style={s("display:flex;gap:8px")}>
            <button onClick={() => markContacted(c)} className="hover:!bg-[#1D50DC]" style={s("flex:1;border:none;background:#2A62F6;color:#fff;border-radius:9px;padding:9px 0;font-size:12.5px;font-weight:600;cursor:pointer")}>Mark as Contacted</button>
            <button onClick={() => reschedule(c, 2)} className="hover:!bg-[#F1F5FD]" style={s("flex:1;border:1px solid #DDE3EE;background:#fff;border-radius:9px;padding:9px 0;font-size:12.5px;font-weight:600;color:#43506A;cursor:pointer")}>Reschedule</button>
            <button onClick={() => completeFollowUp(c)} className="hover:!bg-[#0E8A54]" style={s("flex:1;border:none;background:#17B26A;color:#fff;border-radius:9px;padding:9px 0;font-size:12.5px;font-weight:600;cursor:pointer")}>Complete</button>
          </div>
        </div>

        {/* Notes */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("font-size:13px;font-weight:700;margin-bottom:10px")}>Notes</div>
          <div style={s("display:flex;flex-direction:column;gap:8px;margin-bottom:12px")}>
            {c.notes.map((n) => (
              <div key={n.id} style={s("background:#F8FAFD;border-radius:9px;padding:10px 12px")}>
                <div style={s("font-size:12.5px;color:#1B2540;line-height:1.5")}>{n.body}</div>
                <div style={s("font-size:11px;color:#98A2B8;margin-top:5px;font-weight:600")}>{relDate(n.created_at)} · {n.author}</div>
              </div>
            ))}
          </div>
          <textarea
            className="ct-input"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Add a note about this conversation…"
            rows={3}
            style={s("width:100%;border:1px solid #DDE3EE;border-radius:9px;padding:10px 12px;font-size:12.5px;resize:vertical;outline:none;line-height:1.5")}
          />
          <button
            onClick={() => { addNote(c.id, noteDraft); setNoteDraft(""); }}
            className="hover:!bg-[#1D50DC]"
            style={s("margin-top:8px;border:none;background:#2A62F6;color:#fff;border-radius:8px;padding:8px 14px;font-size:12.5px;font-weight:600;cursor:pointer")}
          >
            Save Note
          </button>
        </div>

        {/* Activity timeline */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("font-size:13px;font-weight:700;margin-bottom:14px")}>Activity Timeline</div>
          <div style={s("display:flex;flex-direction:column")}>
            {c.activities.map((a) => {
              const dot = ACT_DOTS[a.type] ?? "#98A2B8";
              return (
                <div key={a.id} style={s("display:grid;grid-template-columns:22px 1fr;gap:10px")}>
                  <div style={s("display:flex;flex-direction:column;align-items:center")}>
                    <div style={{ ...s("width:10px;height:10px;border-radius:50%;margin-top:4px;flex-shrink:0"), background: dot, boxShadow: "0 0 0 3px " + dot + "22" }} />
                    <div style={s("width:2px;flex:1;background:#EEF1F7;margin-top:4px")} />
                  </div>
                  <div style={s("padding-bottom:16px")}>
                    <div style={s("font-size:12.5px;font-weight:600;color:#1B2540")}>{a.label}</div>
                    <div style={s("font-size:11.5px;color:#98A2B8;margin-top:3px;font-weight:600")}>
                      {relDate(a.created_at)} · {fmtTimestampTime(a.created_at)} · {a.author}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reminders */}
        <div style={s("border:1px solid #E7EBF3;border-radius:12px;padding:16px")}>
          <div style={s("font-size:13px;font-weight:700;margin-bottom:10px")}>Reminders</div>
          {remOn && c.followup_date ? (
            <div style={s("display:flex;align-items:center;gap:11px;background:#F8FAFF;border:1px solid #E3EBFC;border-radius:9px;padding:11px 12px")}>
              <div style={s("width:32px;height:32px;border-radius:9px;background:#EAF0FE;color:#2A62F6;display:flex;align-items:center;justify-content:center;flex-shrink:0")}>
                <BellIcon size={15} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={s("font-size:12.5px;font-weight:600")}>Follow-up call</div>
                <div style={s("font-size:11.5px;color:#5F6C85;margin-top:1px")}>{fuDate}, {fuTime} · {c.reminder_freq}</div>
              </div>
              <span style={s("font-size:11px;font-weight:700;border-radius:999px;padding:3px 9px;background:#ECFDF3;color:#067647")}>Upcoming</span>
            </div>
          ) : (
            <div style={s("font-size:12.5px;color:#98A2B8;padding:4px 0")}>No active reminder — turn on the reminder toggle above.</div>
          )}
        </div>
      </div>
    </div>
  );
}
