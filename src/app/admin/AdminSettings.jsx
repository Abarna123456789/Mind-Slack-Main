"use client";

import { BarChart3, Hash, LayoutDashboard, Network, ShieldCheck, UserCog } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Field, PageHeader, Toggle } from "@/components/ui";
import { currentUser, saveUserOverride } from "@/lib/auth";

export default function AdminSettings() {
  const [s, setS] = useState({ company: "MindCarve Communication", fileLimit: "25", retention: "365", twoFactor: false, push: true });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const user = currentUser();
    if (user?.companyName) setS((settings) => ({ ...settings, company: user.companyName }));
  }, []);

  const save = () => {
    const user = currentUser();
    if (user?.role === "admin") saveUserOverride({ ...user, companyName: s.company.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div>
      <PageHeader title="Workspace Settings" subtitle="Company-wide configuration and workspace administration." action={<button className="btn-primary" onClick={save}>{saved ? "Saved ✓" : "Save settings"}</button>} />
      <div className="mb-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { href: "/admin/employees", label: "Employees & Password Requests", icon: UserCog },
          { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck },
          { href: "/admin/channels", label: "Channels & Groups", icon: Hash },
          { href: "/admin/allocation", label: "Channel Allocation", icon: Network },
          { href: "/admin/reports", label: "Reports & Activity", icon: BarChart3 },
          { href: "/admin/dashboard", label: "Workspace Overview", icon: LayoutDashboard },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="card flex items-center gap-2.5 p-3 text-xs font-semibold text-brand-text transition hover:border-brand-primary hover:bg-brand-lavender/50">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-lavender text-brand-primary"><Icon size={15} /></span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4 p-5">
          <h3 className="font-bold">General</h3>
          <Field label="Company name"><input className="input" value={s.company} onChange={(e) => setS({ ...s, company: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Max file size (MB)"><input className="input" value={s.fileLimit} onChange={(e) => setS({ ...s, fileLimit: e.target.value })} /></Field>
            <Field label="Message retention (days)"><input className="input" value={s.retention} onChange={(e) => setS({ ...s, retention: e.target.value })} /></Field>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="mb-2 font-bold">Security & Access</h3>
          {[
            ["twoFactor", "Enforce two-factor authentication"],
            ["push", "Enable browser push notifications"],
          ].map(([k, label]) => (
            <div key={k} className="flex items-center justify-between border-b border-brand-border/60 py-3 last:border-0">
              <span className="pr-4 text-sm text-brand-text">{label}</span>
              <Toggle checked={s[k]} onChange={(v) => setS({ ...s, [k]: v })} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
