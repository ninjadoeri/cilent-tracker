"use client";

import { useStore } from "../store";
import { s } from "@/lib/meta";

const th = s("padding:10px 8px;font-size:11.5px;font-weight:700;color:#5F6C85;text-transform:uppercase;letter-spacing:0.4px");

export default function ProductsPage() {
  const { clients, products } = useStore();

  const piMax = Math.max(
    ...products.map((p) => clients.filter((c) => c.client_products.some((x) => x.product_id === p.id)).length),
    1
  );
  const rows = products.map((p) => {
    const count = clients.filter((c) => c.client_products.some((x) => x.product_id === p.id)).length;
    return { ...p, count, pct: Math.round((count / piMax) * 100) };
  });

  return (
    <div data-screen-label="Products" style={s("padding:22px 24px 32px;animation:ctFadeIn .25s ease")}>
      <div style={s("background:#fff;border:1px solid #E7EBF3;border-radius:12px;overflow:hidden")}>
        <div style={s("display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid #EEF1F7")}>
          <div style={s("font-size:15px;font-weight:700")}>Product Catalog</div>
        </div>
        <div style={s("display:grid;grid-template-columns:130px 1.6fr 1fr 1fr 1.2fr;padding:0 16px;background:#FAFBFE;border-bottom:1px solid #EEF1F7")}>
          <div style={{ ...th, paddingLeft: 0 }}>Product ID</div>
          <div style={th}>Product Name</div>
          <div style={th}>Price</div>
          <div style={th}>Clients Interested</div>
          <div style={th}>Interest</div>
        </div>
        {rows.map((p) => (
          <div key={p.id} className="hover:!bg-[#F6F9FF]" style={s("display:grid;grid-template-columns:130px 1.6fr 1fr 1fr 1.2fr;align-items:center;padding:0 16px;border-bottom:1px solid #EEF1F7")}>
            <div style={s("padding:13px 8px 13px 0")}>
              <span style={s("font-size:11px;font-weight:700;color:#2A62F6;background:#EAF0FE;border-radius:6px;padding:2.5px 7px")}>{p.id}</span>
            </div>
            <div style={s("padding:13px 8px;font-size:13.5px;font-weight:600;color:#1B2540")}>{p.name}</div>
            <div style={s("padding:13px 8px;font-size:13px;color:#43506A")}>{p.price_label}</div>
            <div style={s("padding:13px 8px;font-size:13px;font-weight:700")}>{p.count}</div>
            <div style={s("padding:13px 8px")}>
              <div style={s("height:8px;background:#F1F4F9;border-radius:999px;overflow:hidden;max-width:160px")}>
                <div style={{ ...s("height:100%;border-radius:999px;background:#2A62F6"), width: p.pct + "%" }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
