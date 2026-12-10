"use client";

import { LayoutDashboard, LogIn, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useBrowserSession } from "@/components/account/account-shell";
import { api } from "@/lib/api";
import { clearAccountSession } from "@/lib/user-session";

export function HeaderAuthControls({ variant }: { variant: "desktop" | "mobile" }) {
  const router = useRouter();
  const { session, hydrated } = useBrowserSession();
  const isSignedIn = Boolean(hydrated && session && session.mode === "remote" && session.token);

  function handleSignOut() {
    if (session?.mode === "remote" && session.token) {
      void api.auth.logout(session.token, session.refreshToken).catch(() => undefined);
    }
    clearAccountSession();
    router.push("/");
    router.refresh();
  }

  if (variant === "mobile") {
    if (isSignedIn && session) {
      return (
        <>
          <Link
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/60"
            href="/profile"
          >
            <UserRound className="size-4 text-blue-500" />
            <span className="truncate">{session.user.name}</span>
          </Link>
          <Link
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60"
            href="/dashboard"
          >
            <LayoutDashboard className="size-4 text-slate-400" /> Dashboard
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </>
      );
    }

    return (
      <>
        <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60" href="/login">
          <LogIn className="size-4 text-slate-400" /> Sign in
        </Link>
        <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/60" href="/dashboard">
          <LayoutDashboard className="size-4 text-slate-400" /> Dashboard
        </Link>
      </>
    );
  }

  if (isSignedIn && session) {
    return (
      <>
        <Link
          href="/profile"
          title={session.user.email}
          className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 md:flex dark:text-slate-200 dark:hover:bg-slate-800/60 dark:hover:text-slate-50"
        >
          <UserRound className="size-3.5 text-blue-500" />
          <span className="max-w-[10rem] truncate">{session.user.name}</span>
        </Link>
        <Link
          href="/dashboard"
          className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-b from-blue-500 to-blue-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-500/20 transition-all duration-200 hover:-translate-y-px hover:shadow-md hover:shadow-blue-500/25 xl:flex"
        >
          <LayoutDashboard className="size-3.5" /> Dashboard
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-rose-600 md:flex dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-rose-400"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100/80 hover:text-slate-950 md:flex dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-50"
      >
        <LogIn className="size-3.5" /> Sign in
      </Link>
      <Link
        href="/dashboard"
        className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-b from-blue-500 to-blue-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-500/20 transition-all duration-200 hover:shadow-md hover:shadow-blue-500/25 hover:-translate-y-px xl:flex"
      >
        <LayoutDashboard className="size-3.5" /> Dashboard
      </Link>
    </>
  );
}
