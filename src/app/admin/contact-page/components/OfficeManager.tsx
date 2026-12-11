
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Pencil,
  Trash2,
  Save,
  X,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { AdminInput } from "../../../../components/admin/ui/AdminFormControls";

type Office = {
  _id: string;
  city: string;
  country: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  mapUrl: string;
  email: string;
  phone: string;
  displayOrder: number;
  isActive: boolean;
};

type OfficeForm = {
  city: string;
  country: string;
  address: string;
  latitude: string | number;
  longitude: string | number;
  mapUrl: string;
  email: string;
  phone: string;
  displayOrder: string | number;
  isActive: boolean;
};

const emptyOffice: OfficeForm = {
  city: "",
  country: "India",
  address: "",
  latitude: "",
  longitude: "",
  mapUrl: "",
  email: "",
  phone: "",
  displayOrder: 1,
  isActive: true,
};

export default function OfficeManager() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [form, setForm] = useState<OfficeForm>(emptyOffice);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOffices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/offices?admin=true", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load offices.");
      }

      setOffices(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load offices."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    loadOffices();
  }, []);

  const update = (key: keyof OfficeForm, value: string | boolean) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const resetForm = () => {
    setForm({
      ...emptyOffice,
      displayOrder: offices.length + 1,
    });
    setEditingId(null);
  };

  const editOffice = (office: Office) => {
    setEditingId(office._id);

    setForm({
      ...office,
      latitude: office.latitude ?? "",
      longitude: office.longitude ?? "",
    });

    setMessage("");
    setError("");
  };

  const saveOffice = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const latitude =
        form.latitude === "" ? null : Number(form.latitude);

      const longitude =
        form.longitude === "" ? null : Number(form.longitude);

      if (
        (latitude === null) !== (longitude === null)
      ) {
        throw new Error("Enter both latitude and longitude.");
      }

      if (
        latitude !== null &&
        (!Number.isFinite(latitude) ||
          latitude < -90 ||
          latitude > 90)
      ) {
        throw new Error("Latitude must be between -90 and 90.");
      }

      if (
        longitude !== null &&
        (!Number.isFinite(longitude) ||
          longitude < -180 ||
          longitude > 180)
      ) {
        throw new Error("Longitude must be between -180 and 180.");
      }

      const payload = {
        ...form,
        latitude,
        longitude,
        displayOrder: Number(form.displayOrder),
      };

      const response = await fetch(
        editingId
          ? `/api/offices/${editingId}`
          : "/api/offices",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save office.");
      }

      setMessage(result.message);
      resetForm();
      await loadOffices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save office."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteOffice = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this office?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`/api/offices/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete office.");
      }

      setMessage("Office deleted successfully.");
      await loadOffices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete office."
      );
    }
  };

  const seedOffices = async () => {
    try {
      setError("");
      setMessage("");

      const response = await fetch("/api/offices/seed", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to initialize offices.");
      }

      setMessage(`${result.created} offices initialized.`);
      await loadOffices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to initialize offices."
      );
    }
  };

  return (
    <div className="space-y-7">

      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
          SIX OFFICES
          ONE OUTLOOK
          </h2>
        </div>
        </div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#007aff]">
            <MapPin size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Office Locations</h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your six offices and map coordinates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadOffices}
            className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold"
          >
            <RefreshCw size={15} /> Refresh
          </button>

          <button
            onClick={seedOffices}
            className="rounded-xl border border-[#007aff] px-4 py-2.5 text-sm font-semibold text-[#007aff]"
          >
            Initialize Six Cities
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      {/* OFFICE FORM */}

      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-bold">
            {editingId ? "Edit Office" : "Add New Office"}
          </h3>

          {editingId && (
            <button onClick={resetForm} className="text-sm text-red-600">
              Cancel Editing
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["City Name", "city"],
            ["Country", "country"],
            ["Full Address", "address"],
            ["Email", "email"],
            ["Phone", "phone"],
            ["Google Maps URL", "mapUrl"],
            ["Latitude", "latitude"],
            ["Longitude", "longitude"],
            ["Display Order", "displayOrder"],
          ].map(([label, key]) => (
            <AdminInput
              key={key}
              label={label}
              variant="light"
              value={String(form[key as keyof OfficeForm] ?? "")}
              type={["latitude", "longitude", "displayOrder"].includes(key) ? "number" : "text"}
              step={["latitude", "longitude"].includes(key) ? "any" : undefined}
              onChange={(value) => update(key as keyof OfficeForm, value)}
            />
          ))}
        </div>

        <p className="mt-4 text-xs text-gray-500">
          Coordinates must be entered together. Offices without coordinates
          will not appear as map markers.
        </p>

        <label className="mt-5 flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => update("isActive", e.target.checked)}
            className="h-4 w-4 accent-[#007aff]"
          />
          <span className="text-sm font-semibold">
            Active office
          </span>
        </label>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={saveOffice}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-[#007aff] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Save size={16} />
            {saving
              ? "Saving..."
              : editingId
                ? "Update Office"
                : "Add Office"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              className="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm"
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* OFFICE LIST */}

      <div>
        <div className="mb-4 flex justify-between">
          <h3 className="font-bold">
            All Offices ({offices.length})
          </h3>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading offices...
          </p>
        ) : offices.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-gray-500">
            No offices found. Initialize the six cities to get started.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-4">City</th>
                  <th className="p-4">Coordinates</th>
                  <th className="p-4">Order</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {offices.map((office) => (
                  <tr key={office._id} className="border-t">
                    <td className="p-4">
                      <p className="font-semibold">{office.city}</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                        {office.address}
                      </p>
                    </td>

                    <td className="p-4 text-xs text-gray-600">
                      {office.latitude != null &&
                      office.longitude != null
                        ? `${office.latitude}, ${office.longitude}`
                        : "Not configured"}
                    </td>

                    <td className="p-4">{office.displayOrder}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          office.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {office.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => editOffice(office)}
                          title="Edit office"
                          className="rounded-lg border p-2 hover:bg-gray-100"
                        >
                          <Pencil size={15} />
                        </button>

                        {office.latitude != null &&
                          office.longitude != null && (
                            <a
                              href={`https://www.google.com/maps?q=${office.latitude},${office.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open Google Maps"
                              className="rounded-lg border p-2 hover:bg-gray-100"
                            >
                              <ExternalLink size={15} />
                            </a>
                          )}

                        <button
                          onClick={() => deleteOffice(office._id)}
                          title="Delete office"
                          className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
