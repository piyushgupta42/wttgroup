"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Save,
  RefreshCw,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import { AdminInput, AdminTextarea } from "../../../components/admin/ui/AdminFormControls";
import { apiRequest } from "../../../lib/api-client";

type HeroForm = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  description: string;
  buttonText: string;
  buttonTarget: string;
  watermark: string;
  cardEyebrow: string;
  cardStatement1: string;
  cardStatement2: string;
  cardStatement3: string;
  cardHeading1: string;
  cardHeading2: string;
  cardHeading3: string;
  cardFooter: string;
  floatingLabel: string;
  floatingValue: string;
  isActive: boolean;
  teamMembersTitle1: string;
  teamMembersTitle2: string;
  teamMembersDescription: string;
};

const API_URL = "/api/changemakers-page";

const defaultHero: HeroForm = {
  eyebrow: "WTT / THE CHANGEMAKERS",
  headingLine1: "THE PEOPLE",
  headingLine2: "WHO",
  headingLine3: "WALK THE TALK.",
  description:
    "A collective of thinkers, creators and doers shaping ideas into meaningful impact.",
  buttonText: "MEET THE CHANGEMAKERS",
  buttonTarget: "#team",
  watermark: "WTT",
  cardEyebrow: "One Team",
  cardStatement1: "One Team",
  cardStatement2: "One Vision",
  cardStatement3: "One Promise.",
  cardHeading1: "Changemakers",
  cardHeading2: "Creating",
  cardHeading3: "Impact.",
  cardFooter: "WALK THE TALK",
  floatingLabel: "Our Force",
  floatingValue: "ONE",
  isActive: true,
  teamMembersTitle1: "CHANGE",
  teamMembersTitle2: "MAKERS",
  teamMembersDescription:
    "From strategy and creativity to client partnerships and on-ground execution, it takes committed people working together to bring every campaign to life. Meet the team that puts the WTT promise into action, every single day.",
};

