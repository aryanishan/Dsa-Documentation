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
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            href="/profile"
          >
            <UserRound className="size-4 text-blue-600 dark:text-blue-400" />
            <span className="truncate">{session.user.name}</span>
          </Link>
          <Link
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            href="/dashboard"
          >
            <LayoutDashboard className="size-4 text-zinc-400" /> Dashboard
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </>
      );
    }

    return (
      <>
        <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800" href="/login">
          <LogIn className="size-4 text-zinc-400" /> Sign in
        </Link>
        <Link className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800" href="/dashboard">
          <LayoutDashboard className="size-4 text-zinc-400" /> Dashboard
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
          className="hidden items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-[13px] font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-100 md:flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700"
        >
          <UserRound className="size-3.5 text-blue-600 dark:text-blue-400" />
          <span className="max-w-[9rem] truncate">{session.user.name}</span>
        </Link>
        <Link
          href="/dashboard"
          className="hidden items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800 xl:flex dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <LayoutDashboard className="size-3.5" /> Dashboard
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-rose-600 md:flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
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
        className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 md:flex dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        <LogIn className="size-3.5" /> Sign in
      </Link>
      <Link
        href="/dashboard"
        className="hidden items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-zinc-800 xl:flex dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        <LayoutDashboard className="size-3.5" /> Dashboard
      </Link>
    </>
  );
}
