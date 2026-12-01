
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Inbox,
  Trash2,
  Archive,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Phone,
  Mail,
  MessageSquare,
  Clock,
  CheckCircle2,
  CircleDot,
  Loader2,
  CalendarDays,
  FileText,
  AlertCircle,
} from "lucide-react";
import { parseApiResponse } from "../../../../lib/api-client";

type EnquiryStatus =
  | "new"
  | "in-progress"
  | "contacted"
  | "closed";

type Enquiry = {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  message: string;
  status: EnquiryStatus;
  notes?: string;
  source?: string;
  createdAt: string | null;
};

type Stats = {
  total: number;
  new: number;
  inProgress: number;
  contacted: number;
  closed: number;
};

type ApiResult<T> = {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats?: Stats;
};

const initialStats: Stats = {
  total: 0,
  new: 0,
  inProgress: 0,
  contacted: 0,
  closed: 0,
};

const statusOptions: {
  value: EnquiryStatus;
  label: string;
}[] = [
  { value: "new", label: "New" },
  { value: "in-progress", label: "In Progress" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

function formatDate(date: string | null) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date: string | null) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusClass(status: string) {
  const styles: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 ring-blue-200",
    "in-progress":
      "bg-amber-50 text-amber-700 ring-amber-200",
    contacted:
      "bg-purple-50 text-purple-700 ring-purple-200",
    closed:
      "bg-emerald-50 text-emerald-700 ring-emerald-200",
  };

  return (
    styles[status] ||
    "bg-gray-100 text-gray-600 ring-gray-200"
  );
}

