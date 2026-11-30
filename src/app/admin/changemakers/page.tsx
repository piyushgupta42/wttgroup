"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  Plus,
  Search,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  X,
} from "lucide-react";

import TeamMemberForm, {
  type TeamMemberFormData,
} from "./TeamMemberForm";

import TeamMemberTable from "./TeamMemberTable";
import TeamMemberSortable from "./TeamMemberSortable";
import { AdminNotice } from "../../../components/admin/ui/AdminFormControls";
import { apiRequest } from "../../../lib/api-client";
import ChangemakersHeroEditor from "./ChangemakersHeroEditor";

type TeamMember = TeamMemberFormData & {
  _id: string;
  createdAt?: string;
};

export default function ChangemakersAdminPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] =
    useState<TeamMember | null>(null);

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH TEAM MEMBERS
  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest<TeamMember[]>("/api/changemakers?admin=true", {
        cache: "no-store",
        credentials: "same-origin",
      });
      setMembers(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    fetchMembers();
  }, [fetchMembers]);

  // FILTER MEMBERS
  const filteredMembers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return members;
    }

    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(keyword) ||
        member.role.toLowerCase().includes(keyword)
    );
  }, [members, search]);

  // STATISTICS
  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) => member.isActive
  ).length;

  const inactiveMembers = members.filter(
    (member) => !member.isActive
  ).length;

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingMember(null);
    setError("");
  };

  // ADD MEMBER
  const handleAdd = () => {
    setEditingMember(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // EDIT MEMBER
  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // CREATE / UPDATE MEMBER
  const handleSubmit = async (
    data: TeamMemberFormData
  ) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const isEditing = Boolean(editingMember);

      const url = isEditing
        ? `/api/changemakers/${editingMember!._id}`
        : "/api/changemakers";

      await apiRequest<TeamMember>(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(data),
      });

      closeForm();

      setSuccess(
        isEditing
          ? "Team member updated successfully."
          : "Team member created successfully."
      );

      await fetchMembers();
    } catch (err) {
      throw err instanceof Error
        ? err
        : new Error("Unable to save team member.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE MEMBER
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this team member?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/api/changemakers/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      setSuccess("Team member deleted successfully.");

      await fetchMembers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete team member."
      );
    }
  };

  // REORDER MEMBERS
  const handleReorder = async (
    updatedMembers: Pick<TeamMember, "_id" | "displayOrder">[]
  ) => {
    try {
      setError("");
      setSuccess("");

      await apiRequest("/api/changemakers/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          members: updatedMembers.map((member) => ({
            id: member._id,
            displayOrder: member.displayOrder,
          })),
        }),
      });

      setSuccess("Team order updated successfully.");

      await fetchMembers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reorder members."
      );
    }
  };

  // ACTIVE / INACTIVE STATUS
  const handleToggleStatus = async (
    member: TeamMember
  ) => {
    try {
      setError("");
      setSuccess("");

      await apiRequest(`/api/changemakers/${member._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...member, isActive: !member.isActive }),
      });

      setSuccess(
        `${member.name} is now ${
          !member.isActive ? "active" : "inactive"
        }.`
      );

      await fetchMembers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update status."
      );
    }
  };

  return (
    <main className="min-h-screen px-4 py-8 text-slate-900 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-[1600px]">

        {/* PAGE HEADER */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#007aff]">
              <span className="h-px w-8 bg-[#007aff]" />
              WTT / ADMINISTRATION
            </div>

            <h1 className="text-3xl font-bold uppercase tracking-tight sm:text-4xl">
              Changemakers
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage the Changemakers page hero section and WTT team profiles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchMembers}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Members
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className="flex items-center gap-2 rounded-lg bg-[#007aff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              <Plus size={18} />
              Add Member
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <AdminNotice tone="error" className="mb-6 flex items-center justify-between gap-3">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </AdminNotice>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <AdminNotice tone="success" className="mb-6 flex items-center justify-between gap-3">
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </AdminNotice>
        )}

        {/* ================================================== */}
        {/* CHANGEMAKERS HERO SECTION EDITOR                    */}
        {/* ================================================== */}

        <section className="mb-10">
          <div className="mb-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#007aff]">
              <span className="h-px w-6 bg-[#007aff]" />
              Page Content
            </div>

            <h2 className="text-2xl font-bold">
              Hero Section
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Update the main heading, description, CTA and visual content displayed on the public Changemakers page.
            </p>
          </div>

          <ChangemakersHeroEditor />
        </section>

        {/* ================================================== */}
        {/* TEAM MEMBER STATISTICS                              */}
        {/* ================================================== */}

        <section className="mb-8">
          <div className="mb-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#007aff]">
              <span className="h-px w-6 bg-[#007aff]" />
              Team Management
            </div>

            <h2 className="text-2xl font-bold">
              Changemakers Directory
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage team profiles, designations, profile images and display order.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Members"
              value={totalMembers}
              icon={<Users size={21} />}
            />

            <StatCard
              title="Active Members"
              value={activeMembers}
              icon={<UserCheck size={21} />}
            />

            <StatCard
              title="Inactive Members"
              value={inactiveMembers}
              icon={<UserX size={21} />}
            />
          </div>
        </section>

        {/* ADD / EDIT MEMBER FORM */}
        {showForm && (
          <section className="mb-8">
            <TeamMemberForm
              initialData={editingMember}
              loading={saving}
              onSubmit={handleSubmit}
              onCancel={closeForm}
            />
          </section>
        )}

        {/* SEARCH AND MEMBER COUNT */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              Team Members
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredMembers.length} of {totalMembers} members
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or designation..."
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#007aff]"
            />
          </div>
        </div>

        {/* SORTABLE TEAM MEMBERS */}
        <div className="mb-8">
          <TeamMemberSortable
            members={filteredMembers}
            onReorder={handleReorder}
          />
        </div>

        {/* TEAM MEMBERS TABLE */}
        <TeamMemberTable
          members={filteredMembers}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
        />

        {/* FOOTER */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            WTT / THE CHANGEMAKERS
          </span>

          <span className="text-xs text-slate-400">
            Hero Content & Team Management System
          </span>
        </div>
      </div>
    </main>
  );
}

// STATISTICS CARD
function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#007aff]/40">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">
          {title}
        </span>

        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#007aff]/10 text-[#007aff]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold tabular-nums">
        {value}
      </p>
    </div>
  );
}
