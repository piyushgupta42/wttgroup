"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // The login screen has its own focused layout and should not show CMS chrome.
  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <AdminSidebar
        mobileOpen={mobileNavOpen}
        onNavigate={() => setMobileNavOpen(false)}
      />
      <div className="min-h-screen lg:pl-[280px]">
        <AdminHeader onMenuClick={() => setMobileNavOpen((open) => !open)} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
