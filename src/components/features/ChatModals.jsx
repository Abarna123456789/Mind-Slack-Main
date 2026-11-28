"use client";

import { Forward, Hash, Lock, UsersRound } from "lucide-react";
import { useState } from "react";
import { Avatar, Field, Modal } from "@/components/ui";

export function NewConversationModal({
  open,
  onClose,
  initialMode = "dm",
  isAdmin,
  people,
  meId,
  onStartDm,
  onCreateGroupOrChannel,
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [channelType, setChannelType] = useState("department");
  const [isPrivate, setIsPrivate] = useState(false);
  const [onlyAdminsPost, setOnlyAdminsPost] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([meId]);

  const toggleMember = (id) => {
    if (id === meId) return;
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const type = mode === "group" ? "group" : channelType;
    onCreateGroupOrChannel({
      name: mode === "group" ? name.trim() : name.trim().toLowerCase().replace(/\s+/g, "-"),
      description: desc.trim() || (mode === "group" ? "Team group chat" : "Department & team channel"),
      type,
      members: Array.from(new Set([meId, ...selectedMembers])),
      isPrivate: mode === "channel" ? isPrivate : false,
      onlyAdminsPost,
    });
    setName("");
    setDesc("");
    setSelectedMembers([meId]);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Start a conversation">
      <div className="mb-4 flex gap-1 rounded-xl border border-brand-border bg-brand-lavender p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setMode("dm")}
          className={`flex-1 rounded-lg py-2 transition ${
            mode === "dm" ? "bg-brand-primary text-white" : "text-brand-muted hover:text-brand-text"
          }`}
        >
          Direct Message
        </button>
        <button
          type="button"
          onClick={() => setMode("group")}
          className={`flex-1 rounded-lg py-2 transition ${
            mode === "group" ? "bg-brand-primary text-white" : "text-brand-muted hover:text-brand-text"
          }`}
        >
          New Group
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setMode("channel")}
            className={`flex-1 rounded-lg py-2 transition ${
              mode === "channel" ? "bg-brand-primary text-white" : "text-brand-muted hover:text-brand-text"
            }`}
          >
            New Channel
          </button>
        )}
      </div>

      {mode === "dm" ? (
        <div className="max-h-80 space-y-1.5 overflow-y-auto">
          {people.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                onStartDm(u.id);
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-brand-border bg-white p-2.5 text-left transition hover:border-brand-primary hover:bg-brand-lavender/50"
            >
              <Avatar name={u.name} size={38} presence={u.presence} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-brand-text">{u.name}</div>
                <div className="truncate text-xs text-brand-muted">
                  @{u.username} · {u.designation}
                </div>
              </div>
              <span className="rounded-full bg-brand-lavender px-2.5 py-1 text-[11px] font-semibold text-brand-primary">
                Message
              </span>
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label={mode === "group" ? "Group name" : "Channel name"}>
            <div className="relative">
              {mode === "group" ? (
                <UsersRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
              ) : (
                <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
              )}
              <input
                className="input !pl-9"
                placeholder={mode === "group" ? "e.g. Product Launch Team" : "e.g. engineering-updates"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </Field>

          <Field label="Description">
            <input
              className="input"
              placeholder="What is this conversation for?"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </Field>

          {mode === "channel" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Channel type">
                <select
                  className="input"
                  value={channelType}
                  onChange={(e) => setChannelType(e.target.value)}
                >
                  <option value="department">Department Channel</option>
                  <option value="project">Project Channel</option>
                  <option value="announcement">Announcement</option>
                </select>
              </Field>
              <Field label="Visibility">
                <button
                  type="button"
                  onClick={() => setIsPrivate((s) => !s)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium ${
                    isPrivate
                      ? "border-brand-primary bg-brand-lavender text-brand-deep"
                      : "border-brand-border bg-white text-brand-text"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Lock size={14} /> {isPrivate ? "Private" : "Public"}
                  </span>
                  <span className="text-xs text-brand-muted">Toggle</span>
                </button>
              </Field>
            </div>
          )}

          {isAdmin && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-brand-border bg-brand-bg px-3 py-2.5 text-xs font-medium text-brand-text">
              <span>Only admins can post messages</span>
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand-primary"
                checked={onlyAdminsPost}
                onChange={(e) => setOnlyAdminsPost(e.target.checked)}
              />
            </label>
          )}

          <Field label={`Add members (${selectedMembers.length} selected)`}>
            <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-brand-border bg-brand-bg p-2">
              {people.map((u) => {
                const checked = selectedMembers.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs ${
                      checked ? "bg-brand-lavender font-semibold text-brand-deep" : "hover:bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand-primary"
                      checked={checked}
                      onChange={() => toggleMember(u.id)}
                    />
                    <Avatar name={u.name} size={24} presence={u.presence} />
                    <span className="flex-1 truncate">{u.name}</span>
                    <span className="text-[11px] text-brand-muted">{u.department}</span>
                  </label>
                );
              })}
            </div>
          </Field>

          <button className="btn-primary w-full">
            {mode === "group" ? "Create Group" : "Create Channel"}
          </button>
        </form>
      )}
    </Modal>
  );
}

export function ForwardModal({ open, onClose, message, conversations, onForward }) {
  const [query, setQuery] = useState("");
  if (!message) return null;

  const list = conversations.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Modal open={open} onClose={onClose} title="Forward message">
      <div className="mb-3 rounded-xl border border-brand-border bg-brand-lavender p-3 text-xs text-brand-deep">
        <div className="mb-1 flex items-center gap-1 font-semibold text-brand-primary">
          <Forward size={13} /> Message preview
        </div>
        <p className="line-clamp-2">{message.text}</p>
      </div>
      <input
        className="input mb-3"
        placeholder="Search chat, group or channel..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="max-h-64 space-y-1.5 overflow-y-auto">
        {list.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              onForward(c.id, message);
              onClose();
            }}
            className="flex w-full items-center justify-between rounded-xl border border-brand-border bg-white px-3 py-2 text-left text-sm transition hover:border-brand-primary hover:bg-brand-lavender/50"
          >
            <span className="truncate font-semibold text-brand-text">
              {c.kind === "dm" ? c.title : c.channelType === "group" ? c.title : `#${c.title}`}
            </span>
            <span className="rounded-lg bg-brand-primary px-2.5 py-1 text-xs font-semibold text-white">
              Send
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
