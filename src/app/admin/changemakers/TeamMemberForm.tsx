
"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  Save,
  Upload,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export type TeamMemberFormData = {
  _id?: string;
  name: string;
  role: string;
  image: string;
  linkedinUrl: string;
  displayOrder: number;
  isActive: boolean;
};

type Props = {
  initialData?: TeamMemberFormData | null;
  loading?: boolean;
  onSubmit: (data: TeamMemberFormData) => Promise<void>;
  onCancel: () => void;
};

const initialForm: TeamMemberFormData = {
  name: "",
  role: "",
  image: "",
  linkedinUrl: "",
  displayOrder: 0,
  isActive: true,
};

export default function TeamMemberForm({
  initialData,
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const [form, setForm] = useState<TeamMemberFormData>(initialForm);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
const [preview, setPreview] = useState("");

const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    setForm(initialData || initialForm);
    setError("");
  }, [initialData]);

  const updateField = <K extends keyof TeamMemberFormData>(
    field: K,
    value: TeamMemberFormData[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };


  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const uploadData = new FormData();
      uploadData.append("file", file);

      // Use the configured base path, if your app is deployed under one.
      const basePath = (
        process.env.NEXT_PUBLIC_BASE_PATH || ""
      ).replace(/\/$/, "");

      const uploadUrl = `${basePath}/api/imageupload/team-image?admin=true`;

      console.log("Uploading image to:", uploadUrl);

      const response = await fetch(uploadUrl, {
        method: "POST",
        body: uploadData,
      });

      const responseText = await response.text();

      let result: {
        success?: boolean;
        message?: string;
        data?: {
          imageUrl?: string;
          filename?: string;
        };
      };

      try {
        result = JSON.parse(responseText);
      } catch {
        console.error("Non-JSON upload response:", {
          status: response.status,
          statusText: response.statusText,
          url: uploadUrl,
          response: responseText.slice(0, 1000),
        });

        throw new Error(
          `Upload API returned a non-JSON response. HTTP ${response.status}. Check the API URL and server logs.`
        );
      }

      if (!response.ok || !result.success || !result.data?.imageUrl) {
        throw new Error(result.message || "Image upload failed.");
      }

      // Save the returned image path in the form.
      updateField("image", result.data.imageUrl);

      // Show preview immediately.
      setPreview(
        `${basePath}${result.data.imageUrl}`
      );

      alert("Image uploaded successfully.");
    } catch (error) {
      console.error("Image upload error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to upload image."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };


  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.role.trim() || !form.image.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      form.linkedinUrl &&
      !/^https:\/\/(www\.)?linkedin\.com\//i.test(form.linkedinUrl)
    ) {
      setError("Please enter a valid LinkedIn URL.");
      return;
    }
    if (uploading) {
      setError("Please wait until the image upload finishes.");
      return;
    }

    try {

      await onSubmit({
        ...form,
        name: form.name.trim(),
        role: form.role.trim(),
        image: form.image.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        displayOrder: Number(form.displayOrder),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 sm:p-7">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {initialData ? "Edit Team Member" : "Add Team Member"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage WTT Changemakers information.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-full border border-slate-200 p-2 transition hover:bg-slate-50"
          aria-label="Close form"
        >
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* NAME */}
        <div>
          <label className="mb-2 block text-sm text-slate-700">
            Full Name *
          </label>

          <input
            type="text"
            required
            maxLength={100}
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Enter full name"
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#007aff]"
          />
        </div>

        {/* ROLE */}
        <div>
          <label className="mb-2 block text-sm text-slate-700">
            Designation *
          </label>

          <input
            type="text"
            required
            maxLength={150}
            value={form.role}
            onChange={(e) => updateField("role", e.target.value)}
            placeholder="VP - BUSINESS"
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#007aff]"
          />
        </div>

        {/* IMAGE */}
        {/* <div>
          <label className="mb-2 block text-sm text-slate-700">
            Profile Image Path *
          </label>

          <input
            type="text"
            required
            value={form.image}
            onChange={(e) => updateField("image", e.target.value)}
            placeholder="/images/teams/NAME.jpg"
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#007aff]"
          />

          <p className="mt-2 text-xs text-slate-500">
            Enter an existing public image path or hosted image URL.
          </p>

          {form.image && (
            <div className="mt-4 flex items-center gap-4 rounded-lg border border-slate-200 bg-black/20 p-3">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                <img
                  src={form.image}
                  alt="Team member preview"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <ImageIcon size={20} className="text-slate-400" />
              </div>

              <span className="text-xs text-slate-500">
                Image preview
              </span>
            </div>
          )}
        </div> */}
        {/* IMAGE UPLOAD */}
<div>
  <label className="mb-2 block text-sm text-slate-700">
    Profile Image *
  </label>

  <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleImageUpload}
    className="hidden"
  />

  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">

    <Upload className="mx-auto mb-3 text-[#007aff]" size={28} />

    <p className="text-sm text-slate-700">
      Upload team member photo
    </p>

    <p className="mt-1 text-xs text-slate-500">
      JPG, PNG, WebP · Maximum 5 MB
    </p>

    <button
      type="button"
      disabled={uploading || loading}
      onClick={() => fileInputRef.current?.click()}
      className="mt-4 rounded-lg bg-[#007aff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
    >
      {uploading ? (
        <span className="flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Uploading...
        </span>
      ) : (
        "Choose Image"
      )}
    </button>
  </div>

  {/* IMAGE PREVIEW */}
  {(preview || form.image) && (
    <div className="mt-4 rounded-lg border border-slate-200 bg-black/20 p-4">

      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-700">
          Image Preview
        </span>

        {uploading ? (
          <span className="text-xs text-yellow-400">
            Uploading...
          </span>
        ) : form.image ? (
          <span className="flex items-center gap-1 text-xs text-green-700">
            <CheckCircle2 size={14} />
            Uploaded
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-4">
        <Image
          src={preview || form.image}
          alt="Team member preview"
          width={96}
          height={96}
          sizes="96px"
          className="h-24 w-24 rounded-lg object-cover"
        />

        <div className="min-w-0">
          <p className="text-sm text-slate-700">
            Team member profile photo
          </p>

          <p className="mt-1 break-all text-xs text-slate-500">
            {form.image || "Uploading image..."}
          </p>

          <button
            type="button"
            disabled={uploading || loading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 text-xs text-[#007aff] hover:text-blue-700"
          >
            Replace Image
          </button>
        </div>
      </div>
    </div>
  )}
</div>

        {/* LINKEDIN */}
        <div>
          <label className="mb-2 block text-sm text-slate-700">
            LinkedIn Profile URL
          </label>

          <input
            type="url"
            value={form.linkedinUrl}
            onChange={(e) =>
              updateField("linkedinUrl", e.target.value)
            }
            placeholder="https://www.linkedin.com/in/profile/"
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#007aff]"
          />
        </div>

        {/* ORDER */}
        <div>
          <label className="mb-2 block text-sm text-slate-700">
            Display Order
          </label>

          <input
            type="number"
            min={0}
            value={form.displayOrder}
            onChange={(e) =>
              updateField("displayOrder", Number(e.target.value))
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#007aff]"
          />
        </div>

        {/* ACTIVE STATUS */}
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) =>
              updateField("isActive", e.target.checked)
            }
            className="h-4 w-4 accent-[#007aff]"
          />

          <span className="text-sm text-slate-700">
            Display this member on the public website
          </span>
        </label>

        {/* ERROR */}
        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#007aff] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50"
          >
            <Save size={16} />
            {loading
              ? "Saving..."
              : initialData
                ? "Update Member"
                : "Create Member"}
          </button>
        </div>
      </form>
    </div>
  );
}