export default function ContactEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  const [stats, setStats] = useState<Stats>(initialStats);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filteredTotal, setFilteredTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState("");

  // Load enquiries
  const loadEnquiries = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          search,
          status,
        });

        const response = await fetch(
          `/api/contact-enquiries?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await parseApiResponse<ApiResult<Enquiry[]>>(
          response
        );

        setEnquiries(result.data || []);

        setFilteredTotal(
          result.pagination?.total || 0
        );

        setTotalPages(
          Math.max(1, result.pagination?.totalPages || 1)
        );

        setStats(result.stats || initialStats);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load enquiries."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    loadEnquiries();
  }, [loadEnquiries]);

  // Update enquiry
  const updateEnquiry = async (
    id: string,
    data: {
      status?: EnquiryStatus;
      notes?: string;
      isArchived?: boolean;
    }
  ) => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const response = await fetch(
        `/api/contact-enquiries/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await parseApiResponse<ApiResult<Enquiry>>(
        response
      );

      setSelected(null);
      setSuccessMessage(
        result.message || "Enquiry updated successfully."
      );

      await loadEnquiries();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update enquiry."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete enquiry
  const deleteEnquiry = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this enquiry? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `/api/contact-enquiries/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await parseApiResponse<ApiResult<{ id: string }>>(response);

      setSelected(null);

      setSuccessMessage(
        result.message || "Enquiry deleted successfully."
      );

      await loadEnquiries();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete enquiry."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Open enquiry details
  const openDetails = (item: Enquiry) => {
    setSelected(item);
    setNotes(item.notes || "");
    setError("");
    setSuccessMessage("");
  };

  // Statistics cards
  const statCards = [
    {
      label: "Total Enquiries",
      value: stats.total,
      icon: Inbox,
      color: "bg-blue-50 text-blue-600",
      description: "All active enquiries",
    },
    {
      label: "New",
      value: stats.new,
      icon: CircleDot,
      color: "bg-sky-50 text-sky-600",
      description: "Awaiting review",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Being handled",
    },
    {
      label: "Contacted",
      value: stats.contacted,
      icon: Phone,
      color: "bg-purple-50 text-purple-600",
      description: "Visitor contacted",
    },
    {
      label: "Closed",
      value: stats.closed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Completed enquiries",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-4 text-gray-900 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div>
          <Link
            href="/admin/contact-page"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#007aff]"
          >
            <ArrowLeft size={16} />
            Back to Contact Page
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-[#007aff]">
              <Inbox size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Contact Enquiries
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage and track messages received from your website.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadEnquiries(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#007aff] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
            }
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
            aria-label="Dismiss error message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {item.label}
              </p>

              <h2 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
                {item.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* SEARCH AND FILTER */}

      <div className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by name, mobile, email or message..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#007aff] focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label
              htmlFor="status-filter"
              className="text-sm font-medium text-gray-600"
            >
              Status:
            </label>

            <select
              id="status-filter"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="min-w-[170px] rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium text-gray-800 outline-none transition focus:border-[#007aff] focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">All statuses</option>

              {statusOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Enquiry List
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Review visitor messages and manage their status.
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600">
            {filteredTotal} results
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  Visitor
                </th>

                <th className="px-5 py-4 font-semibold">
                  Contact
                </th>

                <th className="px-5 py-4 font-semibold">
                  Message
                </th>

                <th className="px-5 py-4 font-semibold">
                  Status
                </th>

                <th className="px-5 py-4 font-semibold">
                  Date
                </th>

                <th className="px-5 py-4 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center"
                  >
                    <Loader2
                      size={26}
                      className="mx-auto animate-spin text-[#007aff]"
                    />

                    <p className="mt-3 text-sm text-gray-500">
                      Loading enquiries...
                    </p>
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Inbox size={25} />
                    </div>

                    <h3 className="mt-4 font-semibold text-gray-800">
                      No enquiries found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                enquiries.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-blue-50/40"
                  >
                    {/* VISITOR */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold uppercase text-[#007aff]">
                          {item.name?.trim()?.charAt(0) || "?"}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900">
                            {item.name || "Name not available"}
                          </p>

                          {/* <p className="mt-1 text-xs text-gray-400">
                            Website enquiry
                          </p> */}
                        </div>
                      </div>
                    </td>

                    {/* CONTACT */}

                    <td className="px-5 py-4">
                      {item.mobile ? (
                        <a
                          href={`tel:${item.mobile.replace(/[^\d+]/g, "")}`}
                          className="inline-flex items-center gap-2 font-medium text-gray-800 transition hover:text-[#007aff]"
                        >
                          <Phone
                            size={14}
                            className="text-gray-400"
                          />

                          {item.mobile}
                        </a>
                      ) : (
                        <span className="text-gray-400">
                          Mobile unavailable
                        </span>
                      )}

                      {item.email && (
                        <a
                          href={`mailto:${item.email}`}
                          className="mt-1 flex items-center gap-2 text-xs text-gray-500 hover:text-[#007aff]"
                        >
                          <Mail size={12} />
                          {item.email}
                        </a>
                      )}
                    </td>

                    {/* MESSAGE */}

                    <td className="max-w-[240px] px-5 py-4">
                      <p
                        className="truncate text-gray-600"
                        title={item.message}
                      >
                        {item.message || "No message"}
                      </p>
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${getStatusClass(item.status)}`}
                      >
                        {item.status.replace("-", " ")}
                      </span>
                    </td>

                    {/* DATE */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <CalendarDays
                          size={14}
                          className="text-gray-400"
                        />

                        <span className="whitespace-nowrap text-xs">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1 pl-5 text-xs text-gray-400">
                        {formatTime(item.createdAt)}
                      </p>
                    </td>

                    {/* ACTION */}

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetails(item)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#007aff]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col justify-between gap-4 border-t border-gray-100 p-4 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Showing {enquiries.length ? (page - 1) * 10 + 1 : 0}
            {" "}to{" "}
            {(page - 1) * 10 + enquiries.length}
            {" "}of {filteredTotal} enquiries
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-xs font-medium text-gray-600">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ENQUIRY DETAILS MODAL */}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving && !deleting) {
              setSelected(null);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Enquiry Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Review and manage visitor enquiry.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                disabled={saving || deleting}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-40"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-6 p-6">

              {/* VISITOR DETAILS */}

              <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-4 sm:flex-row sm:items-center">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl font-bold uppercase text-[#007aff]">
                  {selected.name?.trim()?.charAt(0) || "?"}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {selected.name || "Name not available"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Received on {formatDate(selected.createdAt)}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${getStatusClass(selected.status)}`}
                >
                  {selected.status.replace("-", " ")}
                </span>
              </div>

              {/* CONTACT INFORMATION */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Phone size={16} className="text-[#007aff]" />
                  Contact Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs font-medium text-gray-400">
                      Mobile Number
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="break-all text-sm font-semibold text-gray-800">
                        {selected.mobile || "Not provided"}
                      </p>

                      {selected.mobile && (
                        <a
                          href={`tel:${selected.mobile.replace(/[^\d+]/g, "")}`}
                          className="rounded-lg bg-blue-50 p-2 text-[#007aff] hover:bg-blue-100"
                          aria-label="Call visitor"
                        >
                          <Phone size={16} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4">
                    <p className="text-xs font-medium text-gray-400">
                      Email Address
                    </p>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="break-all text-sm font-semibold text-gray-800">
                        {selected.email || "Not provided"}
                      </p>

                      {selected.email && (
                        <a
                          href={`mailto:${selected.email}`}
                          className="rounded-lg bg-blue-50 p-2 text-[#007aff] hover:bg-blue-100"
                          aria-label="Email visitor"
                        >
                          <Mail size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* MESSAGE */}

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
                  <MessageSquare size={16} className="text-[#007aff]" />
                  Visitor Message
                </h3>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                    {selected.message || "No message provided."}
                  </p>
                </div>
              </div>

              {/* STATUS */}

              <div>
                <label
                  htmlFor="enquiry-status"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-900"
                >
                  <CircleDot size={16} className="text-[#007aff]" />
                  Enquiry Status
                </label>

                <select
                  id="enquiry-status"
                  value={selected.status}
                  onChange={(event) =>
                    setSelected({
                      ...selected,
                      status: event.target.value as EnquiryStatus,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#007aff] focus:ring-4 focus:ring-blue-50"
                >
                  {statusOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* ADMIN NOTES */}

              <div>
                <label
                  htmlFor="admin-notes"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-900"
                >
                  <FileText size={16} className="text-[#007aff]" />
                  Internal Admin Notes
                </label>

                <textarea
                  id="admin-notes"
                  rows={4}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={5000}
                  placeholder="Add follow-up details, call notes or internal comments..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#007aff] focus:ring-4 focus:ring-blue-50"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {notes.length}/5000 characters
                </p>
              </div>

              {/* SOURCE */}

              <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs text-gray-400">
                <span>
                  Source: {selected.source || "Website contact page"}
                </span>

                <span>
                  ID: {selected._id.slice(-8)}
                </span>
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="sticky bottom-0 flex flex-col justify-between gap-3 border-t border-gray-100 bg-white px-6 py-5 sm:flex-row sm:items-center">

              <button
                type="button"
                disabled={saving || deleting}
                onClick={() => deleteEnquiry(selected._id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}

                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  disabled={saving || deleting}
                  onClick={() =>
                    updateEnquiry(selected._id, {
                      isArchived: true,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <Archive size={16} />
                  Archive
                </button>

                <button
                  type="button"
                  disabled={saving || deleting}
                  onClick={() =>
                    updateEnquiry(selected._id, {
                      status: selected.status,
                      notes,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#007aff] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
