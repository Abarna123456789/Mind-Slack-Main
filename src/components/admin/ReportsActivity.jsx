"use client";

import { Download } from "lucide-react";
import { Avatar, PageHeader, ProgressBar } from "@/components/ui";
import { ACTIVITY, DEMO_USERS, TASKS } from "@/lib/data";

export default function ReportsActivity() {
  const weekly = [42, 58, 65, 51, 78, 36, 20];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = Math.max(...weekly);

  return (
    <div>
      <PageHeader title="Reports & Activity" subtitle="Usage, productivity and team performance." action={<button className="btn-primary"><Download size={16} /> Export report</button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-5 font-bold text-brand-text">Messages per day</h3>
          <div className="flex h-48 items-end gap-3">
            {weekly.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs font-semibold text-brand-text">{v}</span>
                <div className={`w-full rounded-t-lg ${v === max ? "bg-brand-primary" : "bg-brand-lavender"}`} style={{ height: `${(v / max) * 100}%` }} />
                <span className="text-xs text-brand-muted">{days[i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="mb-5 font-bold text-brand-text">Task progress by employee</h3>
          <div className="space-y-4">
            {DEMO_USERS.filter((u) => TASKS.some((t) => t.assigneeId === u.id)).map((u) => {
              const mine = TASKS.filter((t) => t.assigneeId === u.id);
              const avg = Math.round(mine.reduce((a, t) => a + t.progress, 0) / mine.length);
              return (
                <div key={u.id} className="flex items-center gap-3">
                  <Avatar name={u.name} size={32} />
                  <div className="flex-1"><div className="mb-1 flex justify-between text-sm"><span className="font-medium text-brand-text">{u.name}</span><span className="text-brand-muted">{mine.length} tasks · {avg}%</span></div><ProgressBar value={avg} /></div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="mb-4 font-bold text-brand-text">Activity log</h3>
          <div className="divide-y divide-brand-border/60">
            {ACTIVITY.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="text-brand-text"><b>{a.who}</b> {a.action}</span><span className="shrink-0 text-xs text-brand-muted">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
