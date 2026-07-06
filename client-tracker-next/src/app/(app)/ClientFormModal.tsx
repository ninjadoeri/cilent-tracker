"use client";

import { useStore } from "./store";
import { XIcon } from "./icons";
import { s, ALL_STATUSES } from "@/lib/meta";

const label = s("font-size:12px;font-weight:600;color:#5F6C85;margin-bottom:6px");
const input = s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:9px;padding:0 12px;font-size:13.5px;outline:none");
const select = s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:9px;padding:0 10px;font-size:13.5px;background:#fff;outline:none;cursor:pointer");

export function ClientFormModal() {
  const { form, setForm, formError, cancelForm, saveForm, products } = useStore();
  if (!form) return null;

  const set = (k: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [k]: e.target.value });

  return (
    <div style={s("position:fixed;inset:0;background:rgba(16,24,40,0.45);z-index:60;display:flex;align-items:center;justify-content:center;padding:24px")}>
      <div
        data-screen-label="Client Form"
        style={s("background:#fff;border-radius:14px;width:580px;max-height:90vh;overflow-y:auto;box-shadow:0 24px 60px rgba(16,24,40,0.25);animation:ctFadeIn .2s ease")}
      >
        <div style={s("display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #EEF1F7;position:sticky;top:0;background:#fff;z-index:2")}>
          <div style={s("font-size:16px;font-weight:700")}>{form.editId ? "Edit Client" : "Add Client"}</div>
          <button onClick={cancelForm} className="hover:!bg-[#F1F5FD]" style={s("width:32px;height:32px;border:none;border-radius:8px;background:transparent;color:#5F6C85;cursor:pointer;display:flex;align-items:center;justify-content:center")}>
            <XIcon />
          </button>
        </div>
        <div style={s("padding:20px 22px;display:grid;grid-template-columns:1fr 1fr;gap:14px")}>
          <div>
            <div style={label}>Client Name *</div>
            <input className="ct-input" value={form.name} onChange={set("name")} placeholder="e.g. Riya Meena" style={input} />
          </div>
          <div>
            <div style={label}>Phone Number *</div>
            <input className="ct-input" value={form.phone} onChange={set("phone")} placeholder="98765 43210" style={input} />
          </div>
          <div>
            <div style={label}>Email <span style={s("font-weight:400;color:#98A2B8")}>(optional)</span></div>
            <input className="ct-input" value={form.email} onChange={set("email")} placeholder="name@email.com" style={input} />
          </div>
          <div>
            <div style={label}>Address <span style={s("font-weight:400;color:#98A2B8")}>(optional)</span></div>
            <input className="ct-input" value={form.address} onChange={set("address")} placeholder="Street, City" style={input} />
          </div>
          <div>
            <div style={label}>Product</div>
            <select value={form.pid} onChange={set("pid")} style={select}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <div style={label}>Quantity</div>
            <input className="ct-input" type="number" min={1} value={form.qty} onChange={set("qty")} style={input} />
          </div>
          <div>
            <div style={label}>Status</div>
            <select value={form.status} onChange={set("status")} style={select}>
              {ALL_STATUSES.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </div>
          <div style={s("display:grid;grid-template-columns:1fr 1fr;gap:10px")}>
            <div>
              <div style={label}>Follow-up Date</div>
              <input className="ct-input" type="date" value={form.date} onChange={set("date")} style={s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:9px;padding:0 10px;font-size:13px;outline:none;color:#43506A")} />
            </div>
            <div>
              <div style={label}>Reminder Time</div>
              <input className="ct-input" type="time" value={form.time} onChange={set("time")} style={s("width:100%;height:38px;border:1px solid #DDE3EE;border-radius:9px;padding:0 10px;font-size:13px;outline:none;color:#43506A")} />
            </div>
          </div>
          <div style={s("grid-column:1/-1")}>
            <div style={label}>Notes</div>
            <textarea className="ct-input" value={form.notes} onChange={set("notes")} rows={3} placeholder="e.g. Client asked about pricing…" style={s("width:100%;border:1px solid #DDE3EE;border-radius:9px;padding:10px 12px;font-size:13px;resize:vertical;outline:none;line-height:1.5")} />
          </div>
        </div>
        {formError && (
          <div style={s("margin:0 22px;background:#FEF0EF;border:1px solid #F9C6C1;color:#B42318;border-radius:9px;padding:9px 13px;font-size:12.5px;font-weight:600")}>
            Client name and phone number are required.
          </div>
        )}
        <div style={s("display:flex;justify-content:flex-end;gap:10px;padding:16px 22px 20px")}>
          <button onClick={cancelForm} className="hover:!bg-[#F1F5FD]" style={s("border:1px solid #DDE3EE;background:#fff;border-radius:9px;padding:9px 18px;font-size:13.5px;font-weight:600;color:#43506A;cursor:pointer")}>Cancel</button>
          <button onClick={saveForm} className="hover:!bg-[#1D50DC]" style={s("border:none;background:#2A62F6;color:#fff;border-radius:9px;padding:9px 22px;font-size:13.5px;font-weight:600;cursor:pointer")}>Save</button>
        </div>
      </div>
    </div>
  );
}
