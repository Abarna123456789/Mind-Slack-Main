"use client";

import { useState } from "react";
import { Field, Toggle } from "@/components/ui";

export default function EmployeeSettings() {
  const [s, setS] = useState({ push: true, sound: true, mentions: true, email: false });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-5">
        <h3 className="mb-2 font-bold">Notification preferences</h3>
        {[
          ["push", "Browser push notifications"],
          ["sound", "Message sounds"],
          ["mentions", "Notify me on @mentions"],
          ["email", "Daily email digest"],
        ].map(([k, label]) => (
          <div key={k} className="flex items-center justify-between border-b border-brand-border/60 py-3 last:border-0">
            <span className="text-sm text-brand-text">{label}</span><Toggle checked={s[k]} onChange={(v) => setS({ ...s, [k]: v })} />
          </div>
        ))}
      </div>
      <form className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); setMsg(pw.next.length < 8 ? "New password must be at least 8 characters." : pw.next !== pw.confirm ? "Passwords do not match." : "Password updated (demo)."); }}>
        <h3 className="font-bold text-brand-text">Change password</h3>
        <Field label="Current password"><input type="password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
        <Field label="New password"><input type="password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
        <Field label="Confirm new password"><input type="password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
        {msg && <p className="text-sm font-medium text-brand-primary">{msg}</p>}
        <button className="btn-primary">Update password</button>
      </form>
    </div>
  );
}
