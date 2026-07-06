// Shared domain types — mirror supabase/schema.sql

export type ClientStatus =
  | "New Lead"
  | "Interested"
  | "Contacted"
  | "Follow-up Pending"
  | "Waiting for Response"
  | "Product Explained"
  | "Payment Pending"
  | "Completed"
  | "Not Interested";

export type Interest = "High" | "Medium" | "Low";
export type ReminderFreq = "Once" | "Daily" | "Weekly";
export type ActivityType = "add" | "call" | "rem" | "prod" | "status" | "fu";

export interface Product {
  id: string;
  name: string;
  price_label: string;
}

export interface ClientProduct {
  id: string;
  client_id: string;
  product_id: string;
  qty: number;
  interest: Interest;
  status: string;
}

export interface Note {
  id: string;
  client_id: string;
  body: string;
  author: string;
  created_at: string;
}

export interface Activity {
  id: string;
  client_id: string;
  label: string;
  type: ActivityType;
  author: string;
  created_at: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  alt_phones: string[];
  email: string;
  address: string;
  status: ClientStatus;
  followup_date: string | null; // 'YYYY-MM-DD'
  followup_time: string | null; // 'HH:MM:SS'
  reminder_on: boolean;
  reminder_freq: ReminderFreq;
  staff: string;
  last_contacted: string | null; // 'YYYY-MM-DD'
  created_at: string;
  client_products: ClientProduct[];
  notes: Note[];
  activities: Activity[];
}

export interface UserSettings {
  full_name: string;
  phone: string;
  notif_followup: boolean;
  notif_whatsapp: boolean;
  notif_daily: boolean;
}

/** Fields accepted by PATCH /api/clients/[id] */
export type ClientPatch = Partial<
  Pick<
    Client,
    | "name"
    | "phone"
    | "alt_phones"
    | "email"
    | "address"
    | "status"
    | "followup_date"
    | "followup_time"
    | "reminder_on"
    | "reminder_freq"
    | "staff"
    | "last_contacted"
  >
> & { activity?: { label: string; type: ActivityType } };
