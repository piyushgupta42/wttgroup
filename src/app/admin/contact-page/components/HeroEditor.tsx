
"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Save } from "lucide-react";
import { AdminInput, AdminTextarea } from "../../../../components/admin/ui/AdminFormControls";

type HeroForm = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  description: string;
  footerText: string;
  mapLabel: string;
  mapDescription: string;
  scrollTarget: string;
  isActive: boolean;
};

type Props = {
  initialData?: Partial<HeroForm>;
  onSave: (data: HeroForm) => void | Promise<void>;
  saving: boolean;
};

const defaultForm: HeroForm = {
  eyebrow: "WTT / CONTACT US",
  headingLine1: "YOUR NEXT",
  headingLine2: "BIG IDEA",
  headingLine3: "STARTS HERE.",
  description: "Every great idea starts with a conversation.",
  footerText:
    "Mumbai / Delhi / Bengaluru / Chennai / Hyderabad / Kolkata",
  mapLabel: "WTT Network",
  mapDescription: "We are closer than you think.",
  scrollTarget: "contact-form",
  isActive: true,
};

type FieldProps = {
  label: string;
  name: keyof HeroForm;
  value: string;
  onChange: (name: keyof HeroForm, value: string) => void;
};

function HeroField({
  label,
  name,
  value,
  onChange,
}: FieldProps) {
  const id = `hero-${name}`;

  return <AdminInput id={id} name={name} label={label} value={value} onChange={(nextValue) => onChange(name, nextValue)} variant="light" />;
}

type TextareaProps = {
  label: string;
  name: keyof HeroForm;
  value: string;
  onChange: (name: keyof HeroForm, value: string) => void;
};

function HeroTextarea({
  label,
  name,
  value,
  onChange,
}: TextareaProps) {
  const id = `hero-${name}`;

  return <AdminTextarea id={id} name={name} label={label} value={value} onChange={(nextValue) => onChange(name, nextValue)} rows={3} variant="light" />;
}

export default function HeroEditor({
  initialData,
  onSave,
  saving,
}: Props) {
  const [form, setForm] = useState<HeroForm>(() => ({
    ...defaultForm,
    ...initialData,
  }));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    setForm({
      ...defaultForm,
      ...initialData,
    });
  }, [initialData]);

  const update = (
    key: keyof HeroForm,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
        <div className="rounded-xl bg-blue-50 p-3 text-[#007aff]">
            <ImageIcon size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Contact Hero Section
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage the main Contact Us banner and network visual content.
          </p>
        </div>
      </div>

      {/* HERO CONTENT */}

      <section className="space-y-5">
        <h3 className="font-bold text-gray-900">
          Hero Content
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <HeroField
            label="Eyebrow"
            name="eyebrow"
            value={form.eyebrow}
            onChange={update}
          />

          <HeroField
            label="Heading Line 1"
            name="headingLine1"
            value={form.headingLine1}
            onChange={update}
          />

          <HeroField
            label="Heading Line 2"
            name="headingLine2"
            value={form.headingLine2}
            onChange={update}
          />

          <HeroField
            label="Heading Line 3"
            name="headingLine3"
            value={form.headingLine3}
            onChange={update}
          />

          <div className="md:col-span-2">
            <HeroTextarea
              label="Description"
              name="description"
              value={form.description}
              onChange={update}
            />
          </div>

          <div className="md:col-span-2">
            <HeroField
              label="Footer Text"
              name="footerText"
              value={form.footerText}
              onChange={update}
            />
          </div>
        </div>
      </section>

      {/* NETWORK VISUAL */}

      <section className="space-y-5 border-t border-gray-100 pt-6">
        <h3 className="font-bold text-gray-900">
          Network Visual Content
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <HeroField
            label="Map Label"
            name="mapLabel"
            value={form.mapLabel}
            onChange={update}
          />

          <HeroField
            label="Map Description"
            name="mapDescription"
            value={form.mapDescription}
            onChange={update}
          />

          <HeroField
            label="Scroll Target ID"
            name="scrollTarget"
            value={form.scrollTarget}
            onChange={update}
          />
        </div>
      </section>

      {/* ENABLE / DISABLE */}

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(event) =>
            update("isActive", event.target.checked)
          }
          className="h-4 w-4 accent-[#007aff]"
        />

        <span className="text-sm font-semibold text-gray-800">
          Enable Hero Section
        </span>
      </label>

      {/* SAVE */}

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={() => onSave({ ...form })}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#007aff] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Hero Section"}
        </button>
      </div>

    </div>
  );
}
