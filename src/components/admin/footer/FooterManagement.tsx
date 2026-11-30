
"use client";

import { useEffect, useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  RefreshCw,
  // Globe,
  // Mail,
  //LayoutPanelBottom,
} from "lucide-react";
import { apiRequest } from "../../../lib/api-client";



// import {
//     FaFacebook,
//     FaInstagram,
//     FaLinkedin,
//     FaTwitter,
//   } from "react-icons/fa6";

type FooterLink = {
  _id?: string;
  label: string;
  href: string;
  isActive: boolean;
  order: number;
};

type SocialLink = {
  _id?: string;
  label: string;
  href: string;
  platform: string;
  isActive: boolean;
  order: number;
};

type FooterData = {
  _id?: string;
  leftHeading: string;
  centerHeading: string;
  description: string;
  exploreTitle: string;
  connectTitle: string;
  email: string;
  copyright: string;
  logo: string;
  companyLinks: FooterLink[];
  socialLinks: SocialLink[];
  isActive: boolean;
};

const initialData: FooterData = {
  leftHeading: "HAVE A\nBRAND\nTO MOVE?",
  centerHeading: "LET'S GET IT\nOUT THERE.",
  description:
    "Bring us your ambition. We'll bring in the possibilities.",
  exploreTitle: "EXPLORE",
  connectTitle: "CONNECT",
  email: "hello@wttgroup.in",
  copyright:
    "WALK THE TALK COMMUNICATIONS PVT. LTD. ALL RIGHTS RESERVED.",
  logo: "/images/WTT_Logo_Brand_Blue.png",
  companyLinks: [],
  socialLinks: [],
  isActive: true,
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500";

export default function FooterManagement() {
  const [form, setForm] = useState<FooterData>(initialData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [exists, setExists] = useState(false);

  const updateField = (
    field: keyof FooterData,
    value: unknown
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // FETCH FOOTER
  const fetchFooter = async () => {
    try {
      setLoading(true);

      const result = await apiRequest<FooterData | null>("/api/footer?admin=true", { cache: "no-store" });

      if (result.data) {
        setForm({
          ...initialData,
          ...result.data,
          companyLinks: result.data.companyLinks || [],
          socialLinks: result.data.socialLinks || [],
        });

        setExists(true);
      } else {
        setForm(initialData);
        setExists(false);
      }
    } catch (error) {
      console.error("FOOTER FETCH ERROR:", error);
      setMessage("Unable to load footer data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    fetchFooter();
  }, []);

  // SAVE FOOTER
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const url = exists
        ? `/api/footer/${form._id}`
        : "/api/footer";

      const result = await apiRequest<FooterData>(url, {
        method: exists ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      setForm({
        ...initialData,
        ...result.data,
      });

      setExists(true);
      setMessage(result.message || "Footer saved successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // ADD COMPANY LINK
  const addCompanyLink = () => {
    updateField("companyLinks", [
      ...form.companyLinks,
      {
        label: "",
        href: "",
        isActive: true,
        order: form.companyLinks.length,
      },
    ]);
  };

  const updateCompanyLink = (
    index: number,
    field: keyof FooterLink,
    value: unknown
  ) => {
    const updated = [...form.companyLinks];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    updateField("companyLinks", updated);
  };

  const removeCompanyLink = (index: number) => {
    updateField(
      "companyLinks",
      form.companyLinks.filter((_, i) => i !== index)
    );
  };

  // ADD SOCIAL LINK
  const addSocialLink = () => {
    updateField("socialLinks", [
      ...form.socialLinks,
      {
        label: "",
        href: "",
        platform: "linkedin",
        isActive: true,
        order: form.socialLinks.length,
      },
    ]);
  };

  const updateSocialLink = (
    index: number,
    field: keyof SocialLink,
    value: unknown
  ) => {
    const updated = [...form.socialLinks];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    updateField("socialLinks", updated);
  };

  const removeSocialLink = (index: number) => {
    updateField(
      "socialLinks",
      form.socialLinks.filter((_, i) => i !== index)
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-slate-600">
        <RefreshCw className="mr-2 animate-spin" size={18} />
        Loading footer...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-5 text-slate-900 md:p-8">

      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-blue-700">
            {/* <LayoutPanelBottom size={20} /> */}
            <span className="text-xs font-semibold uppercase tracking-widest">
              Website Settings
            </span>
          </div>

          <h1 className="text-2xl font-bold md:text-3xl">
            Footer Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your website footer content and social links.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchFooter}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* LEFT AND CENTER PANELS */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">
          <h2 className="mb-6 text-lg font-semibold">
            Footer Content
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>Left Heading</label>
              <textarea
                className={inputClass}
                rows={4}
                value={form.leftHeading}
                onChange={(e) =>
                  updateField("leftHeading", e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>Center Heading</label>
              <textarea
                className={inputClass}
                rows={4}
                value={form.centerHeading}
                onChange={(e) =>
                  updateField("centerHeading", e.target.value)
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
              />
            </div>
          </div>
        </section>

        {/* EXPLORE LINKS */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">

          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Explore Links
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage footer navigation links.
              </p>
            </div>

            <button
              type="button"
              onClick={addCompanyLink}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold hover:bg-blue-500"
            >
              <Plus size={15} /> Add Link
            </button>
          </div>

          <div className="mb-5">
            <label className={labelClass}>Section Title</label>
            <input
              className={inputClass}
              value={form.exploreTitle}
              onChange={(e) =>
                updateField("exploreTitle", e.target.value)
              }
            />
          </div>

          <div className="space-y-3">
            {form.companyLinks.map((link, index) => (
              <div
                key={link._id || index}
                className="grid gap-3 rounded-lg border border-slate-200 bg-black/20 p-4 md:grid-cols-[1fr_1.5fr_auto_auto]"
              >
                <input
                  className={inputClass}
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) =>
                    updateCompanyLink(index, "label", e.target.value)
                  }
                />

                <input
                  className={inputClass}
                  placeholder="URL / Path"
                  value={link.href}
                  onChange={(e) =>
                    updateCompanyLink(index, "href", e.target.value)
                  }
                />

                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={link.isActive}
                    onChange={(e) =>
                      updateCompanyLink(
                        index,
                        "isActive",
                        e.target.checked
                      )
                    }
                  />
                  Active
                </label>

                <button
                  type="button"
                  onClick={() => removeCompanyLink(index)}
                  className="rounded-lg p-2 text-red-700 hover:bg-red-500/10"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SOCIAL LINKS */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">

          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Social Media Links
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage your social media accounts.
              </p>
            </div>

            <button
              type="button"
              onClick={addSocialLink}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold"
            >
              <Plus size={15} /> Add Social
            </button>
          </div>

          <div className="mb-5">
            <label className={labelClass}>Section Title</label>
            <input
              className={inputClass}
              value={form.connectTitle}
              onChange={(e) =>
                updateField("connectTitle", e.target.value)
              }
            />
          </div>

          <div className="space-y-3">
            {form.socialLinks.map((social, index) => (
              <div
                key={social._id || index}
                className="grid gap-3 rounded-lg border border-slate-200 bg-black/20 p-4 md:grid-cols-[1fr_1fr_1.5fr_auto_auto]"
              >
                <input
                  className={inputClass}
                  placeholder="Platform name"
                  value={social.label}
                  onChange={(e) =>
                    updateSocialLink(index, "label", e.target.value)
                  }
                />

                <select
                  className={inputClass}
                  value={social.platform}
                  onChange={(e) =>
                    updateSocialLink(index, "platform", e.target.value)
                  }
                >
                  <option value="linkedin">LinkedIn</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="twitter">Twitter / X</option>
                </select>

                <input
                  className={inputClass}
                  placeholder="Social URL"
                  value={social.href}
                  onChange={(e) =>
                    updateSocialLink(index, "href", e.target.value)
                  }
                />

                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={social.isActive}
                    onChange={(e) =>
                      updateSocialLink(
                        index,
                        "isActive",
                        e.target.checked
                      )
                    }
                  />
                  Active
                </label>

                <button
                  type="button"
                  onClick={() => removeSocialLink(index)}
                  className="rounded-lg p-2 text-red-700 hover:bg-red-500/10"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT AND COPYRIGHT */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-7">

          <h2 className="mb-6 text-lg font-semibold">
            Contact & Branding
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className={labelClass}>Contact Email</label>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) =>
                  updateField("email", e.target.value)
                }
              />
            </div>

            <div>
              <label className={labelClass}>Footer Logo Path</label>
              <input
                className={inputClass}
                value={form.logo}
                onChange={(e) =>
                  updateField("logo", e.target.value)
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Copyright Text</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.copyright}
                onChange={(e) =>
                  updateField("copyright", e.target.value)
                }
              />
            </div>

          </div>
        </section>

        {/* PUBLISH */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">

          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                updateField("isActive", e.target.checked)
              }
              className="h-4 w-4 accent-blue-500"
            />
            Publish Footer
          </label>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:opacity-50"
          >
            <Save size={17} />
            {saving
              ? "Saving..."
              : exists
                ? "Update Footer"
                : "Create Footer"}
          </button>
        </section>

        {message && (
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            {message}
          </p>
        )}

      </form>
    </div>
  );
}
