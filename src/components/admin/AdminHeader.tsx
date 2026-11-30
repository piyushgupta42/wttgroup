"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu, UserCircle } from "lucide-react";

export default function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST", cache: "no-store" });
    } finally {
      sessionStorage.removeItem("wtt_admin_logged_in");
      router.replace("/admin/login");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-full items-center justify-between px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onMenuClick} aria-label="Open admin navigation" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
            <Menu size={20} />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#007aff]">WTT Group</p>
            <h1 className="mt-0.5 text-sm font-semibold text-slate-900">Content Management System</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 border-r border-slate-200 pr-4 sm:flex">
            <UserCircle size={29} strokeWidth={1.5} className="text-[#007aff]" />
            <div>
              <p className="text-xs font-semibold text-slate-800">Administrator</p>
              <p className="mt-0.5 text-[10px] text-slate-400">WTT Admin</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} disabled={loggingOut} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60">
            <LogOut size={15} />
            <span className="hidden sm:inline">{loggingOut ? "Logging out…" : "Logout"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
