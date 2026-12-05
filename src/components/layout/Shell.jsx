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
import { API_URL } from "@/lib/api";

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
  const [logoutError, setLogoutError] = useState("");
  const unreadNotifs = NOTIFICATIONS.filter((n) => !n.read).length;
  const API = API_URL;

  const isChatRoute =
    pathname.endsWith("/chats") ||
    pathname.endsWith("/project-channels") ||
    pathname.endsWith("/group-chat") ||
    pathname.endsWith("/messages") ||
    pathname.endsWith("/announcements");

  const doLogout = async () => {
    setLogoutError("");
    const result = await logout();
    if (!result.ok) {
      setLogoutError(result.error);
      return;
    }
    router.replace("/login");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden md:flex-row [@supports(height:100dvh)]:h-[100dvh]">
      {logoutError && (
        <div role="alert" className="fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg">
          <span>{logoutError}</span>
          <button type="button" onClick={() => setLogoutError("")} aria-label="Dismiss logout error">
            <X size={16} />
          </button>
        </div>
      )}
      {/* A. Compact vertical navigation rail (desktop/tablet) */}
      <aside className="glass relative z-30 hidden w-[74px] shrink-0 flex-col items-center !border-y-0 !border-l-0 border-r py-3.5 text-brand-text md:flex">
        <Link
          href={chatsHref}
          className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent text-lg font-bold text-white shadow-glow transition duration-300 hover:rotate-6 hover:scale-110"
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
                className={`group relative flex w-full flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-brand-primary/10 font-semibold text-brand-primary"
                    : "text-brand-muted hover:bg-white/80 hover:text-brand-text"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 animate-fade-in rounded-r-full bg-gradient-to-b from-brand-primary to-brand-accent" />
                )}
                <Icon size={19} className="transition-transform duration-200 group-hover:scale-110" />
                <span className="truncate">{item.label}</span>
                {badge ? (
                  <span
                    className="absolute right-2 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gradient-to-r from-brand-primary to-brand-accent px-1 text-[9px] font-bold text-white"
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2 flex w-full flex-col items-center gap-2 border-t border-brand-border px-1.5 pt-3">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((s) => !s);
              setProfileOpen(false);
            }}
            title={area === "Admin" ? "Workspace management" : "Workspace tools"}
            aria-label="Workspace menu"
            className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-2 text-[10px] font-medium transition ${
              menuOpen ? "bg-brand-primary/10 text-brand-primary" : "text-brand-muted hover:bg-white/80 hover:text-brand-text"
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
            className="rounded-full p-0.5 ring-2 ring-brand-primary/20 transition hover:ring-brand-primary/60"
          >
            <Avatar name={user.name} size={34} presence="online" />
          </button>
        </div>

        {/* Workspace Management / Tools Popover */}
        {menuOpen && (
          <div className="glass-strong absolute bottom-16 left-[78px] z-40 w-64 origin-bottom-left animate-scale-in rounded-2xl p-3 text-brand-text shadow-pop">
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
          <div className="glass-strong absolute bottom-3 left-[78px] z-40 w-64 origin-bottom-left animate-scale-in rounded-2xl p-4 text-brand-text shadow-pop">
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
          <header className="glass flex items-center justify-between gap-3 !border-x-0 !border-t-0 border-b px-4 py-3 sm:px-6">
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
          className={`flex-1 ${
            isChatRoute ? "min-h-0 overflow-hidden p-0" : "overflow-y-auto p-4 sm:p-6 lg:p-8"
          }`}
        >
          {/* key replays the entrance animation on every route change */}
          <div key={pathname} className={`animate-fade-in ${isChatRoute ? "h-full" : ""}`}>
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation rail */}
      <nav className="glass-strong grid shrink-0 grid-cols-6 items-center gap-0.5 !border-x-0 !border-b-0 border-t px-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden">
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
              className={`relative flex min-w-0 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium transition-all duration-200 active:scale-95 ${
                active ? "bg-brand-primary/10 font-semibold text-brand-primary" : "text-brand-muted"
              }`}
            >
              <Icon size={18} className={active ? "animate-scale-in" : ""} />
              <span className="max-w-full truncate">{item.label}</span>
              {badge ? (
                <span className="absolute right-[calc(50%-1.1rem)] top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gradient-to-r from-brand-primary to-brand-accent px-1 text-[9px] font-bold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen((s) => !s)}
          className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium transition active:scale-95 ${
            menuOpen ? "bg-brand-primary/10 text-brand-primary" : "text-brand-muted"
          }`}
        >
          <SlidersHorizontal size={18} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex animate-fade-in items-end bg-brand-deep/20 md:hidden" onClick={() => setMenuOpen(false)}>
          <div
            className="glass-strong w-full animate-slide-up rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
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
                    className="flex items-center gap-2 rounded-xl border border-white bg-white/70 px-3 py-2.5 text-xs font-semibold text-brand-text transition active:scale-95"
                  >
                    <Icon size={15} className="text-brand-primary" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href={profileHref}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-white bg-white/70 px-3 py-2.5 text-xs font-semibold text-brand-text transition active:scale-95"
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
