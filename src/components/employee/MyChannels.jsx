"use client";

import { Hash, Users } from "lucide-react";
import Link from "next/link";
import { Avatar, Badge } from "@/components/ui";
import { useCurrentUser } from "@/lib/auth";
import { CHANNELS, getUser } from "@/lib/data";

export default function MyChannels() {
  const me = useCurrentUser();
  if (!me) return null;
  const mine = CHANNELS.filter((c) => c.members.includes(me.id));
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {mine.map((c) => (
        <div key={c.id} className="card p-5">
          <div className="flex items-start justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-lavender text-brand-primary"><Hash size={20} /></span>
            {c.unread > 0 && <Badge tone="purple">{c.unread} new</Badge>}
          </div>
          <h3 className="mt-4 font-bold text-brand-text">#{c.name}</h3>
          <p className="mt-1 text-sm text-brand-muted">{c.description}</p>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex -space-x-2">{c.members.slice(0, 4).map((id) => <div key={id} className="rounded-full ring-2 ring-white"><Avatar name={getUser(id)?.name || "?"} size={28} /></div>)}</div>
            <span className="flex items-center gap-1 text-xs text-brand-muted"><Users size={14} />{c.members.length}</span>
          </div>
          <Link
            href={
              c.type === "announcement"
                ? "/employee/announcements"
                : c.type === "project"
                ? "/employee/project-channels"
                : "/employee/chats"
            }
            className="btn-primary mt-4 w-full"
          >
            Open channel
          </Link>
        </div>
      ))}
    </div>
  );
}
