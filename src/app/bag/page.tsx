"use client";

import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ParScreen } from "@/components/ParScreen";
import { ParHeader, ParIconButton } from "@/components/ParPrimitives";
import {
  IconBag,
  IconChevronRight,
  IconPlus,
  IconTrash,
} from "@/components/icons";
import { useTheme } from "@/components/ThemeProvider";
import { useClubs } from "@/lib/hooks/useClubs";
import { useSettings } from "@/lib/hooks/useSettings";
import { ClubEditorSheet, type DraftClub } from "@/components/ClubEditorSheet";
import { PAR_BRANDS } from "@/lib/theme";
import type { Club } from "@/types";

function GripIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <circle cx="9" cy="6" r="1.4" />
      <circle cx="15" cy="6" r="1.4" />
      <circle cx="9" cy="12" r="1.4" />
      <circle cx="15" cy="12" r="1.4" />
      <circle cx="9" cy="18" r="1.4" />
      <circle cx="15" cy="18" r="1.4" />
    </svg>
  );
}

function BagRow({
  club,
  editing,
  isLast,
  dragHandleProps,
  dragging,
  onTap,
  onDelete,
}: {
  club: Club;
  editing: boolean;
  isLast?: boolean;
  dragHandleProps?: {
    attributes: React.HTMLAttributes<HTMLDivElement>;
    listeners?: React.DOMAttributes<HTMLDivElement>;
  };
  dragging?: boolean;
  onTap: () => void;
  onDelete: () => void;
}) {
  const t = useTheme();
  const meta = [
    [club.brand, club.model].filter(Boolean).join(" "),
    club.loft != null ? `${club.loft}°` : null,
    club.shaft || null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 20px",
        borderBottom: isLast ? "none" : `1px solid ${t.hairline2}`,
        color: t.text,
        background: dragging ? t.surface2 : "transparent",
      }}
    >
      {editing && (
        <div
          {...dragHandleProps?.attributes}
          {...dragHandleProps?.listeners}
          aria-label={`Drag to reorder ${club.name}`}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 28,
            height: 36,
            color: t.text3,
            cursor: "grab",
            touchAction: "none",
            marginLeft: -4,
          }}
        >
          <GripIcon size={20} />
        </div>
      )}
      <button
        onClick={() => !editing && onTap()}
        style={{
          flex: 1,
          minWidth: 0,
          border: "none",
          background: "transparent",
          textAlign: "left",
          cursor: editing ? "default" : "pointer",
          fontFamily: "inherit",
          color: t.text,
          padding: 0,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: -0.1,
              color: t.text,
            }}
          >
            {club.name}
          </div>
          {meta && (
            <div
              style={{
                fontSize: 12,
                color: t.text2,
                marginTop: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {meta}
            </div>
          )}
        </div>
        <div style={{ textAlign: "right", minWidth: 64 }}>
          {club.yards > 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 4,
                justifyContent: "flex-end",
              }}
            >
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: -0.3,
                  fontVariantNumeric: "tabular-nums",
                  color: t.text,
                }}
              >
                {club.yards}
              </span>
              <span
                style={{ fontSize: 11, color: t.text3, fontWeight: 500 }}
              >
                yd
              </span>
            </div>
          ) : (
            <span
              style={{
                fontSize: 11,
                color: t.text3,
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: 0.4,
              }}
            >
              green
            </span>
          )}
        </div>
        {!editing && (
          <IconChevronRight size={16} style={{ color: t.text3 }} />
        )}
      </button>
      {editing && (
        <button
          onClick={onDelete}
          aria-label={`Delete ${club.name}`}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.danger,
            padding: 4,
            marginLeft: 4,
          }}
        >
          <IconTrash size={18} />
        </button>
      )}
    </div>
  );
}

function SortableBagRow({
  club,
  editing,
  isLast,
  onTap,
  onDelete,
}: {
  club: Club;
  editing: boolean;
  isLast?: boolean;
  onTap: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: club.id, disabled: !editing });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.9 : 1,
  };
  return (
    <div ref={setNodeRef} style={style}>
      <BagRow
        club={club}
        editing={editing}
        isLast={isLast}
        dragHandleProps={{ attributes, listeners }}
        dragging={isDragging}
        onTap={onTap}
        onDelete={onDelete}
      />
    </div>
  );
}

