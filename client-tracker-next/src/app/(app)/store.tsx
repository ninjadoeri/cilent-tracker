"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { createClient as createSupabase } from "@/lib/supabase/client";
import type { Client, ClientPatch, Product } from "@/lib/types";
import { todayIso, isoPlus } from "@/lib/meta";

export interface ClientForm {
  editId?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  pid: string;
  qty: string;
  status: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes: string;
}

interface Store {
  loading: boolean;
  clients: Client[];
  products: Product[];
  q: string;
  setQ: (q: string) => void;
  selId: string | null;
  setSelId: (id: string | null) => void;
  form: ClientForm | null;
  formError: boolean;
  openAdd: () => void;
  openEdit: (c: Client) => void;
  cancelForm: () => void;
  setForm: (f: ClientForm) => void;
  saveForm: () => Promise<void>;
  toast: string;
  showToast: (msg: string) => void;
  patchClient: (id: string, patch: ClientPatch) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  addNote: (id: string, body: string) => Promise<void>;
  addProduct: (id: string, productId: string) => Promise<void>;
  markContacted: (c: Client) => Promise<void>;
  reschedule: (c: Client, days: number) => Promise<void>;
  snooze: (c: Client) => Promise<void>;
  completeReminder: (c: Client) => Promise<void>;
  completeFollowUp: (c: Client) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Request failed");
  }
  return res.json();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | null>(null);
  const [form, setFormState] = useState<ClientForm | null>(null);
  const [formError, setFormError] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [cs, ps] = await Promise.all([
        api<Client[]>("/api/clients"),
        api<Product[]>("/api/products"),
      ]);
      setClients(cs);
      setProducts(ps);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const replaceClient = useCallback((updated: Client) => {
    setClients((cs) => cs.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  const patchClient = useCallback(
    async (id: string, patch: ClientPatch) => {
      const { activity, ...fields } = patch;
      // optimistic column update
      setClients((cs) =>
        cs.map((c) => (c.id === id ? ({ ...c, ...fields } as Client) : c))
      );
      try {
        const updated = await api<Client>("/api/clients/" + id, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        replaceClient(updated);
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Update failed");
        refresh();
      }
    },
    [refresh, replaceClient, showToast]
  );

  const deleteClient = useCallback(
    async (id: string) => {
      const victim = clients.find((c) => c.id === id);
      setClients((cs) => cs.filter((c) => c.id !== id));
      setSelId((sel) => (sel === id ? null : sel));
      try {
        await api("/api/clients/" + id, { method: "DELETE" });
        if (victim) showToast(victim.name + " deleted");
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Delete failed");
        refresh();
      }
    },
    [clients, refresh, showToast]
  );

  const addNote = useCallback(
    async (id: string, body: string) => {
      if (!body.trim()) return;
      try {
        await api("/api/clients/" + id + "/notes", {
          method: "POST",
          body: JSON.stringify({ body }),
        });
        const updated = await api<Client>("/api/clients/" + id);
        replaceClient(updated);
        showToast("Note saved");
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Failed to save note");
      }
    },
    [replaceClient, showToast]
  );

  const addProduct = useCallback(
    async (id: string, productId: string) => {
      try {
        await api("/api/clients/" + id + "/products", {
          method: "POST",
          body: JSON.stringify({ product_id: productId }),
        });
        const updated = await api<Client>("/api/clients/" + id);
        replaceClient(updated);
        const p = products.find((x) => x.id === productId);
        showToast((p ? p.name : productId) + " added");
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Failed to add product");
      }
    },
    [products, replaceClient, showToast]
  );

  const markContacted = useCallback(
    async (c: Client) => {
      await patchClient(c.id, {
        last_contacted: todayIso(),
        status: c.status === "New Lead" ? "Contacted" : c.status,
        activity: { label: "Call completed — marked as contacted", type: "call" },
      });
      showToast(c.name + " marked as contacted");
    },
    [patchClient, showToast]
  );

  const reschedule = useCallback(
    async (c: Client, days: number) => {
      const date = isoPlus(c.followup_date, days);
      await patchClient(c.id, {
        followup_date: date,
        followup_time: c.followup_time ?? "10:00",
        activity: { label: "Follow-up rescheduled", type: "fu" },
      });
      showToast("Follow-up rescheduled");
    },
    [patchClient, showToast]
  );

  const snooze = useCallback(
    async (c: Client) => {
      const date = isoPlus(c.followup_date, 1);
      await patchClient(c.id, { followup_date: date });
      showToast("Reminder snoozed");
    },
    [patchClient, showToast]
  );

  const completeReminder = useCallback(
    async (c: Client) => {
      await patchClient(c.id, {
        reminder_on: false,
        last_contacted: todayIso(),
        activity: { label: "Reminder completed", type: "rem" },
      });
      showToast("Reminder completed");
    },
    [patchClient, showToast]
  );

  const completeFollowUp = useCallback(
    async (c: Client) => {
      await patchClient(c.id, {
        last_contacted: todayIso(),
        reminder_on: false,
        followup_date: null,
        followup_time: null,
        status: "Completed",
        activity: { label: "Follow-up completed", type: "status" },
      });
      showToast("Follow-up completed");
    },
    [patchClient, showToast]
  );

  // ------------------------------------------------------------------
  // Add / Edit form
  // ------------------------------------------------------------------
  const openAdd = useCallback(() => {
    setFormState({
      name: "",
      phone: "",
      email: "",
      address: "",
      pid: products[0]?.id ?? "PRD101",
      qty: "1",
      status: "New Lead",
      date: isoPlus(null, 2),
      time: "10:00",
      notes: "",
    });
    setFormError(false);
  }, [products]);

  const openEdit = useCallback((c: Client) => {
    setFormState({
      editId: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      pid: c.client_products[0]?.product_id ?? "PRD101",
      qty: String(c.client_products[0]?.qty ?? 1),
      status: c.status,
      date: c.followup_date ?? "",
      time: c.followup_time ? c.followup_time.slice(0, 5) : "10:00",
      notes: "",
    });
    setFormError(false);
  }, []);

  const cancelForm = useCallback(() => {
    setFormState(null);
    setFormError(false);
  }, []);

  const setForm = useCallback((f: ClientForm) => {
    setFormState(f);
    setFormError(false);
  }, []);

  const saveForm = useCallback(async () => {
    if (!form) return;
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError(true);
      return;
    }
    const followup_date = form.date || null;
    const followup_time = form.date ? form.time || "10:00" : null;

    if (form.editId) {
      await patchClient(form.editId, {
        name: form.name,
        phone: form.phone,
        email: form.email,
        address: form.address,
        status: form.status as Client["status"],
        ...(followup_date ? { followup_date, followup_time } : {}),
        activity: { label: "Client details updated", type: "status" },
      });
      setFormState(null);
      showToast("Client updated");
    } else {
      try {
        const created = await api<Client>("/api/clients", {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            phone: form.phone,
            email: form.email,
            address: form.address,
            status: form.status,
            followup_date,
            followup_time,
            reminder_on: true,
            reminder_freq: "Once",
            staff: "Priya S",
            product: { product_id: form.pid, qty: parseInt(form.qty, 10) || 1 },
            note: form.notes,
          }),
        });
        setClients((cs) => [created, ...cs]);
        setFormState(null);
        setSelId(created.id);
        router.push("/clients");
        showToast("Client added");
      } catch (e) {
        showToast(e instanceof Error ? e.message : "Failed to add client");
      }
    }
  }, [form, patchClient, router, showToast]);

  const signOut = useCallback(async () => {
    const supabase = createSupabase();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <Ctx.Provider
      value={{
        loading,
        clients,
        products,
        q,
        setQ,
        selId,
        setSelId,
        form,
        formError,
        openAdd,
        openEdit,
        cancelForm,
        setForm,
        saveForm,
        toast,
        showToast,
        patchClient,
        deleteClient,
        addNote,
        addProduct,
        markContacted,
        reschedule,
        snooze,
        completeReminder,
        completeFollowUp,
        signOut,
        refresh,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
