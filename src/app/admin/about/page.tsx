
"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  AdminNotice,
  AdminInput as Field,
  AdminPanel as Panel,
  AdminSwitch as Toggle,
  AdminTextarea as TextAreaField,
} from "../../../components/admin/ui/AdminFormControls";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  Target,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Hero = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  scrollTarget: string;
  footerText: string;
  isActive: boolean;
};

type WhyWtt = {
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  beliefLabel: string;
  description: string;
  signature: string;
  bottomLeft: string;
  bottomRight: string;
  isActive: boolean;
};

type Principle = {
  number: string;
  title: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
};

type Leader = {
  name: string;
  image: string;
  linkedinUrl: string;
  displayOrder: number;
  isActive: boolean;
};

type Leadership = {
  headingLine1: string;
  headingLine2: string;
  description: string;
  closingStatement: string;
  isActive: boolean;
  leaders: Leader[];
};

type AboutPageData = {
  hero: Hero;
  whyWtt: WhyWtt;
  principles: Principle[];
  leadership: Leadership;
};

type Tab = "hero" | "whyWtt" | "principles" | "leadership";

/* -------------------------------------------------------------------------- */
/* Initial Data                                                               */
/* -------------------------------------------------------------------------- */

const initialData: AboutPageData = {
  hero: {
    eyebrow: "",
    headingLine1: "",
    headingLine2: "",
    headingLine3: "",
    scrollTarget: "why-wtt",
    footerText: "",
    isActive: true,
  },
  whyWtt: {
    headingLine1: "",
    headingLine2: "",
    headingLine3: "",
    beliefLabel: "",
    description: "",
    signature: "",
    bottomLeft: "",
    bottomRight: "",
    isActive: true,
  },
  principles: [],
  leadership: {
    headingLine1: "",
    headingLine2: "",
    description: "",
    closingStatement: "",
    isActive: true,
    leaders: [],
  },
};

const navigation: {
  id: Tab;
  label: string;
  description: string;
  icon: typeof LayoutTemplate;
}[] = [
  {
    id: "hero",
    label: "Hero Section",
    description: "Main banner content",
    icon: LayoutTemplate,
  },
  {
    id: "whyWtt",
    label: "Why WTT",
    description: "Brand story and belief",
    icon: Target,
  },
  {
    id: "principles",
    label: "Our Principles",
    description: "Core values and principles",
    icon: Settings2,
  },
  {
    id: "leadership",
    label: "Leadership",
    description: "Team and profile images",
    icon: Users,
  },
];

/* -------------------------------------------------------------------------- */
/* Shared Styles                                                              */
/* -------------------------------------------------------------------------- */

const labelClass =
  "mb-2 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500";

const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#007aff] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0069dc] disabled:cursor-not-allowed disabled:opacity-50";

const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50";

/* -------------------------------------------------------------------------- */
/* Reusable Form Components                                                   */
/* -------------------------------------------------------------------------- */

