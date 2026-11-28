"use client";

import { AtSign } from "lucide-react";
import Link from "next/link";
import { Avatar, Empty } from "@/components/ui";
import { useCurrentUser } from "@/lib/auth";
import { CHANNELS, CHANNEL_MESSAGES, getUser } from "@/lib/data";

export default function Mentions() {
  const me = useCurrentUser();
  if (!me) return null;
  const all = CHANNELS.flatMap((c) =>
    (CHANNEL_MESSAGES[c.id] || []).filter((m) => m.text.toLowerCase().includes(`@${me.username}`)).map((m) => ({ ...m, channel: c.name }))
  );
  return (
    <div className="space-y-6">
      <div className="card flex items-center gap-4 p-5">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-lavender text-brand-primary"><AtSign /></span>
        <div><div className="text-sm text-brand-muted">Your username</div><div className="text-xl font-bold text-brand-text">@{me.username}</div></div>
        <p className="ml-auto hidden max-w-xs text-xs text-brand-muted sm:block">Colleagues can type <b>@{me.username}</b> in any chat to notify you.</p>
      </div>
      <div className="space-y-3">
        {all.length === 0 && <Empty text="No mentions yet." />}
        {all.map((m) => (
          <Link key={m.id + m.channel} href="/employee/group-chat" className="card flex items-start gap-3 p-4 transition hover:border-brand-primary/40">
            <Avatar name={getUser(m.senderId)?.name || "?"} />
            <div className="flex-1"><div className="text-sm text-brand-text"><b>{getUser(m.senderId)?.name}</b> in <b className="text-brand-primary">#{m.channel}</b> <span className="text-xs text-brand-muted">· {m.time}</span></div><p className="mt-1 text-sm text-brand-muted">{m.text}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
