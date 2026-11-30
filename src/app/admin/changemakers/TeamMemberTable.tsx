
"use client";

import Image from "next/image";
import {
  Edit,
  Trash2,
  Users,
} from "lucide-react";

import type { TeamMemberFormData } from "./TeamMemberForm";

type TeamMember = TeamMemberFormData & {
  _id: string;
  createdAt?: string;
};

type Props = {
  members: TeamMember[];
  loading: boolean;
  onEdit: (member: TeamMember) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (member: TeamMember) => void;
};

export default function TeamMemberTable({
  members,
  loading,
  onEdit,
  onDelete,
  onToggleStatus,
}: Props) {
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-[#007aff]" />
          <p className="mt-4 text-sm text-slate-500">
            Loading changemakers...
          </p>
        </div>
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
        <Users size={38} className="text-slate-400" />

        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          No Team Members Found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Add your first WTT changemaker to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* DESKTOP TABLE */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Member
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Designation
              </th>

              <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order
              </th>

              <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.06]">
            {members.map((member) => (
              <tr
                key={member._id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {member.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {member.linkedinUrl
                          ? "LinkedIn available"
                          : "No LinkedIn profile"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {member.role}
                </td>

                <td className="px-5 py-4 text-center text-sm text-slate-600">
                  {member.displayOrder}
                </td>

                <td className="px-5 py-4 text-center">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(member)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      member.isActive
                        ? "bg-green-500/10 text-green-700"
                        : "bg-red-500/10 text-red-700"
                    }`}
                  >
                    {member.isActive ? "Active" : "Inactive"}
                  </button>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {/* {member.linkedinUrl && (
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`LinkedIn profile of ${member.name}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-[#007aff] hover:text-white"
                      >
                        <Linkedin size={16} />
                      </a>
                    )} */}

                    <button
                      type="button"
                      onClick={() => onEdit(member)}
                      aria-label={`Edit ${member.name}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-[#007aff] hover:bg-[#007aff] hover:text-white"
                    >
                      <Edit size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(member._id)}
                      aria-label={`Delete ${member.name}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="divide-y divide-white/10 md:hidden">
        {members.map((member) => (
          <div key={member._id} className="p-4">
            <div className="flex gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-50">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-900">
                  {member.name}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {member.role}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                      member.isActive
                        ? "bg-green-500/10 text-green-700"
                        : "bg-red-500/10 text-red-700"
                    }`}
                  >
                    {member.isActive ? "Active" : "Inactive"}
                  </span>

                  <span className="text-xs text-slate-400">
                    Order: {member.displayOrder}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onToggleStatus(member)}
                className="text-xs font-medium text-[#007aff]"
              >
                Change Status
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(member)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-700"
                  aria-label={`Edit ${member.name}`}
                >
                  <Edit size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(member._id)}
                  className="rounded-lg border border-slate-200 p-2 text-red-700"
                  aria-label={`Delete ${member.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
