
"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Users,
  FileText,
  Mail,
  Menu,
  House,
  Info,
  PanelsTopLeft,
  Clock3,
  Settings,
  ExternalLink,
} from "lucide-react";

const dashboardCards = [
  {
    title: "Home Page",
    description: "Manage homepage content, hero and sections.",
    href: "/admin/home",
    icon: House,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "About Page",
    description: "Manage company information and content.",
    href: "/admin/about",
    icon: Info,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Changemakers",
    description: "Manage team members, profiles and hero.",
    href: "/admin/changemakers",
    icon: Users,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Contact Us",
    description: "Manage contact details and enquiries.",
    href: "/admin/contact-page",
    icon: Mail,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Navigation Menu",
    description: "Manage website header navigation.",
    href: "/admin/menus",
    icon: Menu,
    color: "bg-pink-50 text-pink-600",
  },
  {
    title: "Footer",
    description: "Manage footer content and social links.",
    href: "/admin/footer",
    icon: PanelsTopLeft,
    color: "bg-cyan-50 text-cyan-600",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] p-5 md:p-8">
      <div className="mx-auto max-w-[1500px] space-y-8">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#007aff]">
              WTT GROUP / ADMIN
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Welcome to your website content management dashboard.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#007aff] hover:text-[#007aff]"
          >
            View Website
            <ExternalLink size={16} />
          </Link>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Website Sections"
            value="6"
            description="Available CMS sections"
            icon={<FileText size={21} />}
            iconBg="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Changemakers"
            value="27"
            description="Seeded team members"
            icon={<Users size={21} />}
            iconBg="bg-emerald-50 text-emerald-600"
          />

          <Link href="/admin/contact-page/enquiries" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#007aff]/40 hover:shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Contact Enquiries</p>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">Manage</h3>
                <p className="mt-1 text-xs text-slate-400">View received enquiries</p>
              </div>
              <span className="rounded-xl bg-blue-50 p-3 text-[#007aff]"><Mail size={21} /></span>
            </div>
          </Link>

          <StatCard
            title="Navigation"
            value="Manage"
            description="Header menu configuration"
            icon={<Menu size={21} />}
            iconBg="bg-violet-50 text-violet-600"
          />

        </div>

        {/* Website Management */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Website Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select a section to manage your website content.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {dashboardCards.map((card) => {
              const Icon = card.icon;

              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#007aff]/40 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <ArrowUpRight
                      size={20}
                      className="text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#007aff]"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {card.title}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
                    {card.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#007aff]">
                    Manage Section
                    <ArrowUpRight size={15} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bottom Information */}
        <section className="grid gap-5 lg:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-[#007aff]">
                <Clock3 size={21} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Content Management
                </h3>
                <p className="text-xs text-slate-500">
                  Manage your website from one place.
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Update homepage content, company information, Changemakers,
              contact details, navigation and footer from the admin panel.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <Settings size={21} />
              </div>
              <div>
                <h3 className="font-bold">WTT Administration</h3>
                <p className="text-xs text-slate-500">
                  Website management workspace
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Keep your website content updated and manage all available
              sections through a single dashboard.
            </p>

            <Link
              href="/admin/changemakers"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#007aff] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              Manage Changemakers
              <ArrowUpRight size={16} />
            </Link>
          </div>

        </section>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconBg,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${iconBg}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );
}