export default function ChangemakersHeroEditor() {
  const [form, setForm] = useState<HeroForm>(defaultHero);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD HERO CONTENT
  const fetchHero = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result = await apiRequest<Partial<HeroForm>>(API_URL, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
        },
      });

      setForm({
        ...defaultHero,
        ...(result.data || {}),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Changemakers hero content."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    fetchHero();
  }, [fetchHero]);

  // UPDATE INPUT
  const updateField = <K extends keyof HeroForm>(
    field: K,
    value: HeroForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // SAVE HERO CONTENT
  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await apiRequest<Partial<HeroForm>>(API_URL, {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          hero: form,
        }),
      });

      setForm({
        ...defaultHero,
        ...(result.data || form),
      });

      setSuccess(
        result.message || "Hero section updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save hero content."
      );
    } finally {
      setSaving(false);
    }
  };

  // RESET TO DEFAULT VALUES IN THE FORM
  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all hero fields to their default values? Save to apply these changes."
    );

    if (!confirmed) return;

    setForm(defaultHero);
    setError("");
    setSuccess("Default values loaded. Click Save Changes to apply them.");
  };

  if (loading) {
    return (
      <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          Loading hero content...
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

      {/* EDITOR HEADER */}
      <div className="mb-7 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Changemakers Hero Content
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Manage the content displayed in the public hero section.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchHero}
            disabled={loading || saving}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Reload
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-700">
          {error}
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* VISIBILITY */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#007aff]/10 text-[#007aff]">
            {form.isActive ? <Eye size={19} /> : <EyeOff size={19} />}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">
              Hero Section Visibility
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {form.isActive
                ? "The hero section is visible on the public page."
                : "The hero section is hidden on the public page."}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={form.isActive}
          onClick={() => updateField("isActive", !form.isActive)}
          className={`relative h-7 w-12 rounded-full transition ${
            form.isActive ? "bg-[#007aff]" : "bg-white/20"
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
              form.isActive ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      {/* MAIN HERO CONTENT */}
      <EditorSection
        number="01"
        title="Main Hero Content"
        description="Main heading, introduction and call-to-action."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Eyebrow Text"
            value={form.eyebrow}
            onChange={(value) => updateField("eyebrow", value)}
          />

          <TextField
            label="Background Watermark"
            value={form.watermark}
            onChange={(value) => updateField("watermark", value)}
          />

          <TextField
            label="Heading Line 1"
            value={form.headingLine1}
            onChange={(value) => updateField("headingLine1", value)}
          />

          <TextField
            label="Heading Line 2"
            value={form.headingLine2}
            onChange={(value) => updateField("headingLine2", value)}
          />

          <TextField
            label="Heading Line 3"
            value={form.headingLine3}
            onChange={(value) => updateField("headingLine3", value)}
          />

          <TextField
            label="Button Text"
            value={form.buttonText}
            onChange={(value) => updateField("buttonText", value)}
          />

          <TextField
            label="Button Target"
            value={form.buttonTarget}
            onChange={(value) => updateField("buttonTarget", value)}
            placeholder="#team"
          />
        </div>

        <div className="mt-5">
          <TextAreaField
            label="Hero Description"
            value={form.description}
            onChange={(value) => updateField("description", value)}
          />
        </div>
      </EditorSection>

      {/* CENTRAL CARD */}
      <EditorSection
        number="02"
        title="Central Visual Card"
        description="Content displayed inside the central hero card."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Card Eyebrow"
            value={form.cardEyebrow}
            onChange={(value) => updateField("cardEyebrow", value)}
          />

          <TextField
            label="Card Footer"
            value={form.cardFooter}
            onChange={(value) => updateField("cardFooter", value)}
          />

          <TextField
            label="Statement 1"
            value={form.cardStatement1}
            onChange={(value) => updateField("cardStatement1", value)}
          />

          <TextField
            label="Statement 2"
            value={form.cardStatement2}
            onChange={(value) => updateField("cardStatement2", value)}
          />

          <TextField
            label="Statement 3"
            value={form.cardStatement3}
            onChange={(value) => updateField("cardStatement3", value)}
          />

          <TextField
            label="Card Heading 1"
            value={form.cardHeading1}
            onChange={(value) => updateField("cardHeading1", value)}
          />

          <TextField
            label="Card Heading 2"
            value={form.cardHeading2}
            onChange={(value) => updateField("cardHeading2", value)}
          />

          <TextField
            label="Card Heading 3"
            value={form.cardHeading3}
            onChange={(value) => updateField("cardHeading3", value)}
          />
        </div>
      </EditorSection>

      {/* FLOATING CARD */}
      <EditorSection
        number="03"
        title="Floating Card"
        description="Small floating card content displayed in the hero design."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Floating Card Label"
            value={form.floatingLabel}
            onChange={(value) => updateField("floatingLabel", value)}
          />

          <TextField
            label="Floating Card Value"
            value={form.floatingValue}
            onChange={(value) => updateField("floatingValue", value)}
          />
        </div>
      </EditorSection>

      {/* Team Member Change Makers */}
      <EditorSection
        number="04"
        title="CHANGE MAKERS"
        description="content displayed in the change makers."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Team Members Title"
            value={form.teamMembersTitle1}
            onChange={(value) => updateField("teamMembersTitle1", value)}
          />
          <TextField
            label="Team Members Title"
            value={form.teamMembersTitle2}
            onChange={(value) => updateField("teamMembersTitle2", value)}
          />

          <TextAreaField
            label="Team Members Description"
            value={form.teamMembersDescription}
            onChange={(value) => updateField("teamMembersDescription", value)}
          />
        </div>
      </EditorSection>

      {/* SAVE */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">
          Save your changes to update the public Changemakers page.
        </p>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#007aff] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <>
              <RefreshCw size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// REUSABLE SECTION
function EditorSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8 border-b border-slate-200 pb-8 last:border-0">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#007aff]/10 text-xs font-bold text-[#007aff]">
          {number}
        </span>

        <div>
          <h4 className="text-base font-semibold text-slate-900">
            {title}
          </h4>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

// TEXT INPUT
function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return <AdminInput label={label} value={value} onChange={onChange} placeholder={placeholder || `Enter ${label.toLowerCase()}`} controlClassName="rounded-lg bg-white focus:ring-0" labelClassName="text-xs font-medium normal-case tracking-normal text-slate-600" />;
}

// TEXTAREA
function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return <AdminTextarea label={label} value={value} onChange={onChange} rows={4} placeholder={`Enter ${label.toLowerCase()}`} controlClassName="rounded-lg bg-white focus:ring-0" labelClassName="text-xs font-medium normal-case tracking-normal text-slate-600" />;
}
