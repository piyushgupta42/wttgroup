
"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Save } from "lucide-react";
import { AdminInput, AdminTextarea } from "../../../../components/admin/ui/AdminFormControls";

type ConnectForm = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
  networkLabel: string;
  networkTitle: string;
  networkDescription: string;
  emailLabel: string;
  email: string;
  emailDescription: string;
  formEyebrow: string;
  formHeading: string;
  submitButtonText: string;
  successMessage: string;
  formDescription: string;
  isActive: boolean;
  sixOfficesHeadingLine1: string;
  sixOfficesHeadingLine2: string;
  sixOfficesDescription: string;
  ctaText: string;
  
};

type Props = {
  initialData?: Partial<ConnectForm>;
  onSave: (data: ConnectForm) => void | Promise<void>;
  saving: boolean;
};

const defaultForm: ConnectForm = {
  eyebrow: "WTT / LET'S TALK",
  headingLine1: "LET'S",
  headingLine2: "CONNECT.",
  description:
    "Have a brief, an ambition or simply ideas you'd like to explore? We'd love to hear from you.",
  networkLabel: "WTT Network",
  networkTitle: "6 offices across India",
  networkDescription:
    "Mumbai · Delhi · Bengaluru · Chennai · Hyderabad · Kolkata",
  emailLabel: "Email us",
  email: "hello@wttgroup.in",
  emailDescription: "Let&apos;s Get Talking.",
  formEyebrow: "Something Brewing?",
  formHeading: "We Are All Ears",
  submitButtonText: "Send",
  successMessage: "Sent successfully",
  formDescription:
    "By sending this note, you agree to be contacted by the WTT Team regarding your request.",
  isActive: true,
  sixOfficesHeadingLine1: "SIX OFFICES",
  sixOfficesHeadingLine2: "ONE OUTLOOK",
  sixOfficesDescription:
    "North or South, East or West, our teams work across culture, creativity, technology and experiences. One Network. Six Offices. Countless Possibilities.",
  ctaText: "DROP IN FOR A COFFEE",

};

type FieldProps = {
  label: string;
  name: keyof ConnectForm;
  value: string;
  onChange: (name: keyof ConnectForm, value: string) => void;
};

function FormField({
  label,
  name,
  value,
  onChange,
}: FieldProps) {
  const id = `connect-${name}`;

  return <AdminInput id={id} name={name} label={label} value={value} onChange={(nextValue) => onChange(name, nextValue)} variant="light" />;
}

type TextareaFieldProps = FieldProps & {
  rows?: number;
};

function TextareaField({
  label,
  name,
  value,
  onChange,
  rows = 3,
}: TextareaFieldProps) {
  const id = `connect-${name}`;

  return <AdminTextarea id={id} name={name} label={label} value={value} onChange={(nextValue) => onChange(name, nextValue)} rows={rows} variant="light" />;
}

export default function ConnectEditor({
  initialData,
  onSave,
  saving,
}: Props) {
  const [form, setForm] = useState<ConnectForm>(() => ({
    ...defaultForm,
    ...initialData,
  }));

  // Only synchronize when the saved server data changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    setForm({
      ...defaultForm,
      ...initialData,
    });
  }, [initialData]);

  const update = (
    key: keyof ConnectForm,
    value: string | boolean
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    await onSave({ ...form });
  };

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
        <div className="rounded-xl bg-blue-50 p-3 text-[#007aff]">
          <MessageCircle size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Let&apos;s Connect
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage contact information and contact form content.
          </p>
        </div>
      </div>

      {/* SECTION CONTENT */}

      <section className="space-y-5">
        <div>
          <h3 className="font-bold text-gray-900">
            Section Content
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Update the heading and introduction displayed on the website.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Eyebrow"
            name="eyebrow"
            value={form.eyebrow}
            onChange={update}
          />

          <FormField
            label="Heading Line 1"
            name="headingLine1"
            value={form.headingLine1}
            onChange={update}
          />

          <FormField
            label="Heading Line 2"
            name="headingLine2"
            value={form.headingLine2}
            onChange={update}
          />

          <TextareaField
            label="Description"
            name="description"
            value={form.description}
            onChange={update}
          />
        </div>
      </section>

      {/* NETWORK DETAILS */}

      <section className="space-y-5 border-t border-gray-100 pt-6">
        <div>
          <h3 className="font-bold text-gray-900">
            Network Details
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Manage the network information shown beside your contact details.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Network Label"
            name="networkLabel"
            value={form.networkLabel}
            onChange={update}
          />

          <FormField
            label="Network Title"
            name="networkTitle"
            value={form.networkTitle}
            onChange={update}
          />

          <div className="md:col-span-2">
            <TextareaField
              label="Network Description"
              name="networkDescription"
              value={form.networkDescription}
              onChange={update}
            />
          </div>
        </div>
      </section>

      {/* EMAIL DETAILS */}

      <section className="space-y-5 border-t border-gray-100 pt-6">
        <div>
          <h3 className="font-bold text-gray-900">
            Email Details
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Update the email address and supporting text.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Email Label"
            name="emailLabel"
            value={form.emailLabel}
            onChange={update}
          />

          <FormField
            label="Email Address"
            name="email"
            value={form.email}
            onChange={update}
          />

          <div className="md:col-span-2">
            <TextareaField
              label="Email Description"
              name="emailDescription"
              value={form.emailDescription}
              onChange={update}
            />
          </div>
        </div>
      </section>

      {/* CONTACT FORM CONTENT */}

      <section className="space-y-5 border-t border-gray-100 pt-6">
        <div>
          <h3 className="font-bold text-gray-900">
            Contact Form Content
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Manage the heading, button and confirmation message.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Form Eyebrow"
            name="formEyebrow"
            value={form.formEyebrow}
            onChange={update}
          />

          <FormField
            label="Form Heading"
            name="formHeading"
            value={form.formHeading}
            onChange={update}
          />

          <FormField
            label="Submit Button Text"
            name="submitButtonText"
            value={form.submitButtonText}
            onChange={update}
          />

          <FormField
            label="Success Message"
            name="successMessage"
            value={form.successMessage}
            onChange={update}
          />

          <div className="md:col-span-2">
            <TextareaField
              label="Form Description / Consent Text"
              name="formDescription"
              value={form.formDescription}
              onChange={update}
            />
          </div>
        </div>
      </section>
      {/* write the form code form SIX OFFICES
ONE OUTLOOK
North or South, East or West, our teams work across culture, creativity, technology and experiences. One Network. Six Offices. Countless Possibilities.

DROP IN FOR A COFFEE */}
  <section className="space-y-5 border-t border-gray-100 pt-6">
        <div>
          <h3 className="font-bold text-gray-900">
            six offices one outlook
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Manage the heading, description and ctabox.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Six Form Heading1"
            name="sixOfficesHeadingLine1"
            value={form.sixOfficesHeadingLine1}
            onChange={update}
          />

          <FormField
            label="Six Form Heading2"
            name="sixOfficesHeadingLine2"
            value={form.sixOfficesHeadingLine2}
            onChange={update}
          />

          <TextareaField
            label="Six Form Description"
            name="sixOfficesDescription"
            value={form.sixOfficesDescription}
            onChange={update}
          />

          <FormField
            label="form Cta Text"
            name="ctaText"
            value={form.ctaText}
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
          Enable Let&apos;s Connect Section
        </span>
      </label>

      {/* SAVE */}

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#007aff] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Connect Section"}
        </button>
      </div>

    </div>
  );
}