function SectionHeading({
  eyebrow,
  title,
  description,
  number,
}: {
  eyebrow: string;
  title: string;
  description: string;
  number: string;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#007aff]">
          {eyebrow}
        </p>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {title}
        </h2>

        <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500">
          {description}
        </p>
      </div>

      <span className="hidden rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-bold tracking-widest text-slate-500 sm:block">
        {number}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Page                                                                  */
/* -------------------------------------------------------------------------- */

export default function AboutAdminPage() {
  const [data, setData] = useState<AboutPageData>(initialData);
  const [activeTab, setActiveTab] = useState<Tab>("hero");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [imageInfo, setImageInfo] = useState<
    Record<number, { name: string; size: string }>
  >({});

  /* ------------------------------------------------------------------------ */
  /* API Response Helper                                                      */
  /* ------------------------------------------------------------------------ */

  const parseApiResponse = async (response: Response) => {
    const text = await response.text();

    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error(
        `Server returned an invalid response (${response.status}). Please check the API route and server logs.`
      );
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Load About Page Data                                                     */
  /* ------------------------------------------------------------------------ */

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/about-page", {
        cache: "no-store",
      });

      const result = await parseApiResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load About page.");
      }

      const page = result.data || {};

      setData({
        hero: {
          ...initialData.hero,
          ...page.hero,
        },
        whyWtt: {
          ...initialData.whyWtt,
          ...page.whyWtt,
        },
        principles: Array.isArray(page.principles)
          ? page.principles.map((item: Principle) => ({ ...item }))
          : [],
        leadership: {
          ...initialData.leadership,
          ...page.leadership,
          leaders: Array.isArray(page.leadership?.leaders)
            ? page.leadership.leaders.map((item: Leader) => ({
                ...item,
              }))
            : [],
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load content."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    void loadData();
  }, [loadData]);

  /* ------------------------------------------------------------------------ */
  /* Update Helpers                                                           */
  /* ------------------------------------------------------------------------ */

  const updateHero = (field: keyof Hero, value: string | boolean) => {
    setData((previous) => ({
      ...previous,
      hero: {
        ...previous.hero,
        [field]: value,
      },
    }));
  };

  const updateWhyWtt = (
    field: keyof WhyWtt,
    value: string | boolean
  ) => {
    setData((previous) => ({
      ...previous,
      whyWtt: {
        ...previous.whyWtt,
        [field]: value,
      },
    }));
  };

  const updateLeadership = (
    field: keyof Omit<Leadership, "leaders">,
    value: string | boolean
  ) => {
    setData((previous) => ({
      ...previous,
      leadership: {
        ...previous.leadership,
        [field]: value,
      },
    }));
  };

  const updatePrinciple = (
    index: number,
    field: keyof Principle,
    value: string | number | boolean
  ) => {
    setData((previous) => ({
      ...previous,
      principles: previous.principles.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateLeader = (
    index: number,
    field: keyof Leader,
    value: string | number | boolean
  ) => {
    setData((previous) => ({
      ...previous,
      leadership: {
        ...previous.leadership,
        leaders: previous.leadership.leaders.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [field]: value } : item
        ),
      },
    }));
  };

  /* ------------------------------------------------------------------------ */
  /* Principles CRUD                                                          */
  /* ------------------------------------------------------------------------ */

  const addPrinciple = () => {
    setData((previous) => ({
      ...previous,
      principles: [
        ...previous.principles,
        {
          number: String(previous.principles.length + 1).padStart(2, "0"),
          title: "",
          description: "",
          displayOrder: previous.principles.length + 1,
          isActive: true,
        },
      ],
    }));
  };

  const deletePrinciple = (index: number) => {
    if (!window.confirm("Are you sure you want to remove this principle?")) {
      return;
    }

    setData((previous) => ({
      ...previous,
      principles: previous.principles
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({
          ...item,
          displayOrder: itemIndex + 1,
        })),
    }));
  };

  /* ------------------------------------------------------------------------ */
  /* Leadership CRUD                                                          */
  /* ------------------------------------------------------------------------ */

  const addLeader = () => {
    setData((previous) => ({
      ...previous,
      leadership: {
        ...previous.leadership,
        leaders: [
          ...previous.leadership.leaders,
          {
            name: "",
            image: "",
            linkedinUrl: "",
            displayOrder: previous.leadership.leaders.length + 1,
            isActive: true,
          },
        ],
      },
    }));
  };

  const deleteLeader = (index: number) => {
    if (!window.confirm("Are you sure you want to remove this leader?")) {
      return;
    }

    setData((previous) => ({
      ...previous,
      leadership: {
        ...previous.leadership,
        leaders: previous.leadership.leaders
          .filter((_, itemIndex) => itemIndex !== index)
          .map((item, itemIndex) => ({
            ...item,
            displayOrder: itemIndex + 1,
          })),
      },
    }));
  };

  /* ------------------------------------------------------------------------ */
  /* Cloudinary URL Validation                                                */
  /* ------------------------------------------------------------------------ */

  const isValidCloudinaryUrl = (url: string): boolean => {
    try {
      const parsedUrl = new URL(url);
  
      return (
        parsedUrl.protocol === "https:" &&
        parsedUrl.hostname === "res.cloudinary.com" &&
        parsedUrl.pathname.includes("/image/upload/")
      );
    } catch {
      return false;
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Leadership Image Upload                                                  */
  /* ------------------------------------------------------------------------ */

  const handleLeaderImageUpload = async (
    index: number,
    file: File
  ) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    try {
      setUploadingIndex(index);
      setError("");
      setSuccess("");

      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/imageupload/team-image", {
        method: "POST",
        body: formData,
      });

      const result = await parseApiResponse(response);

      if (!response.ok || !result.success || !result.data?.imageUrl) {
        throw new Error(
          result.message || "Leadership image upload failed."
        );
      }

      const cloudinaryUrl = result.data.imageUrl;

      if (
        typeof cloudinaryUrl !== "string" ||
        !isValidCloudinaryUrl(cloudinaryUrl)
      ) {
        throw new Error(
          "Upload API did not return a valid Cloudinary image URL."
        );
      }

      updateLeader(index, "image", cloudinaryUrl);

      setImageInfo((previous) => ({
        ...previous,
        [index]: {
          name: file.name,
          size: `${sizeInMB} MB`,
        },
      }));

      setSuccess(
        "Leadership image uploaded to Cloudinary successfully. Click Save Changes to update MongoDB."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploadingIndex(null);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Save About Page                                                          */
  /* ------------------------------------------------------------------------ */

  const saveData = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/about-page", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await parseApiResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save About page.");
      }

      if (result.data) {
        const page = result.data;

        setData((previous) => ({
          ...previous,
          hero: {
            ...previous.hero,
            ...page.hero,
          },
          whyWtt: {
            ...previous.whyWtt,
            ...page.whyWtt,
          },
          principles: page.principles ?? previous.principles,
          leadership: {
            ...previous.leadership,
            ...page.leadership,
            leaders:
              page.leadership?.leaders ??
              previous.leadership.leaders,
          },
        }));
      }

      setSuccess("About page content saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save About page."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Dashboard Stats                                                          */
  /* ------------------------------------------------------------------------ */

  const activeCount = [
    data.hero.isActive,
    data.whyWtt.isActive,
    data.principles.some((item) => item.isActive),
    data.leadership.isActive,
  ].filter(Boolean).length;

  const totalLeaders = data.leadership.leaders.length;
  const totalPrinciples = data.principles.length;

  /* ------------------------------------------------------------------------ */
  /* Loading State                                                            */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-white">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-[#007aff]/20 bg-[#007aff]/10">
          <Loader2 className="size-6 animate-spin text-[#007aff]" />
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold text-slate-900">
            Loading About Page
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Fetching your website content...
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Page UI                                                                  */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="min-h-screen bg-white pb-28 text-slate-900">
      <form onSubmit={saveData}>
        {/* Page Header */}

        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-6 px-5 py-7 sm:px-8 xl:flex-row xl:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                <span className="text-[#007aff]">WTT CMS</span>
                <span>/</span>
                <span>Website Pages</span>
                <span>/</span>
                <span className="text-slate-600">About</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                About Page
                <span className="ml-3 align-middle text-sm font-medium text-slate-400">
                  CMS
                </span>
              </h1>

              <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500">
                Manage your brand story, core principles and leadership
                content from one central workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-semibold text-slate-600">
                  {activeCount}/4 sections active
                </span>
              </div>

              <button
                type="button"
                onClick={() => void loadData()}
                disabled={saving}
                className={buttonSecondary}
              >
                <RefreshCw className="size-3.5" />
                Refresh
              </button>

              <a
                href="/about"
                target="_blank"
                rel="noreferrer"
                className={buttonSecondary}
              >
                <Eye className="size-3.5" />
                Preview
                <ArrowUpRight className="size-3" />
              </a>
            </div>
          </div>
        </header>

        {/* Dashboard Stats */}

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-3 px-5 pt-6 sm:grid-cols-3 sm:px-8">
          {[
            {
              label: "Active Sections",
              value: `${activeCount} / 4`,
              icon: LayoutTemplate,
            },
            {
              label: "Core Principles",
              value: String(totalPrinciples).padStart(2, "0"),
              icon: Target,
            },
            {
              label: "Leadership Profiles",
              value: String(totalLeaders).padStart(2, "0"),
              icon: Users,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-[#007aff]/10 text-[#007aff]">
                  <Icon className="size-4.5" />
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Workspace */}

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* Sidebar */}

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 lg:sticky lg:top-5">
            <div className="px-3 pb-3 pt-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Manage Content
              </p>
            </div>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {navigation.map((item, index) => {
                const Icon = item.icon;
                const active = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`group relative flex min-w-0 items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                      active
                        ? "border-[#007aff]/25 bg-[#007aff]/[0.09]"
                        : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {active && (
                      <span className="absolute bottom-3 left-0 top-3 w-[2px] rounded-full bg-[#007aff]" />
                    )}

                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg transition ${
                        active
                          ? "bg-[#007aff] text-white shadow-lg shadow-blue-500/20"
                          : "bg-slate-50 text-slate-500 group-hover:text-slate-900"
                      }`}
                    >
                      <Icon className="size-4" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-xs font-bold ${
                          active ? "text-slate-900" : "text-slate-600"
                        }`}
                      >
                        {item.label}
                      </span>

                      <span className="mt-1 hidden text-[10px] text-slate-400 lg:block">
                        {item.description}
                      </span>
                    </span>

                    <span className="hidden text-[10px] font-semibold text-slate-400 lg:block">
                      0{index + 1}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 hidden rounded-xl border border-slate-200 bg-white p-4 lg:block">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-[#007aff]" />
                <span className="text-[11px] font-bold text-slate-700">
                  Database Connected
                </span>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-slate-500">
                Your content is managed through the existing About page
                API and database.
              </p>
            </div>
          </aside>

          {/* Main Content */}

          <main className="min-w-0 space-y-5">
            {/* Error Message */}

            {error && (
              <AdminNotice tone="error" className="flex items-start gap-3 text-xs">
                <AlertCircle className="size-4 shrink-0" />
                <span className="flex-1 leading-5">{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X className="size-4" />
                </button>
              </AdminNotice>
            )}

            {/* Success Message */}

            {success && (
              <AdminNotice tone="success" className="flex items-start gap-3 text-xs">
                <CheckCircle2 className="size-4 shrink-0" />
                <span className="flex-1 leading-5">{success}</span>
                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  aria-label="Dismiss success"
                >
                  <X className="size-4" />
                </button>
              </AdminNotice>
            )}

            {/* HERO SECTION */}

            {activeTab === "hero" && (
              <>
                <SectionHeading
                  eyebrow="Section 01 / Main Banner"
                  title="Hero Section"
                  description="Manage the main About page headline, supporting text and section visibility."
                  number="01 / 04"
                />

                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-9">
                  <div className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-[#007aff]/10 blur-[90px]" />

                  <div className="relative">
                    <div className="mb-7 flex items-center justify-between gap-3">
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Live Preview / About
                      </span>

                      <span className="text-[10px] text-slate-400">
                        WTT Website
                      </span>
                    </div>

                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#007aff]">
                      {data.hero.eyebrow || "WTT / ABOUT US"}
                    </p>

                    <h2 className="mt-6 max-w-3xl text-3xl font-black leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                      {data.hero.headingLine1 || "TALK IS EASY"}
                      <br />
                      <span className="text-[#007aff]">
                        {data.hero.headingLine2 || "THE WALK IS"}
                      </span>
                      <br />
                      {data.hero.headingLine3 || "WHAT COUNTS"}
                    </h2>

                    <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                      <span className="text-[10px] text-slate-500">
                        {data.hero.footerText || "WALK THE TALK"}
                      </span>

                      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#007aff]">
                        Scroll to explore ↓
                      </span>
                    </div>
                  </div>
                </div>

                <Panel
                  title="Hero Content"
                  description="Edit the main banner content displayed on your About page."
                >
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field
                      label="Eyebrow"
                      value={data.hero.eyebrow}
                      onChange={(value) => updateHero("eyebrow", value)}
                      placeholder="WTT / ABOUT US"
                    />

                    <Field
                      label="Scroll Target ID"
                      value={data.hero.scrollTarget}
                      onChange={(value) => updateHero("scrollTarget", value)}
                      placeholder="why-wtt"
                    />

                    <Field
                      label="Heading Line 1"
                      value={data.hero.headingLine1}
                      onChange={(value) => updateHero("headingLine1", value)}
                      placeholder="TALK IS EASY"
                    />

                    <Field
                      label="Heading Line 2"
                      value={data.hero.headingLine2}
                      onChange={(value) => updateHero("headingLine2", value)}
                      placeholder="THE WALK IS"
                    />

                    <Field
                      label="Heading Line 3"
                      value={data.hero.headingLine3}
                      onChange={(value) => updateHero("headingLine3", value)}
                      placeholder="WHAT COUNTS"
                    />

                    <Field
                      label="Footer Text"
                      value={data.hero.footerText}
                      onChange={(value) => updateHero("footerText", value)}
                      placeholder="WALK THE TALK"
                    />
                  </div>

                  <div className="mt-7 border-t border-slate-200 pt-5">
                    <Toggle
                      label="Display Hero Section"
                      checked={data.hero.isActive}
                      onChange={(value) => updateHero("isActive", value)}
                    />
                  </div>
                </Panel>
              </>
            )}

            {/* WHY WTT SECTION */}

            {activeTab === "whyWtt" && (
              <>
                <SectionHeading
                  eyebrow="Section 02 / Brand Story"
                  title="Why WTT"
                  description="Manage the brand belief, message and supporting content that explains what WTT stands for."
                  number="02 / 04"
                />

                <Panel
                  title="Brand Story Content"
                  description="Edit the heading and main belief content."
                >
                  <div className="space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                      <Field
                        label="Heading Line 1"
                        value={data.whyWtt.headingLine1}
                        onChange={(value) => updateWhyWtt("headingLine1", value)}
                      />

                      <Field
                        label="Heading Line 2"
                        value={data.whyWtt.headingLine2}
                        onChange={(value) => updateWhyWtt("headingLine2", value)}
                      />

                      <Field
                        label="Heading Line 3"
                        value={data.whyWtt.headingLine3}
                        onChange={(value) => updateWhyWtt("headingLine3", value)}
                      />

                      <Field
                        label="Belief Label"
                        value={data.whyWtt.beliefLabel}
                        onChange={(value) => updateWhyWtt("beliefLabel", value)}
                      />

                      <Field
                        label="Signature"
                        value={data.whyWtt.signature}
                        onChange={(value) => updateWhyWtt("signature", value)}
                      />
                    </div>

                    <TextAreaField
                      label="Belief Description"
                      value={data.whyWtt.description}
                      onChange={(value) => updateWhyWtt("description", value)}
                      rows={6}
                      placeholder="Enter your brand belief and description..."
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                      <Field
                        label="Bottom Left Text"
                        value={data.whyWtt.bottomLeft}
                        onChange={(value) => updateWhyWtt("bottomLeft", value)}
                      />

                      <Field
                        label="Bottom Right Text"
                        value={data.whyWtt.bottomRight}
                        onChange={(value) => updateWhyWtt("bottomRight", value)}
                      />
                    </div>
                  </div>
                </Panel>

                <Panel
                  title="Section Visibility"
                  description="Control the public visibility of this section."
                >
                  <Toggle
                    label="Display Why WTT Section"
                    checked={data.whyWtt.isActive}
                    onChange={(value) => updateWhyWtt("isActive", value)}
                  />
                </Panel>
              </>
            )}

            {/* PRINCIPLES SECTION */}

            {activeTab === "principles" && (
              <>
                <SectionHeading
                  eyebrow="Section 03 / Core Values"
                  title="Our Principles"
                  description="Manage the values and principles displayed on the public About page."
                  number="03 / 04"
                />

                <Panel
                  title="Principles Management"
                  description={`${totalPrinciples} principle(s) configured`}
                  action={
                    <button
                      type="button"
                      onClick={addPrinciple}
                      className={buttonPrimary}
                    >
                      <Plus className="size-3.5" />
                      Add Principle
                    </button>
                  }
                >
                  <div className="space-y-4">
                    {data.principles.map((principle, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-200 sm:p-5"
                      >
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#007aff]/20 bg-[#007aff]/10 text-xs font-bold text-[#007aff]">
                              {principle.number || "00"}
                            </span>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-slate-900">
                                {principle.title || `Principle ${index + 1}`}
                              </h3>

                              <p className="mt-1 text-[10px] text-slate-500">
                                Content item {index + 1}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => deletePrinciple(index)}
                            className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-700"
                            aria-label="Delete principle"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-[110px_minmax(0,1fr)_130px]">
                          <Field
                            label="Number"
                            value={principle.number}
                            onChange={(value) => updatePrinciple(index, "number", value)}
                            placeholder="01"
                          />

                          <Field
                            label="Principle Title"
                            value={principle.title}
                            onChange={(value) => updatePrinciple(index, "title", value)}
                            placeholder="Enter title"
                          />

                          <Field
                            label="Display Order"
                            value={String(principle.displayOrder)}
                            onChange={(value) =>
                              updatePrinciple(index, "displayOrder", Number(value) || 0)
                            }
                            type="number"
                          />
                        </div>

                        <div className="mt-4">
                          <TextAreaField
                            label="Description"
                            value={principle.description}
                            onChange={(value) =>
                              updatePrinciple(index, "description", value)
                            }
                            rows={3}
                            placeholder="Enter principle description..."
                          />
                        </div>

                        <div className="mt-5 border-t border-slate-200 pt-4">
                          <Toggle
                            label="Display this principle"
                            checked={principle.isActive}
                            onChange={(value) =>
                              updatePrinciple(index, "isActive", value)
                            }
                          />
                        </div>
                      </div>
                    ))}

                    {data.principles.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#007aff]/10 text-[#007aff]">
                          <Target className="size-5" />
                        </div>

                        <h3 className="mt-4 text-sm font-bold text-slate-900">
                          No principles added
                        </h3>

                        <p className="mt-2 text-xs text-slate-500">
                          Add your first principle to get started.
                        </p>

                        <button
                          type="button"
                          onClick={addPrinciple}
                          className={`${buttonPrimary} mt-5`}
                        >
                          <Plus className="size-3.5" />
                          Add First Principle
                        </button>
                      </div>
                    )}
                  </div>
                </Panel>
              </>
            )}

            {/* LEADERSHIP SECTION */}

            {activeTab === "leadership" && (
              <>
                <SectionHeading
                  eyebrow="Section 04 / Our People"
                  title="Leadership"
                  description="Manage the leadership introduction and individual profile cards shown on the About page."
                  number="04 / 04"
                />

                <Panel
                  title="Leadership Introduction"
                  description="Manage the heading and introductory content above the leadership profiles."
                >
                  <div className="space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                      <Field
                        label="Heading Line 1"
                        value={data.leadership.headingLine1}
                        onChange={(value) =>
                          updateLeadership("headingLine1", value)
                        }
                      />

                      <Field
                        label="Heading Line 2"
                        value={data.leadership.headingLine2}
                        onChange={(value) =>
                          updateLeadership("headingLine2", value)
                        }
                      />
                    </div>

                    <TextAreaField
                      label="Leadership Description"
                      value={data.leadership.description}
                      onChange={(value) =>
                        updateLeadership("description", value)
                      }
                      rows={4}
                    />

                    <TextAreaField
                      label="Closing Statement"
                      value={data.leadership.closingStatement}
                      onChange={(value) =>
                        updateLeadership("closingStatement", value)
                      }
                      rows={3}
                    />

                    <div className="border-t border-slate-200 pt-5">
                      <Toggle
                        label="Display Leadership Section"
                        checked={data.leadership.isActive}
                        onChange={(value) =>
                          updateLeadership("isActive", value)
                        }
                      />
                    </div>
                  </div>
                </Panel>

                <Panel
                  title="Leadership Members"
                  description={`${totalLeaders} profile(s) configured`}
                  action={
                    <button
                      type="button"
                      onClick={addLeader}
                      className={buttonPrimary}
                    >
                      <Plus className="size-3.5" />
                      Add Leader
                    </button>
                  }
                >
                  <div className="space-y-4">
                    {data.leadership.leaders.map((leader, index) => (
                      <div
                        key={index}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-200"
                      >
                        {/* Profile Card Header */}

                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#007aff]/10 text-[10px] font-bold text-[#007aff]">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-slate-900">
                                {leader.name || `New Leader ${index + 1}`}
                              </h3>

                              <p className="mt-0.5 text-[10px] text-slate-500">
                                Leadership Profile
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteLeader(index)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 transition hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-700"
                          >
                            <Trash2 className="size-3.5" />
                            Remove
                          </button>
                        </div>

                        {/* Profile Card Body */}

                        <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[150px_minmax(0,1fr)]">
                          {/* Cloudinary Image Upload */}

                          <div className="min-w-0">
                            <label className={labelClass}>
                              Profile Image
                            </label>

                            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2">
                              <div className="relative h-[72px] w-[56px] overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                                {leader.image?.trim() ? (
                                  <Image
                                    src={leader.image.trim()}
                                    alt={leader.name || "Leadership profile"}
                                    width={56}
                                    height={72}
                                    unoptimized
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full flex-col items-center justify-center gap-1 text-slate-400">
                                    <ImagePlus className="size-4" />
                                    <span className="text-center text-[8px]">
                                      No image
                                    </span>
                                  </div>
                                )}

                                {uploadingIndex === index && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/75 text-white">
                                    <Loader2 className="size-4 animate-spin" />
                                    <span className="text-[8px]">Uploading</span>
                                  </div>
                                )}
                              </div>

                              <p className="mt-2 text-center text-[8px] text-slate-400">
                                Preview: 56 × 72 px
                              </p>

                              <label
                                className={`mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#007aff]/25 bg-[#007aff]/[0.08] px-2 py-2 text-[9px] font-bold text-[#007aff] transition hover:bg-[#007aff]/15 ${
                                  uploadingIndex !== null
                                    ? "pointer-events-none opacity-50"
                                    : ""
                                }`}
                              >
                                <Upload className="size-3" />
                                Upload Image

                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="hidden"
                                  disabled={uploadingIndex !== null}
                                  onChange={(event) => {
                                    const file = event.target.files?.[0];

                                    if (file) {
                                      void handleLeaderImageUpload(index, file);
                                    }

                                    event.currentTarget.value = "";
                                  }}
                                />
                              </label>

                              {imageInfo[index] && (
                                <div className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 p-1.5">
                                  <p className="truncate text-[8px] font-medium text-slate-600">
                                    {imageInfo[index].name}
                                  </p>
                                  <p className="mt-1 text-[8px] text-slate-400">
                                    {imageInfo[index].size}
                                  </p>
                                </div>
                              )}

                              <p className="mt-2 text-center text-[8px] leading-3 text-slate-400">
                                JPG, PNG or WebP
                                <br />
                                Maximum 5 MB
                              </p>

                              {leader.image && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateLeader(index, "image", "");
                                    setImageInfo((previous) => {
                                      const next = { ...previous };
                                      delete next[index];
                                      return next;
                                    });
                                  }}
                                  className="mt-2 text-[9px] font-semibold text-red-700 transition hover:text-red-700"
                                >
                                  Remove Image
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Profile Fields */}

                          <div className="flex min-w-0 flex-col gap-5">
                            <Field
                              label="Full Name"
                              value={leader.name}
                              onChange={(value) =>
                                updateLeader(index, "name", value)
                              }
                              placeholder="Enter leader name"
                            />

                            <Field
                              label="LinkedIn Profile URL"
                              value={leader.linkedinUrl}
                              onChange={(value) =>
                                updateLeader(index, "linkedinUrl", value)
                              }
                              placeholder="https://www.linkedin.com/in/..."
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                              <Field
                                label="Display Order"
                                value={String(leader.displayOrder)}
                                onChange={(value) =>
                                  updateLeader(
                                    index,
                                    "displayOrder",
                                    Number(value) || 0
                                  )
                                }
                                type="number"
                              />

                              <div className="flex items-end">
                                <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                  <Toggle
                                    label="Active Profile"
                                    checked={leader.isActive}
                                    onChange={(value) =>
                                      updateLeader(index, "isActive", value)
                                    }
                                  />
                                </div>
                              </div>
                            </div>

                            <Field
                              label="Cloudinary Image URL"
                              value={leader.image}
                              onChange={(value) =>
                                updateLeader(index, "image", value)
                              }
                              placeholder="https://res.cloudinary.com/your-cloud/image/upload/..."
                              hint="Automatically updated after successful Cloudinary upload. You can also edit the URL manually."
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    {data.leadership.leaders.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#007aff]/10 text-[#007aff]">
                          <Users className="size-5" />
                        </div>

                        <h3 className="mt-4 text-sm font-bold text-slate-900">
                          No leadership profiles
                        </h3>

                        <p className="mt-2 text-xs text-slate-500">
                          Add a leader to display them on your About page.
                        </p>

                        <button
                          type="button"
                          onClick={addLeader}
                          className={`${buttonPrimary} mt-5`}
                        >
                          <Plus className="size-3.5" />
                          Add First Leader
                        </button>
                      </div>
                    )}
                  </div>
                </Panel>
              </>
            )}
          </main>
        </div>

        {/* Fixed Save Bar */}

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
            <div className="hidden items-center gap-2 sm:flex">
              <Check className="size-4 text-emerald-400" />

              <span className="text-[10px] text-slate-500">
                Remember to save your changes before leaving this page.
              </span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadData()}
                disabled={saving || uploadingIndex !== null}
                className={buttonSecondary}
              >
                Discard Changes
              </button>

              <button
                type="submit"
                disabled={saving || uploadingIndex !== null}
                className={`${buttonPrimary} min-w-[145px] px-5 py-3 shadow-lg shadow-blue-500/20`}
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
