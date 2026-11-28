"use client";

import {
  ArrowLeft,
  ChevronRight,
  LogOut,
  SlidersHorizontal,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui";
import { logout } from "@/lib/auth";
import { NOTIFICATIONS } from "@/lib/data";

export function Shell({
  user,
  rail,
  workspaceMenu,
  area,
  chatsHref,
  profileHref,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const unreadNotifs = NOTIFICATIONS.filter((n) => !n.read).length;

  const isChatRoute =
    pathname.endsWith("/chats") ||
    pathname.endsWith("/group-chat") ||
    pathname.endsWith("/messages") ||
    pathname.endsWith("/announcements");

  const doLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-brand-bg md:flex-row">
      {/* A. Compact vertical navigation rail (desktop/tablet) */}
      <aside className="relative z-30 hidden w-[74px] shrink-0 flex-col items-center bg-brand-primary py-3.5 text-white md:flex">
        <Link
          href={chatsHref}
          className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-bold text-brand-primary transition hover:scale-105"
          title="MindCarve Connect"
        >
          M
        </Link>

        <nav className="flex flex-1 flex-col items-center gap-1.5 w-full px-1.5">
          {rail.map((item) => {
            const active =
              pathname === item.href ||
              (item.match && item.match.some((m) => pathname.endsWith(m)));
            const Icon = item.icon;
            const badge = item.id === "activity" ? unreadNotifs : item.badge;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setMenuOpen(false);
                  setProfileOpen(false);
                }}
                title={item.label}
                className={`relative flex w-full flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition ${
                  active
                    ? "bg-brand-lavender font-semibold text-brand-deep"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                <span className="truncate">{item.label}</span>
                {badge ? (
                  <span
                    className={`absolute right-2 top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold ${
                      active ? "bg-brand-primary text-white" : "bg-brand-lavender text-brand-deep"
                    }`}
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2 flex w-full flex-col items-center gap-2 border-t border-white/15 px-1.5 pt-3">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((s) => !s);
              setProfileOpen(false);
            }}
            title={area === "Admin" ? "Workspace management" : "Workspace tools"}
            aria-label="Workspace menu"
            className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition ${
              menuOpen ? "bg-brand-lavender text-brand-deep" : "text-white/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            <SlidersHorizontal size={18} />
            <span>{area === "Admin" ? "Manage" : "Tools"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setProfileOpen((s) => !s);
              setMenuOpen(false);
            }}
            title={`${user.name} (${user.role})`}
            aria-label="Profile menu"
            className="rounded-full p-0.5 ring-2 ring-white/30 transition hover:ring-white"
          >
            <Avatar name={user.name} size={34} presence="online" />
          </button>
        </div>

        {/* Workspace Management / Tools Popover */}
        {menuOpen && (
          <div className="absolute bottom-16 left-[78px] z-40 w-64 rounded-2xl border border-brand-border bg-white p-3 text-brand-text shadow-pop">
            <div className="mb-2 flex items-center justify-between border-b border-brand-border pb-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                  {area === "Admin" ? "Workspace Management" : "Company Tools"}
                </div>
                <div className="text-[11px] text-brand-muted">MindCarve Connect</div>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1 text-brand-muted hover:bg-brand-lavender"
              >
                <X size={14} />
              </button>
            </div>
            <div className="space-y-0.5">
              {workspaceMenu.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-brand-lavender font-semibold text-brand-deep"
                        : "text-brand-text hover:bg-brand-lavender/60"
                    }`}
                  >
                    <Icon size={15} className="text-brand-primary" />
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight size={13} className="text-brand-muted" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* User Profile Popover */}
        {profileOpen && (
          <div className="absolute bottom-3 left-[78px] z-40 w-64 rounded-2xl border border-brand-border bg-white p-4 text-brand-text shadow-pop">
            <div className="flex items-center gap-3 border-b border-brand-border pb-3">
              <Avatar name={user.name} size={42} presence="online" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-brand-text">{user.name}</div>
                <div className="truncate text-xs text-brand-muted">@{user.username}</div>
                <span className="mt-1 inline-block rounded-full bg-brand-lavender px-2 py-0.5 text-[10px] font-bold uppercase text-brand-primary">
                  {user.role}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-1">
              <Link
                href={profileHref}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-brand-text hover:bg-brand-lavender"
              >
                <UserIcon size={15} className="text-brand-primary" />
                {area === "Admin" ? "Workspace & Profile Settings" : "My Profile"}
              </Link>
              <button
                onClick={doLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut size={15} /> Log out
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {!isChatRoute && (
          <header className="flex items-center justify-between gap-3 border-b border-brand-border bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <Link
                href={chatsHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-lavender px-3 py-1.5 text-xs font-semibold text-brand-deep transition hover:bg-brand-border/70"
              >
                <ArrowLeft size={14} /> Back to Chats
              </Link>
              <span className="hidden text-xs font-semibold text-brand-muted sm:inline">
                MindCarve Connect · {area}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMenuOpen((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-text hover:bg-brand-lavender md:hidden"
              >
                <SlidersHorizontal size={14} className="text-brand-primary" /> Menu
              </button>
              <button
                type="button"
                onClick={doLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-muted hover:bg-brand-lavender hover:text-brand-text md:hidden"
              >
                <LogOut size={14} />
              </button>
            </div>
          </header>
        )}

        <main
          className={`flex-1 bg-brand-bg ${
            isChatRoute ? "min-h-0 overflow-hidden p-0" : "overflow-y-auto p-4 sm:p-6 lg:p-8"
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation rail */}
      <nav className="flex shrink-0 items-center justify-around border-t border-brand-border bg-white px-2 py-1.5 md:hidden">
        {rail.slice(0, 5).map((item) => {
          const active =
            pathname === item.href ||
            (item.match && item.match.some((m) => pathname.endsWith(m)));
          const Icon = item.icon;
          const badge = item.id === "activity" ? unreadNotifs : item.badge;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium ${
                active ? "bg-brand-lavender font-semibold text-brand-primary" : "text-brand-muted"
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {badge ? (
                <span className="absolute right-1.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-primary px-1 text-[9px] font-bold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen((s) => !s)}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium text-brand-muted"
        >
          <SlidersHorizontal size={18} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-brand-deep/35 md:hidden" onClick={() => setMenuOpen(false)}>
          <div
            className="w-full rounded-t-3xl border-t border-brand-border bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Avatar name={user.name} size={36} presence="online" />
                <div>
                  <div className="text-sm font-bold text-brand-text">{user.name}</div>
                  <div className="text-xs text-brand-muted capitalize">{user.role}</div>
                </div>
              </div>
              <button onClick={() => setMenuOpen(false)} className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-lavender">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {workspaceMenu.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3 py-2.5 text-xs font-semibold text-brand-text"
                  >
                    <Icon size={15} className="text-brand-primary" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href={profileHref}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-3 py-2.5 text-xs font-semibold text-brand-text"
              >
                <UserIcon size={15} className="text-brand-primary" />
                <span>Settings</span>
              </Link>
              <button
                onClick={doLogout}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600"
              >
                <LogOut size={15} />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
