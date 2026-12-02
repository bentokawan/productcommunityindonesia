"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import type { Tables } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";
import {
  AdminInput,
  AdminSelect,
  adminFocusRing,
} from "@/features/admin/ui/form/controls";
import { ImageUpload } from "@/features/admin/ui/image-upload";

const ICON_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-ink transition-colors hover:bg-admin-surface active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

const REMOVE_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-danger transition-colors hover:bg-admin-rose-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

interface SpeakerRowState {
  id: string;
  upload_key: string;
  kind: "speaker" | "mentor";
  name: string;
  role_title: string;
  photo_path: string | null;
}

export interface SpeakersEditorProps {
  initialSpeakers: Tables<"event_speakers">[];
  layout: "single" | "multi_session";
  error?: string;
  disabled?: boolean;
}

const MAX_SPEAKERS = 20;

export function SpeakersEditor({
  initialSpeakers,
  layout,
  error,
  disabled,
}: SpeakersEditorProps) {
  const baseId = useId();
  const nextIdRef = useRef(initialSpeakers.length);
  const [rows, setRows] = useState<SpeakerRowState[]>(() =>
    initialSpeakers.map((sp, idx) => ({
      id: sp.id || `${baseId}-${idx}`,
      upload_key: `speaker_photo_${idx}`,
      kind: sp.kind === "mentor" ? "mentor" : "speaker",
      name: sp.name,
      role_title: sp.role_title,
      photo_path: sp.photo_path,
    })),
  );

  function addRow() {
    if (disabled || rows.length >= MAX_SPEAKERS) return;
    const seq = nextIdRef.current++;
    setRows((prev) => [
      ...prev,
      {
        id: `${baseId}-${seq}`,
        upload_key: `speaker_photo_${seq}`,
        kind: "speaker",
        name: "",
        role_title: "",
        photo_path: null,
      },
    ]);
  }

  function updateRow<K extends keyof SpeakerRowState>(
    index: number,
    key: K,
    value: SpeakerRowState[K],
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
      kind: layout === "multi_session" ? row.kind : "speaker",
      name: row.name,
      role_title: row.role_title,
      photo_path: row.photo_path ?? "",
      upload_key: row.upload_key,
    })),
  );

  const canAdd = !disabled && rows.length < MAX_SPEAKERS;

  return (
    <fieldset className="space-y-3">
      <input type="hidden" name="event_speakers" value={serialized} />

      <div className="flex items-center justify-between gap-2">
        <legend className="admin-text-label text-admin-ink">
          Daftar pembicara{layout === "multi_session" ? " & mentor" : ""}
        </legend>
        <span className="admin-text-chip font-normal text-admin-text-secondary">
          {rows.length}/{MAX_SPEAKERS}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-admin-inner border border-dashed border-admin-line bg-admin-surface/40 px-4 py-4 admin-text-body text-admin-text-secondary">
          Belum ada pembicara. Tambahkan pembicara untuk ditampilkan di halaman detail.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, index) => (
            <li
              key={row.id}
              className="space-y-4 rounded-admin-inner border border-admin-line bg-admin-surface/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="admin-text-label text-admin-ink">
                  {layout === "multi_session" && row.kind === "mentor"
                    ? `Mentor ${index + 1}`
                    : `Pembicara ${index + 1}`}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveRow(index, "up")}
                    disabled={disabled || index === 0}
                    aria-label={`Geser naik pembicara ${index + 1}`}
                    title="Geser naik"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRow(index, "down")}
                    disabled={disabled || index === rows.length - 1}
                    aria-label={`Geser turun pembicara ${index + 1}`}
                    title="Geser turun"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    disabled={disabled}
                    aria-label={`Hapus pembicara ${index + 1}`}
                    title="Hapus pembicara"
                    className={cn(REMOVE_BTN_CLASS, adminFocusRing)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="space-y-2 md:col-span-3">
                  <span className="block admin-text-chip font-medium text-admin-text-secondary">
                    Foto (1:1, opsional)
                  </span>
                  <ImageUpload
                    key={`${row.id}-${row.photo_path ?? "empty"}`}
                    name={row.upload_key}
                    currentPath={row.photo_path}
                    maxDimension={800}
                    cropAspect={1}
                    cropAspectLabel="1:1"
                    hint="WebP/PNG/JPEG · maks. 2 MB"
                  />
                  {row.photo_path && (
                    <button
                      type="button"
                      onClick={() => updateRow(index, "photo_path", null)}
                      disabled={disabled}
                      className={cn(
                        "inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded-full border border-admin-line bg-admin-canvas px-3 admin-text-chip text-admin-danger transition-colors hover:bg-admin-rose-soft",
                        adminFocusRing,
                      )}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus foto tersimpan</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-9">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`${row.id}-name`}
                      className="block admin-text-chip font-medium text-admin-text-secondary"
                    >
                      Nama lengkap<span className="ml-1 text-admin-danger">*</span>
                    </label>
                    <AdminInput
                      id={`${row.id}-name`}
                      value={row.name}
                      maxLength={80}
                      placeholder="Mis. Nadia Putri"
                      disabled={disabled}
                      onChange={(e) => updateRow(index, "name", e.target.value)}
                    />
                  </div>

                  {layout === "multi_session" && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor={`${row.id}-kind`}
                        className="block admin-text-chip font-medium text-admin-text-secondary"
                      >
                        Peran di kelas
                      </label>
                      <AdminSelect
                        id={`${row.id}-kind`}
                        value={row.kind}
                        disabled={disabled}
                        onValueChange={(val) =>
                          updateRow(
                            index,
                            "kind",
                            val === "mentor" ? "mentor" : "speaker",
                          )
                        }
                        options={[
                          { value: "speaker", label: "Pembicara" },
                          { value: "mentor", label: "Mentor" },
                        ]}
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor={`${row.id}-role`}
                      className="block admin-text-chip font-medium text-admin-text-secondary"
                    >
                      Jabatan &amp; perusahaan
                      <span className="ml-1 text-admin-danger">*</span>
                    </label>
                    <AdminInput
                      id={`${row.id}-role`}
                      value={row.role_title}
                      maxLength={120}
                      placeholder="Mis. Senior Product Manager, Gojek"
                      disabled={disabled}
                      onChange={(e) =>
                        updateRow(index, "role_title", e.target.value)
                      }
                    />
                  </div>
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
          <span>Tambah pembicara</span>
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
