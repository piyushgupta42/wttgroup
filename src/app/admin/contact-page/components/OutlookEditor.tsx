
"use client";

import { useState } from "react";
import { Building2, Save } from "lucide-react";

type OutlookValue = string | boolean;
type OutlookData = Record<string, OutlookValue>;

type Props = {
  initialData: Record<string, unknown>;
  onSave: (data: OutlookData) => void;
  saving: boolean;
};

export default function OutlookEditor({
  initialData,
  onSave,
  saving,
}: Props) {
  const [form, setForm] = useState<OutlookData>(() =>
    Object.fromEntries(
      Object.entries(initialData).map(([key, value]) => [
        key,
        typeof value === "boolean" ? value : String(value ?? ""),
      ])
    )
  );

  const update = (key: string, value: OutlookValue) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#007aff] focus:ring-2 focus:ring-[#007aff]/10";

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
        <div className="rounded-xl bg-blue-50 p-3 text-[#007aff]">
          <Building2 size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold">
            Six Offices / One Outlook
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage the office network section.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          ["Eyebrow", "eyebrow"],
          ["Heading Line 1", "headingLine1"],
          ["Heading Line 2", "headingLine2"],
          ["Tagline", "tagline"],
          ["Footer Text", "footerText"],
        ].map(([label, key]) => (
          <div key={key} className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {label}
            </label>

            <input
              className={inputClass}
              value={String(form[key] ?? "")}
              onChange={(e) => update(key, e.target.value)}
            />
          </div>
        ))}

        <div className="space-y-2 md:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Section Description
          </label>

          <textarea
            rows={5}
            className={inputClass}
            value={String(form.description ?? "")}
            onChange={(e) =>
              update("description", e.target.value)
            }
          />
        </div>
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
        <input
          type="checkbox"
          checked={typeof form.isActive === "boolean" ? form.isActive : true}
          onChange={(e) =>
            update("isActive", e.target.checked)
          }
          className="h-4 w-4 accent-[#007aff]"
        />

        <span className="text-sm font-semibold">
          Enable Six Offices section
        </span>
      </label>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          onClick={() => onSave(form)}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#007aff] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Outlook Section"}
        </button>
      </div>
    </div>
  );
}
