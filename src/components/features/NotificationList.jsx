"use client";

import { AtSign, Bell, CalendarClock, Lightbulb, ListChecks, MessageSquare, Siren } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Toggle } from "@/components/ui";
import { NOTIFICATIONS } from "@/lib/data";

const icons = { mention: AtSign, task: ListChecks, critical: Siren, deadline: CalendarClock, chat: MessageSquare, system: Bell };

export default function NotificationList({ showSettings = false }) {
  const [items, setItems] = useState(NOTIFICATIONS);
  const [tab, setTab] = useState("all");
  const [prefs, setPrefs] = useState({ push: true, mentions: true, tasks: true, critical: true, inactive: false });
  const shown = tab === "unread" ? items.filter((n) => !n.read) : items;
  const unread = items.filter((n) => !n.read).length;
  const base = showSettings ? "/admin" : "/employee";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Link href={`${base}/tasks`} className="btn-ghost !py-2 !text-xs"><ListChecks size={14} /> Tasks</Link>
        <Link href={`${base}/critical-tasks`} className="btn-ghost !py-2 !text-xs"><Siren size={14} /> Critical Alerts</Link>
        {!showSettings && <Link href="/employee/mentions" className="btn-ghost !py-2 !text-xs"><AtSign size={14} /> @Mentions</Link>}
        <Link href={`${base}/brainstorm`} className="btn-ghost !py-2 !text-xs"><Lightbulb size={14} /> Brainstorm</Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
      <div className={showSettings ? "lg:col-span-2" : "lg:col-span-3"}>
        <div className="mb-4 flex items-center gap-3">
          <div className="flex gap-1 rounded-xl border border-brand-border bg-white p-1">
            {["all", "unread"].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition ${tab === t ? "bg-brand-primary text-white" : "text-brand-muted hover:bg-brand-lavender hover:text-brand-text"}`}>
                {t} {t === "unread" && `(${unread})`}
              </button>
            ))}
          </div>
          <button className="btn-ghost ml-auto" onClick={() => setItems(items.map((n) => ({ ...n, read: true })))}>Mark all read</button>
        </div>
        <div className="space-y-3">
          {shown.map((n) => {
            const Icon = icons[n.kind];
            return (
              <button key={n.id} onClick={() => setItems(items.map((x) => (x.id === n.id ? { ...x, read: true } : x)))} className={`card flex w-full items-start gap-4 p-4 text-left ${!n.read ? "!border-brand-primary/30 bg-brand-lavender" : ""}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${n.kind === "critical" ? "bg-red-100 text-red-700" : "bg-brand-lavender text-brand-primary"}`}><Icon size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-brand-text">{n.title}</span>
                  <span className="block text-sm text-brand-muted">{n.body}</span>
                </span>
                <span className="shrink-0 text-xs text-brand-muted">{n.time}</span>
                {!n.read && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-primary" />}
              </button>
            );
          })}
          {shown.length === 0 && <div className="card p-10 text-center text-sm text-brand-muted">You are all caught up 🎉</div>}
        </div>
      </div>

      {showSettings && (
        <div className="card h-fit p-5">
          <h3 className="mb-4 font-bold text-brand-text">Notification Management</h3>
          {[
            ["push", "Browser push notifications"],
            ["mentions", "Mention notifications"],
            ["tasks", "Task assignment alerts"],
            ["critical", "Critical task alerts"],
            ["inactive", "Inactive-user reminders"],
          ].map(([k, label]) => (
            <div key={k} className="flex items-center justify-between border-b border-brand-border/60 py-3 last:border-0">
              <span className="text-sm text-brand-text">{label}</span>
              <Toggle checked={prefs[k]} onChange={(v) => setPrefs({ ...prefs, [k]: v })} />
            </div>
          ))}
          <button className="btn-primary mt-4 w-full">Send test notification</button>
        </div>
      )}
    </div>
    </div>
  );
}
