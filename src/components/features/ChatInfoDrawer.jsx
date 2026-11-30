"use client";

import {
  Bell,
  BellOff,
  FileText,
  FolderKanban,
  Hash,
  Image as ImageIcon,
  Link2,
  Lock,
  Megaphone,
  Pin,
  Plus,
  Settings,
  Trash2,
  UserMinus,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Toggle } from "@/components/ui";
import { getUser } from "@/lib/data";

export function ChatInfoDrawer({
  open,
  onClose,
  active,
  messages,
  allUsers,
  meId,
  isAdmin,
  onStartDm,
  onToggleMute,
  onAddMember,
  onRemoveMember,
  onUpdateChannelSettings,
  onUnpinMessage,
}) {
  const [section, setSection] = useState("info");
  const [addOpen, setAddOpen] = useState(false);
  const [editingSettings, setEditingSettings] = useState(false);
  const [nameInput, setNameInput] = useState(active?.title || "");
  const [descInput, setDescInput] = useState(active?.subtitle || "");

  if (!open || !active) return null;

  const isGroupOrChannel = active.kind === "channel";
  const canManageGroup =
    isGroupOrChannel && (isAdmin || active.createdBy === meId);

  const pinnedMessages = messages.filter((m) => m.pinned && !m.deleted);
  const sharedMedia = messages.filter(
    (m) => !m.deleted && m.attachment?.kind === "image"
  );
  const sharedFiles = messages.filter(
    (m) =>
      !m.deleted &&
      m.attachment &&
      (m.attachment.kind === "file" || m.attachment.kind === "voice")
  );
  const sharedLinks = messages.filter(
    (m) => !m.deleted && m.attachment?.kind === "link"
  );

  const nonMembers = allUsers.filter(
    (u) => u.approved && !(active.members || []).includes(u.id)
  );

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-80 max-w-full animate-slide-left flex-col border-l border-brand-border bg-white shadow-pop lg:static lg:shadow-none">
      <div className="flex items-center justify-between border-b border-brand-border px-4 py-3.5">
        <h3 className="text-sm font-bold text-brand-text">
          {active.kind === "dm"
            ? "Contact Info"
            : active.channelType === "project"
            ? "Project Info"
            : active.channelType === "group"
            ? "Group Info"
            : "Channel Info"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-lavender hover:text-brand-text"
          aria-label="Close info panel"
        >
          <X size={16} />
        </button>
      </div>

      {/* Drawer tabs */}
      <div className="flex gap-1 border-b border-brand-border bg-brand-bg p-2 text-xs font-semibold">
        {[
          ["info", "Overview"],
          ["media", `Media (${sharedMedia.length + sharedFiles.length})`],
          ...(isGroupOrChannel ? [["members", `Members (${active.members?.length ?? 0})`]] : []),
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSection(k)}
            className={`flex-1 rounded-lg py-1.5 transition ${
              section === k
                ? "bg-brand-primary text-white"
                : "text-brand-muted hover:bg-brand-lavender hover:text-brand-text"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {section === "info" && (
          <>
            {/* Identity */}
            <div className="flex flex-col items-center border-b border-brand-border pb-4 text-center">
              {active.kind === "dm" ? (
                <Avatar name={active.title} size={64} presence={active.presence} />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-lavender text-brand-primary">
                  {active.channelType === "announcement" ? (
                    <Megaphone size={26} />
                  ) : active.channelType === "project" ? (
                    <FolderKanban size={26} />
                  ) : active.channelType === "group" ? (
                    <UsersRound size={26} />
                  ) : (
                    <Hash size={26} />
                  )}
                </div>
              )}
              <div className="mt-3 flex items-center gap-1.5 font-bold text-brand-text">
                {active.isPrivate && <Lock size={13} className="text-brand-primary" />}
                <span>
                  {active.kind === "dm" || active.channelType === "group"
                    ? active.title
                    : `#${active.title}`}
                </span>
              </div>
              <p className="mt-1 text-xs text-brand-muted">{active.subtitle}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                <Badge tone="lavender">
                  {active.kind === "dm"
                    ? active.user?.department
                    : active.channelType}
                </Badge>
                {active.onlyAdminsPost && <Badge tone="grey">Admins post only</Badge>}
              </div>
            </div>

            {/* Notifications / Mute */}
            {isGroupOrChannel && (
              <div className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg px-3 py-2.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-brand-text">
                  {active.muted ? (
                    <BellOff size={15} className="text-brand-muted" />
                  ) : (
                    <Bell size={15} className="text-brand-primary" />
                  )}
                  Mute notifications
                </span>
                <Toggle
                  checked={!!active.muted}
                  onChange={() => onToggleMute(active.rawId)}
                />
              </div>
            )}

            {/* Pinned messages */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <Pin size={13} className="text-brand-primary" /> Pinned Messages ({pinnedMessages.length})
              </div>
              {pinnedMessages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-brand-border p-3 text-xs text-brand-muted">
                  No pinned messages yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {pinnedMessages.map((pm) => (
                    <div
                      key={pm.id}
                      className="rounded-xl border border-brand-border bg-brand-lavender/60 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-brand-deep">
                          {getUser(pm.senderId)?.name}
                        </span>
                        {canManageGroup && (
                          <button
                            type="button"
                            onClick={() => onUnpinMessage(pm.id)}
                            className="text-[11px] font-semibold text-brand-primary hover:underline"
                          >
                            Unpin
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-brand-text">{pm.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Group / Channel Settings */}
            {canManageGroup && (
              <div className="border-t border-brand-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(active.title);
                    setDescInput(active.subtitle);
                    setEditingSettings((s) => !s);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-text hover:bg-brand-lavender"
                >
                  <span className="flex items-center gap-2">
                    <Settings size={14} className="text-brand-primary" />
                    {active.channelType === "group" ? "Group Settings" : "Channel Settings"}
                  </span>
                  <span className="text-brand-primary">{editingSettings ? "Close" : "Edit"}</span>
                </button>

                {editingSettings && (
                  <div className="mt-3 space-y-2.5 rounded-xl border border-brand-border bg-brand-bg p-3">
                    <div>
                      <label className="label">Name</label>
                      <input
                        className="input !py-1.5 !text-xs"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <input
                        className="input !py-1.5 !text-xs"
                        value={descInput}
                        onChange={(e) => setDescInput(e.target.value)}
                      />
                    </div>
                    <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-brand-text">
                      <span>Only admins can post</span>
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand-primary"
                        checked={!!active.onlyAdminsPost}
                        onChange={(e) =>
                          onUpdateChannelSettings(active.rawId, {
                            onlyAdminsPost: e.target.checked,
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateChannelSettings(active.rawId, {
                          name: nameInput.trim() || active.title,
                          description: descInput.trim(),
                        });
                        setEditingSettings(false);
                      }}
                      className="btn-primary w-full !py-1.5 !text-xs"
                    >
                      Save settings
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {section === "members" && isGroupOrChannel && (
          <div className="space-y-3">
            {canManageGroup && nonMembers.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setAddOpen((s) => !s)}
                  className="btn-ghost w-full !py-2 !text-xs"
                >
                  <Plus size={14} /> Add member
                </button>
                {addOpen && (
                  <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-brand-border bg-brand-bg p-2">
                    {nonMembers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          onAddMember(active.rawId, u.id);
                          setAddOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-brand-lavender"
                      >
                        <Avatar name={u.name} size={24} presence={u.presence} />
                        <span className="flex-1 truncate font-medium">{u.name}</span>
                        <span className="font-semibold text-brand-primary">Add</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              {(active.members || []).map((uid) => {
                const u = allUsers.find((x) => x.id === uid) || getUser(uid);
                if (!u) return null;
                return (
                  <div
                    key={uid}
                    className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-white p-2"
                  >
                    <button
                      type="button"
                      onClick={() => uid !== meId && onStartDm(uid)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <Avatar name={u.name} size={32} presence={u.presence} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-brand-text">
                          {u.id === meId ? `${u.name} (You)` : u.name}
                        </div>
                        <div className="truncate text-[10px] text-brand-muted">
                          {u.designation}
                        </div>
                      </div>
                    </button>
                    {u.role === "admin" && (
                      <span className="rounded bg-brand-lavender px-1.5 py-0.5 text-[10px] font-bold text-brand-primary">
                        Admin
                      </span>
                    )}
                    {canManageGroup && uid !== meId && (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(active.rawId, uid)}
                        className="rounded-lg p-1 text-brand-muted hover:bg-red-50 hover:text-red-600"
                        title="Remove member"
                        aria-label="Remove member"
                      >
                        <UserMinus size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === "media" && (
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <ImageIcon size={13} /> Media ({sharedMedia.length})
              </div>
              {sharedMedia.length === 0 ? (
                <p className="text-xs text-brand-muted">No images shared yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {sharedMedia.map((m) => (
                    <div
                      key={m.id}
                      className="overflow-hidden rounded-xl border border-brand-border bg-brand-lavender/50 p-2 text-center"
                    >
                      {m.attachment?.url ? (
                        <img
                          src={m.attachment.url}
                          alt={m.attachment.name}
                          className="h-20 w-full rounded-lg object-cover"
                        />
                      ) : (
                        <div className="grid h-20 place-items-center rounded-lg bg-white text-brand-primary">
                          <ImageIcon size={22} />
                        </div>
                      )}
                      <div className="mt-1 truncate text-[10px] font-medium text-brand-text">
                        {m.attachment?.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <FileText size={13} /> Files & Voice ({sharedFiles.length})
              </div>
              {sharedFiles.length === 0 ? (
                <p className="text-xs text-brand-muted">No documents shared yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {sharedFiles.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-2.5 py-2 text-xs"
                    >
                      <FileText size={14} className="shrink-0 text-brand-primary" />
                      <span className="flex-1 truncate font-medium text-brand-text">
                        {m.attachment?.name}
                      </span>
                      <span className="text-[10px] text-brand-muted">
                        {m.attachment?.size || m.attachment?.duration}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted">
                <Link2 size={13} /> Links ({sharedLinks.length})
              </div>
              {sharedLinks.length === 0 ? (
                <p className="text-xs text-brand-muted">No links shared yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {sharedLinks.map((m) => (
                    <a
                      key={m.id}
                      href={m.attachment?.name}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate rounded-xl border border-brand-border bg-brand-bg px-2.5 py-2 text-xs font-medium text-brand-primary underline"
                    >
                      {m.attachment?.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