export default function BagPage() {
  const t = useTheme();
  const { clubs, addClub, updateClub, deleteClub, reorderClubs } = useClubs();
  const { settings, update } = useSettings();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<DraftClub | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 6 },
    }),
  );

  const customBrands = settings?.customBrands ?? [];
  const allBrands = Array.from(new Set([...PAR_BRANDS, ...customBrands]));

  const startNewClub = () =>
    setDraft({
      name: "",
      brand: "",
      model: "",
      loft: 30,
      yards: 150,
      shaft: "",
      isNew: true,
    });

  const openEdit = (c: Club) =>
    setDraft({
      id: c.id,
      name: c.name,
      brand: c.brand,
      model: c.model,
      loft: c.loft,
      yards: c.yards,
      shaft: c.shaft,
    });

  const saveDraft = async (d: DraftClub) => {
    if (d.id) {
      await updateClub(d.id, {
        name: d.name,
        brand: d.brand,
        model: d.model,
        loft: d.loft,
        yards: d.yards,
        shaft: d.shaft,
      });
    } else {
      await addClub({
        name: d.name,
        brand: d.brand,
        model: d.model,
        loft: d.loft,
        yards: d.yards,
        shaft: d.shaft,
      });
    }
    setDraft(null);
  };

  const addBrand = async (b: string) => {
    if (customBrands.includes(b) || PAR_BRANDS.includes(b)) return;
    await update({ customBrands: [...customBrands, b] });
  };

  const onDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = clubs.map((c) => c.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    const next = arrayMove(ids, from, to);
    await reorderClubs(next);
  };

  const empty = clubs.length === 0;

  return (
    <ParScreen
      tab="bag"
      overlay={
        draft && (
          <ClubEditorSheet
            club={draft}
            brands={allBrands}
            onAddBrand={addBrand}
            onClose={() => setDraft(null)}
            onSave={saveDraft}
          />
        )
      }
    >
      <ParHeader
        title="Bag"
        subtitle={empty ? "" : `${clubs.length} clubs`}
        right={
          !empty && (
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {!editing && (
                <ParIconButton onClick={startNewClub} ariaLabel="Add club">
                  <IconPlus size={18} strokeWidth={2.2} />
                </ParIconButton>
              )}
              <button
                onClick={() => setEditing((e) => !e)}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: t.accent,
                  fontFamily: "inherit",
                  fontSize: 15,
                  fontWeight: 600,
                  padding: "6px 8px",
                }}
              >
                {editing ? "Done" : "Edit"}
              </button>
            </div>
          )
        }
      />

      {empty ? (
        <div
          style={{
            marginInline: 16,
            background: t.surface,
            border: `1px solid ${t.hairline}`,
            borderRadius: 14,
            boxShadow: t.elev,
            padding: "48px 28px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: t.chip,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              color: t.text3,
            }}
          >
            <IconBag size={28} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>
            Set up your bag
          </div>
          <div
            style={{
              fontSize: 13,
              color: t.text2,
              lineHeight: 1.45,
              maxWidth: 260,
              margin: "0 auto",
            }}
          >
            Add the clubs you carry and your average yardage with each.
            A reference, not a recommendation.
          </div>
          <button
            onClick={startNewClub}
            style={{
              marginTop: 22,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              background: t.accent,
              color: "#fff",
              padding: "10px 18px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <IconPlus size={16} strokeWidth={2.4} />
            Add first club
          </button>
        </div>
      ) : (
        <div>
          <div
            style={{
              marginInline: 16,
              background: t.surface,
              border: `1px solid ${t.hairline}`,
              borderRadius: 14,
              boxShadow: t.elev,
              overflow: "hidden",
            }}
          >
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={clubs.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                {clubs.map((c, i) => (
                  <SortableBagRow
                    key={c.id}
                    club={c}
                    editing={editing}
                    isLast={i === clubs.length - 1 && editing}
                    onTap={() => openEdit(c)}
                    onDelete={() => deleteClub(c.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>

            {!editing && (
              <button
                onClick={startNewClub}
                style={{
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "14px 20px",
                  color: t.accent,
                  fontFamily: "inherit",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    border: `1.5px solid ${t.accent}`,
                    color: t.accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconPlus size={14} strokeWidth={2.4} />
                </div>
                Add club
              </button>
            )}
          </div>

          {editing && (
            <div
              style={{
                padding: "12px 20px 0",
                fontSize: 12,
                color: t.text2,
                fontWeight: 500,
                textAlign: "center",
              }}
            >
              Drag the grip to reorder · hold briefly on touch
            </div>
          )}

          <div style={{ height: 20 }} />
        </div>
      )}
    </ParScreen>
  );
}
