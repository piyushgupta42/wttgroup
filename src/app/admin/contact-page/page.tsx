
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  LayoutDashboard,
  Image,
  MessageCircle,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Globe,
  RefreshCw,
} from "lucide-react";

import HeroEditor from "./components/HeroEditor";
import ConnectEditor from "./components/ConnectEditor";
import OfficeManager from "./components/OfficeManager";
import { apiRequest } from "../../../lib/api-client";

/* -----------------------------------------
   TYPES
----------------------------------------- */

type ContactContent = {
  _id?: string;
  slug?: string;
  hero: Record<string, unknown>;
  connect: Record<string, unknown>;
  outlook: Record<string, unknown>;
  seo: Record<string, unknown>;
  isPublished: boolean;
};

/* -----------------------------------------
   TABS
----------------------------------------- */

const tabs = [
  {
    id: "hero",
    label: "Hero Section",
    description: "Manage your contact page banner",
    icon: Image,
  },
  {
    id: "connect",
    label: "Let's Connect",
    description: "Manage contact details and form content",
    icon: MessageCircle,
  },
  {
    id: "offices",
    label: "Office Locations",
    description: "Manage your office addresses",
    icon: MapPin,
  },
];

/* -----------------------------------------
   MAIN ADMIN COMPONENT
----------------------------------------- */

export default function ContactPageAdmin() {
  const [activeTab, setActiveTab] = useState("hero");

  const [content, setContent] = useState<ContactContent | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /* -----------------------------------------
     FETCH CONTACT PAGE CONTENT
  ----------------------------------------- */

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await apiRequest<ContactContent>("/api/contact-page?admin=true", { cache: "no-store" });

      if (!result.data) {
        throw new Error("Contact Page content was not returned.");
      }

      setContent(result.data);
    } catch (err) {
      console.error("FETCH CONTACT PAGE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Contact Page."
      );

      setContent(null);
    } finally {
      setLoading(false);
    }
  }, []);

  /* -----------------------------------------
     INITIAL LOAD
  ----------------------------------------- */

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    fetchContent();
  }, [fetchContent]);

  /* -----------------------------------------
     SAVE SECTION
  ----------------------------------------- */

  const saveSection = async (
    section: "hero" | "connect" | "outlook" | "seo",
    values: Record<string, unknown>
  ) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await apiRequest<ContactContent>("/api/contact-page", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          [section]: values,
        }),
      });

      if (!result.data) {
        throw new Error("Updated Contact Page data was not returned.");
      }

      // Update the complete page content from MongoDB response.
      setContent(result.data);

      setMessage(
        `${
          section === "hero"
            ? "Hero section"
            : section === "connect"
              ? "Let's Connect section"
              : section === "outlook"
                ? "Outlook section"
                : "SEO settings"
        } saved successfully.`
      );
    } catch (err) {
      console.error("SAVE CONTACT PAGE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  /* -----------------------------------------
     PUBLISH / UNPUBLISH
  ----------------------------------------- */

  const togglePublish = async () => {
    if (!content || saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const nextPublishedStatus = !content.isPublished;

      const result = await apiRequest<ContactContent>("/api/contact-page", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          isPublished: nextPublishedStatus,
        }),
      });

      if (!result.data) {
        throw new Error("Updated publish status was not returned.");
      }

      setContent(result.data);

      setMessage(
        result.data.isPublished
          ? "Contact page published successfully."
          : "Contact page unpublished successfully."
      );
    } catch (err) {
      console.error("PUBLISH CONTACT PAGE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Publish update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  /* -----------------------------------------
     LOADING SCREEN
  ----------------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f8fa]">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-[#007aff]"
          />

          <p className="mt-3 text-sm text-gray-500">
            Loading Contact Page Management...
          </p>
        </div>
      </div>
    );
  }

  /* -----------------------------------------
     ERROR SCREEN
  ----------------------------------------- */

  if (!content) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8">
          <AlertCircle size={32} className="text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Unable to load Contact Page
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error || "Please try again."}
          </p>

          <button
            type="button"
            onClick={fetchContent}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#007aff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  /* -----------------------------------------
     MAIN UI
  ----------------------------------------- */

  return (
    <div className="min-h-screen bg-[#f7f8fa] px-4 py-6 text-[#111827] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* PAGE HEADER */}

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#007aff]">
              <LayoutDashboard size={16} />
              WTT CMS / Website Management
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Contact Page Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your website contact page, office locations and customer
              enquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {/* REFRESH */}

            <button
              type="button"
              onClick={fetchContent}
              disabled={saving || loading}
              title="Refresh Contact Page content"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#007aff] hover:text-[#007aff] disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {/* WEBSITE PREVIEW */}

            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#007aff] hover:text-[#007aff]"
            >
              <Globe size={17} />
              Preview Website
              <ArrowUpRight size={15} />
            </Link>

            {/* PUBLISH BUTTON */}

            <button
              type="button"
              onClick={togglePublish}
              disabled={saving}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                content.isPublished
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-gray-800 hover:bg-gray-900"
              }`}
            >
              {saving && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {content.isPublished ? "Published" : "Publish Page"}
            </button>
          </div>
        </div>

        {/* NOTIFICATIONS */}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* CONTENT NAVIGATION */}

        <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                    setMessage("");
                  }}
                  className={`group flex min-h-[88px] items-center gap-3 rounded-xl border p-3 text-left transition-all sm:p-4 ${
                    active
                      ? "border-blue-100 bg-blue-50"
                      : "border-transparent bg-white hover:border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                      active
                        ? "bg-[#007aff] text-white"
                        : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                    }`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-bold ${
                        active ? "text-[#007aff]" : "text-gray-800"
                      }`}
                    >
                      {tab.label}
                    </p>

                    <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                      {tab.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* EDITOR CONTENT */}

        <div className="min-h-[450px] rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* EDITOR HEADER */}

          <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
            {/* <div className="flex items-center gap-3">
              {(() => {
                const selectedTab = tabs.find(
                  (tab) => tab.id === activeTab
                );

                const Icon = selectedTab?.icon || Image;

                return (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#007aff]">
                    <Icon size={19} />
                  </div>
                );
              })()}

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {tabs.find((tab) => tab.id === activeTab)?.label}
                </h2>

                <p className="mt-0.5 text-xs text-gray-500">
                  {tabs.find((tab) => tab.id === activeTab)?.description}
                </p>
              </div>
            </div> */}
          </div>

          {/* EDITOR BODY */}

          <div className="p-5 sm:p-7">

            {/* HERO EDITOR */}

            {activeTab === "hero" && (
              <HeroEditor
                initialData={content.hero}
                onSave={(data) => saveSection("hero", data)}
                saving={saving}
              />
            )}

            {/* CONNECT EDITOR */}

            {activeTab === "connect" && (
              <ConnectEditor
                initialData={content.connect}
                onSave={(data) => saveSection("connect", data)}
                saving={saving}
              />
            )}

            {/* OFFICE MANAGER */}

            {activeTab === "offices" && (
              <OfficeManager />
            )}

          </div>
        </div>

        {/* FOOTER */}

        <div className="flex flex-col justify-between gap-2 border-t border-gray-200 pt-5 text-xs text-gray-400 sm:flex-row">
          <p>WTT Group CMS · Contact Page Management</p>

          <p>Manage your website content from one place.</p>
        </div>
      </div>
    </div>
  );
}
