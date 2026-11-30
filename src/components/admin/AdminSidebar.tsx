"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  FileText,
  House,
  Info,
  Mail,
  Menu,
  PanelBottom,
  Users,
  X,
} from "lucide-react";

export default function AdminSidebar({
  mobileOpen,
  onNavigate,
}: {
  mobileOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onNavigate}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-slate-200 bg-white text-slate-800 shadow-xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#007aff] text-sm font-black text-white">W</span>
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#007aff]">WTT Group</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500">Content Management</span>
            </span>
          </Link>
          <button type="button" onClick={onNavigate} aria-label="Close menu" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Dashboard</p>
          <NavLink href="/admin" label="Overview" icon={<FileText size={17} />} pathname={pathname} onNavigate={onNavigate} />

          <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Website</p>
          <NavLink href="/admin/home" label="Home Page" icon={<House size={17} />} pathname={pathname} onNavigate={onNavigate} />
          <NavLink href="/admin/about" label="About" icon={<Info size={17} />} pathname={pathname} onNavigate={onNavigate} />
          <NavLink href="/admin/changemakers" label="Changemakers" icon={<Users size={17} />} pathname={pathname} onNavigate={onNavigate} />

          <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Contact & Navigation</p>
          <NavLink href="/admin/contact-page" label="Contact Page" icon={<Building2 size={17} />} pathname={pathname} onNavigate={onNavigate} />
          <NavLink href="/admin/contact-page/enquiries" label="Enquiries" icon={<Mail size={17} />} pathname={pathname} onNavigate={onNavigate} />
          <NavLink href="/admin/menus" label="Main Menu" icon={<Menu size={17} />} pathname={pathname} onNavigate={onNavigate} />
          <NavLink href="/admin/footer" label="Footer" icon={<PanelBottom size={17} />} pathname={pathname} onNavigate={onNavigate} />
        </nav>

        <div className="border-t border-slate-100 px-6 py-4">
          <p className="text-[10px] font-semibold text-slate-400">WTT Group · Admin</p>
        </div>
      </aside>
    </>
  );
}

function NavLink({
  href,
  label,
  icon,
  pathname,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
  return (
    <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-blue-50 text-[#007aff]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}>
      <span className={active ? "text-[#007aff]" : "text-slate-400"}>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
