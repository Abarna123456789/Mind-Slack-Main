"use client";

import { Headphones, Phone, PhoneCall, PhoneMissed, PhoneOff, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, Badge, PageHeader } from "@/components/ui";
import { CALLS, DEMO_USERS, getUser } from "@/lib/data";

export default function CallsView() {
  const [calls, setCalls] = useState(CALLS);
  const [live, setLive] = useState(null);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [live]);

  const startCall = (title, kind, participants) => {
    setSecs(0);
    setLive({ title, kind, participants });
  };

  const endCall = () => {
    if (!live) return;
    const m = Math.floor(secs / 60);
    const s = String(secs % 60).padStart(2, "0");
    setCalls([
      {
        id: `call${Date.now()}`,
        title: live.title,
        kind: live.kind,
        participants: live.participants,
        time: "Just now",
        duration: `${m}:${s}`,
        status: "completed",
      },
      ...calls,
    ]);
    setLive(null);
    setSecs(0);
  };

  const formatSecs = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div>
      <PageHeader
        title="Calls & Huddles"
        subtitle="Start quick voice calls, video huddles, or review call history."
        action={
          <button
            type="button"
            onClick={() => startCall("Team Huddle", "huddle", ["u1", "u2", "u3"])}
            className="btn-primary"
          >
            <Headphones size={16} /> Start Team Huddle
          </button>
        }
      />

      {live && (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 border-brand-primary bg-brand-primary p-5 text-white">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-400" />
            <div>
              <div className="font-bold">
                {live.kind === "video" ? "Video Call" : live.kind === "huddle" ? "Active Huddle" : "Voice Call"}: {live.title}
              </div>
              <div className="text-xs text-brand-lavender">Connected · {formatSecs}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={endCall}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <PhoneOff size={15} /> End Call
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h3 className="mb-4 font-bold text-brand-text">Recent Calls & Huddles</h3>
          <div className="space-y-2.5">
            {calls.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-bg p-3.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl ${
                      c.status === "missed"
                        ? "bg-red-50 text-red-600"
                        : "bg-brand-lavender text-brand-primary"
                    }`}
                  >
                    {c.status === "missed" ? (
                      <PhoneMissed size={18} />
                    ) : c.kind === "video" ? (
                      <Video size={18} />
                    ) : c.kind === "huddle" ? (
                      <Headphones size={18} />
                    ) : (
                      <PhoneCall size={18} />
                    )}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-brand-text">{c.title}</div>
                    <div className="text-xs text-brand-muted">
                      {c.time} · {c.participants.map((id) => getUser(id)?.name.split(" ")[0]).filter(Boolean).join(", ")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={c.status === "missed" ? "red" : "lavender"}>{c.duration}</Badge>
                  <button
                    type="button"
                    onClick={() => startCall(c.title, c.kind, c.participants)}
                    className="btn-ghost !px-3 !py-1.5 !text-xs"
                  >
                    <Phone size={13} /> Call again
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 font-bold text-brand-text">Quick Call Teammates</h3>
          <div className="space-y-2">
            {DEMO_USERS.filter((u) => u.approved).slice(0, 6).map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-2.5 rounded-xl border border-brand-border p-2.5"
              >
                <Avatar name={u.name} size={34} presence={u.presence} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-brand-text">{u.name}</div>
                  <div className="truncate text-[11px] text-brand-muted">{u.department}</div>
                </div>
                <button
                  type="button"
                  onClick={() => startCall(u.name, "voice", [u.id])}
                  className="rounded-lg bg-brand-lavender p-2 text-brand-primary hover:bg-brand-primary hover:text-white"
                  title="Voice call"
                >
                  <Phone size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => startCall(u.name, "video", [u.id])}
                  className="rounded-lg bg-brand-lavender p-2 text-brand-primary hover:bg-brand-primary hover:text-white"
                  title="Video call"
                >
                  <Video size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
