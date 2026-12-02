"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { DateTimePicker } from "@/components/admin-ui/date-time-picker";
import type { Tables } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  adminFocusRing,
} from "@/features/admin/ui/form/controls";
import { isoToWibLocal } from "@/features/admin/events/schema";

const ICON_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-ink transition-colors hover:bg-admin-surface active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

const REMOVE_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-danger transition-colors hover:bg-admin-rose-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

interface SessionRowState {
  id: string;
  stage: string;
  starts_at_local: string;
  title: string;
  description: string;
}

export interface SessionsEditorProps {
  initialSessions: Tables<"event_sessions">[];
  error?: string;
  disabled?: boolean;
}

const MAX_SESSIONS = 20;

export function SessionsEditor({
  initialSessions,
  error,
  disabled,
}: SessionsEditorProps) {
  const baseId = useId();
  const nextIdRef = useRef(initialSessions.length);
  const [rows, setRows] = useState<SessionRowState[]>(() =>
    initialSessions.map((session, idx) => ({
      id: session.id || `${baseId}-${idx}`,
      stage: session.stage ? String(session.stage) : "",
      starts_at_local: isoToWibLocal(session.starts_at),
      title: session.title,
      description: session.description ?? "",
    })),
  );

  function addRow() {
    if (disabled || rows.length >= MAX_SESSIONS) return;
    const seq = nextIdRef.current++;
    setRows((prev) => [
      ...prev,
      {
        id: `${baseId}-${seq}`,
        stage: "",
        starts_at_local: "",
        title: "",
        description: "",
      },
    ]);
  }

  function updateRow<K extends keyof SessionRowState>(
    index: number,
    key: K,
    value: SessionRowState[K],
  ) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    );
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  function moveRow(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    setRows((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return next;
    });
  }

  const serialized = JSON.stringify(
    rows.map((row) => ({
      stage: row.stage,
      starts_at_local: row.starts_at_local,
      title: row.title,
      description: row.description,
    })),
  );

  const canAdd = !disabled && rows.length < MAX_SESSIONS;

  return (
    <fieldset className="space-y-3">
      <input type="hidden" name="event_sessions" value={serialized} />

      <div className="flex items-center justify-between gap-2">
        <legend className="admin-text-label text-admin-ink">
          Kurikulum &amp; jadwal sesi
        </legend>
        <span className="admin-text-chip font-normal text-admin-text-secondary">
          {rows.length}/{MAX_SESSIONS}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-admin-inner border border-dashed border-admin-line bg-admin-surface/40 px-4 py-4 admin-text-body text-admin-text-secondary">
          Belum ada sesi kurikulum. Tambahkan sesi untuk kelas multi-pertemuan.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, index) => (
            <li
              key={row.id}
              className="space-y-3 rounded-admin-inner border border-admin-line bg-admin-surface/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="admin-text-label text-admin-ink">
                  Sesi {index + 1}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveRow(index, "up")}
                    disabled={disabled || index === 0}
                    aria-label={`Geser naik sesi ${index + 1}`}
                    title="Geser naik"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRow(index, "down")}
                    disabled={disabled || index === rows.length - 1}
                    aria-label={`Geser turun sesi ${index + 1}`}
                    title="Geser turun"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    disabled={disabled}
                    aria-label={`Hapus sesi ${index + 1}`}
                    title="Hapus sesi"
                    className={cn(REMOVE_BTN_CLASS, adminFocusRing)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                  <label
                    htmlFor={`${row.id}-title`}
                    className="block admin-text-chip font-medium text-admin-text-secondary"
                  >
                    Judul sesi<span className="ml-1 text-admin-danger">*</span>
                  </label>
                  <AdminInput
                    id={`${row.id}-title`}
                    value={row.title}
                    maxLength={120}
                    placeholder="Mis. Sesi 1: Problem Discovery & User Interview"
                    disabled={disabled}
                    onChange={(e) => updateRow(index, "title", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`${row.id}-starts`}
                    className="block admin-text-chip font-medium text-admin-text-secondary"
                  >
                    Jadwal mulai (WIB)
                    <span className="ml-1 text-admin-danger">*</span>
                  </label>
                  <DateTimePicker
                    id={`${row.id}-starts`}
                    value={row.starts_at_local}
                    disabled={disabled}
                    onValueChange={(val) =>
                      updateRow(index, "starts_at_local", val)
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`${row.id}-stage`}
                    className="block admin-text-chip font-medium text-admin-text-secondary"
                  >
                    Tahap (opsional)
                  </label>
                  <AdminSelect
                    id={`${row.id}-stage`}
                    value={row.stage}
                    disabled={disabled}
                    onValueChange={(val) => updateRow(index, "stage", val)}
                    options={[
                      { value: "", label: "Tanpa tahap" },
                      { value: "1", label: "Tahap 1" },
                      { value: "2", label: "Tahap 2" },
                      { value: "3", label: "Tahap 3" },
                      { value: "4", label: "Tahap 4" },
                      { value: "5", label: "Tahap 5" },
                    ]}
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label
                    htmlFor={`${row.id}-desc`}
                    className="block admin-text-chip font-medium text-admin-text-secondary"
                  >
                    Ringkasan sesi (opsional)
                  </label>
                  <AdminTextarea
                    id={`${row.id}-desc`}
                    value={row.description}
                    maxLength={240}
                    placeholder="Materi singkat yang dipelajari di sesi ini…"
                    disabled={disabled}
                    onChange={(e) =>
                      updateRow(index, "description", e.target.value)
                    }
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div>
        <button
          type="button"
          onClick={addRow}
          disabled={!canAdd}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-admin-line bg-admin-canvas px-4 admin-text-body font-medium text-admin-ink transition-colors hover:bg-admin-surface active:bg-admin-surface-muted disabled:cursor-not-allowed disabled:opacity-40",
            adminFocusRing,
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah sesi</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="admin-text-chip font-normal text-admin-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
