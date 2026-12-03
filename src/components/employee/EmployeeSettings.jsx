"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { Field, Toggle } from "@/components/ui";
import { requestPasswordReset, useCurrentUser } from "@/lib/auth";

export default function EmployeeSettings() {
  const [s, setS] = useState({ push: true, sound: true, mentions: true, email: false });
  const [request, setRequest] = useState(null);
  const [error, setError] = useState("");
  const user = useCurrentUser();

  const submitPasswordRequest = (event) => {
    event.preventDefault();
    if (!user) return;
    const result = requestPasswordReset(user.email);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setRequest({ adminEmail: result.admin.email, employeeEmail: user.email });
  };

  const emailDraft = request && `mailto:${request.adminEmail}?subject=${encodeURIComponent("Employee password change request")}&body=${encodeURIComponent(`Please review and approve a password change for ${request.employeeEmail}.`)}`;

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
      <div className="card space-y-4 p-5">
        <h3 className="font-bold text-brand-text">Request password change</h3>
        <p className="text-sm text-brand-muted">Password changes must be approved and completed by your company administrator.</p>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {request ? (
          <div className="space-y-3">
            <p className="text-sm text-brand-primary">Your request is pending with {request.adminEmail}. Compose an email to notify them.</p>
            <a className="btn-primary inline-flex !py-2" href={emailDraft}><Mail size={16} /> Email my administrator</a>
            <p className="text-xs text-brand-muted">This frontend demo saves the request in this browser; it cannot send email automatically.</p>
          </div>
        ) : (
          <form onSubmit={submitPasswordRequest}>
            <button className="btn-primary">Request approval</button>
          </form>
        )}
      </div>
    </div>
  );
}
