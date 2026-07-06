"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { s } from "@/lib/meta";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    const supabase = createClient();
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else {
        router.push("/clients");
        router.refresh();
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else if (data.session) {
        router.push("/clients");
        router.refresh();
      } else {
        setInfo("Check your email to confirm your account, then sign in.");
        setMode("signin");
      }
    }
    setBusy(false);
  }

  return (
    <div style={s("min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F5F7FB;font-family:'Instrument Sans',sans-serif;color:#131C2E;padding:24px")}>
      <div style={s("width:400px;background:#fff;border:1px solid #E7EBF3;border-radius:14px;padding:32px;box-shadow:0 10px 30px rgba(23,37,84,0.06)")}>
        <div style={s("display:flex;align-items:center;gap:10px;margin-bottom:22px")}>
          <div style={s("width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#2A62F6,#5B8CFF);display:flex;align-items:center;justify-content:center")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
              <circle cx="9.5" cy="7" r="4" />
              <path d="M21 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M15 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div style={s("font-size:18px;font-weight:700;letter-spacing:-0.2px")}>Client Tracker</div>
        </div>

        <div style={s("font-size:15px;font-weight:700;margin-bottom:4px")}>
          {mode === "signin" ? "Sign in" : "Create your account"}
        </div>
        <div style={s("font-size:13px;color:#5F6C85;margin-bottom:18px")}>
          {mode === "signin"
            ? "Welcome back — sign in to manage your clients."
            : "Sign up to start tracking clients and follow-ups."}
        </div>

        <form onSubmit={submit} style={s("display:flex;flex-direction:column;gap:12px")}>
          <div>
            <div style={s("font-size:12px;font-weight:600;color:#5F6C85;margin-bottom:6px")}>Email</div>
            <input
              className="ct-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              style={s("width:100%;height:40px;border:1px solid #DDE3EE;border-radius:9px;padding:0 12px;font-size:13.5px;outline:none")}
            />
          </div>
          <div>
            <div style={s("font-size:12px;font-weight:600;color:#5F6C85;margin-bottom:6px")}>Password</div>
            <input
              className="ct-input"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={s("width:100%;height:40px;border:1px solid #DDE3EE;border-radius:9px;padding:0 12px;font-size:13.5px;outline:none")}
            />
          </div>

          {error && (
            <div style={s("background:#FEF0EF;border:1px solid #F9C6C1;color:#B42318;border-radius:9px;padding:9px 13px;font-size:12.5px;font-weight:600")}>
              {error}
            </div>
          )}
          {info && (
            <div style={s("background:#ECFDF3;border:1px solid #A6F4C5;color:#067647;border-radius:9px;padding:9px 13px;font-size:12.5px;font-weight:600")}>
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="hover:!bg-[#1D50DC]"
            style={s("border:none;background:#2A62F6;color:#fff;border-radius:9px;padding:11px 0;font-size:13.5px;font-weight:600;cursor:pointer;margin-top:4px;opacity:" + (busy ? "0.7" : "1"))}
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div style={s("font-size:12.5px;color:#5F6C85;margin-top:16px;text-align:center")}>
          {mode === "signin" ? "No account yet? " : "Already have an account? "}
          <button
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError("");
            }}
            style={s("border:none;background:none;color:#2A62F6;font-weight:600;cursor:pointer;font-size:12.5px;padding:0")}
          >
            {mode === "signin" ? "Sign up" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
