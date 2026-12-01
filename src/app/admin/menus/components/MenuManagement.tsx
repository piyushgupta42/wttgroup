
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  GripVertical,
  Eye,
  EyeOff,
  Menu as MenuIcon,
} from "lucide-react";

import type { MenuItem, MenuFormData } from "../../../../types/menu";

// SORTABLE MENU ROW
function SortableMenuRow({
  menu,
  onEdit,
  onDelete,
  onToggle,
}: {
  menu: MenuItem;
  onEdit: (menu: MenuItem) => void;
  onDelete: (menu: MenuItem) => void;
  onToggle: (menu: MenuItem) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: menu._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-wrap items-center gap-4 border-b border-slate-200 p-5 transition md:px-7 ${
        isDragging
          ? "z-20 bg-[#007aff]/10 shadow-xl"
          : "hover:bg-slate-50"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${menu.label}`}
        className="cursor-grab touch-none text-slate-400 hover:text-slate-900 active:cursor-grabbing"
      >
        <GripVertical size={20} />
      </button>

      <span className="text-xs font-medium text-[#007aff]">
        {menu.number}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-slate-900">
          {menu.label}
        </h3>

        <p className="mt-1 truncate text-xs text-slate-500">
          {menu.href}
        </p>
      </div>

      <span
        className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-wider ${
          menu.isActive
            ? "bg-green-500/10 text-green-700"
            : "bg-slate-50 text-slate-500"
        }`}
      >
        {menu.isActive ? "Active" : "Inactive"}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onToggle(menu)}
          title={menu.isActive ? "Deactivate" : "Activate"}
          className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-[#007aff] hover:text-slate-900"
        >
          {menu.isActive ? (
            <Eye size={16} />
          ) : (
            <EyeOff size={16} />
          )}
        </button>

        <button
          type="button"
          onClick={() => onEdit(menu)}
          title="Edit menu"
          className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-[#007aff] hover:text-slate-900"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(menu)}
          title="Delete menu"
          className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-500 hover:text-red-700"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}

const emptyForm: MenuFormData = {
  label: "",
  href: "",
  order: 1,
  isActive: true,
};

export default function MenuManagement() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<MenuFormData>(emptyForm);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  // GET ALL MENUS
  const fetchMenus = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/menus?admin=true", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to fetch menus");
      }

      setMenus(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- This effect intentionally syncs fetched or updated server data.
    fetchMenus();
  }, [fetchMenus]);

  // OPEN ADD MODAL
  const handleAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      order: menus.length + 1,
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (menu: MenuItem) => {
    setEditingId(menu._id);

    setForm({
      label: menu.label,
      href: menu.href,
      order: menu.order,
      isActive: menu.isActive,
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  // CREATE / UPDATE
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const isEdit = Boolean(editingId);

      const response = await fetch(
        isEdit ? `/api/menus/${editingId}` : "/api/menus",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        console.error("MENU API ERROR:", {
          status: response.status,
          response: result,
        });

        throw new Error(
          result?.message || `Server error (${response.status})`
        );
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      setMessage(
        isEdit
          ? "Menu updated successfully!"
          : "Menu created successfully!"
      );

      await fetchMenus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save menu"
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE MENU
  const handleDelete = async (menu: MenuItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${menu.label}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`/api/menus/${menu._id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete menu");
      }

      setMessage("Menu deleted successfully!");

      await fetchMenus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete menu"
      );
    }
  };

  // ACTIVATE / DEACTIVATE
  const handleToggle = async (menu: MenuItem) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`/api/menus/${menu._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          label: menu.label,
          href: menu.href,
          order: menu.order,
          isActive: !menu.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update status");
      }

      setMessage(
        menu.isActive
          ? "Menu deactivated successfully!"
          : "Menu activated successfully!"
      );

      await fetchMenus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update status"
      );
    }
  };

  // DRAG AND DROP
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = menus.findIndex(
      (item) => item._id === active.id
    );

    const newIndex = menus.findIndex(
      (item) => item._id === over.id
    );

    if (oldIndex === -1 || newIndex === -1) return;

    const previousMenus = menus;

    const reorderedMenus = arrayMove(
      menus,
      oldIndex,
      newIndex
    ).map((menu, index) => ({
      ...menu,
      order: index + 1,
      number: String(index + 1).padStart(2, "0"),
    }));

    setMenus(reorderedMenus);
    setReordering(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/menus/reorder", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          menuIds: reorderedMenus.map((menu) => menu._id),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to reorder menus");
      }

      setMenus(result.data);
      setMessage("Menu order saved successfully!");
    } catch (err) {
      setMenus(previousMenus);

      setError(
        err instanceof Error ? err.message : "Reordering failed"
      );
    } finally {
      setReordering(false);
    }
  };

  const activeCount = menus.filter(
    (menu) => menu.isActive
  ).length;

  return (
    <div className="min-h-screen bg-white p-5 text-slate-900 md:p-10">

      {/* HEADER */}
      <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#007aff]">
            WTT GROUP / ADMINISTRATION
          </p>

          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Menu Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and organize your website navigation.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-full bg-[#007aff] px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:bg-[#007aff]"
        >
          <Plus size={17} />
          Add New Menu
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {message && (
        <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Total Menus
          </p>
          <h2 className="mt-3 text-3xl font-semibold">
            {menus.length.toString().padStart(2, "0")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Active Menus
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-[#007aff]">
            {activeCount.toString().padStart(2, "0")}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Inactive Menus
          </p>
          <h2 className="mt-3 text-3xl font-semibold">
            {(menus.length - activeCount).toString().padStart(2, "0")}
          </h2>
        </div>

      </div>

      {/* MENU TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">

        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:p-7">
          <div>
            <h2 className="text-lg font-semibold">
              Website Navigation
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Drag and drop to change the display sequence.
            </p>
          </div>

          {reordering && (
            <span className="flex items-center gap-2 text-xs text-[#007aff]">
              <Loader2 size={14} className="animate-spin" />
              Saving order...
            </span>
          )}

          <button
            onClick={fetchMenus}
            disabled={loading || reordering}
            className="text-xs text-slate-500 hover:text-slate-900"
          >
            Refresh
          </button>
        </div>

        <div className="divide-y divide-white/[0.06]">

          {loading ? (
            <div className="flex justify-center p-16">
              <Loader2 className="animate-spin text-[#007aff]" />
            </div>
          ) : menus.length === 0 ? (
            <div className="p-16 text-center">
              <MenuIcon className="mx-auto mb-4 text-slate-400" size={32} />
              <h3 className="font-medium">No menus found</h3>
              <p className="mt-2 text-sm text-slate-500">
                Add your first website navigation menu.
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={menus.map((menu) => menu._id)}
                strategy={verticalListSortingStrategy}
              >
                {menus.map((menu) => (
                  <SortableMenuRow
                    key={menu._id}
                    menu={menu}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}

        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md">

          <div className="my-auto w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl md:p-9">

            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#007aff]">
                  WTT GROUP / NAVIGATION
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                  {editingId ? "Edit Menu" : "Add New Menu"}
                </h2>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-full border border-slate-200 p-3 transition hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Menu Name
                </label>

                <input
                  required
                  maxLength={60}
                  value={form.label}
                  onChange={(e) =>
                    setForm({ ...form, label: e.target.value })
                  }
                  placeholder="Example: About Us"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#007aff]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Menu URL
                </label>

                <input
                  required
                  maxLength={300}
                  value={form.href}
                  onChange={(e) =>
                    setForm({ ...form, href: e.target.value })
                  }
                  placeholder="Example: /about"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#007aff]"
                />

                <p className="mt-2 text-[10px] text-slate-400">
                  Enter an internal path beginning with /.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Display Order
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.order}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      order: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-[#007aff]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      isActive: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#007aff]"
                />

                <span className="text-sm text-slate-700">
                  Show this menu on website
                </span>
              </label>

              <div className="flex flex-col gap-3 pt-3 sm:flex-row">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-full border border-slate-200 px-6 py-4 text-xs uppercase tracking-wider text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#007aff] px-6 py-4 text-xs font-semibold uppercase tracking-wider transition hover:bg-[#007aff] disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Menu"
                      : "Save Menu"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
