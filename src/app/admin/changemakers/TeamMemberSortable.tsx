
"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import Image from "next/image";
import { GripVertical } from "lucide-react";

type SortableMember = {
  _id: string;
  name: string;
  role: string;
  image: string;
  displayOrder: number;
};

type Props = {
  members: SortableMember[];
  onReorder: (members: SortableMember[]) => Promise<void>;
};

export default function TeamMemberSortable({
  members,
  onReorder,
}: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = members.findIndex(
      (item) => item._id === active.id
    );

    const newIndex = members.findIndex(
      (item) => item._id === over.id
    );

    if (oldIndex === -1 || newIndex === -1) return;

    const updated = arrayMove(
      members,
      oldIndex,
      newIndex
    ).map((member, index) => ({
      ...member,
      displayOrder: index + 1,
    }));

    await onReorder(updated);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">

      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">
          Reorder Changemakers
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Drag members to change their display sequence.
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={members.map((member) => member._id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {members.map((member) => (
              <SortableRow
                key={member._id}
                member={member}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

    </div>
  );
}

function SortableRow({
  member,
}: {
  member: SortableMember;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: member._id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 ${
        isDragging ? "z-10 opacity-50" : ""
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${member.name}`}
        className="cursor-grab text-slate-400 active:cursor-grabbing"
      >
        <GripVertical size={20} />
      </button>

      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg">
        <Image
          src={member.image}
          alt={member.name}
          fill
          sizes="44px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">
          {member.name}
        </p>

        <p className="truncate text-xs text-slate-500">
          {member.role}
        </p>
      </div>

      <span className="text-xs text-slate-400">
        #{member.displayOrder}
      </span>
    </div>
  );
}
