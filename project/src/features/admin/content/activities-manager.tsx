"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import { publicUrl } from "@/lib/supabase/storage";
import { EmptyState } from "@/features/admin/ui/empty-state";
import { MediaCard, MediaCardGrid } from "@/features/admin/ui/media-card";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { SortButtons } from "@/features/admin/ui/sort-buttons";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { ImageUpload } from "@/features/admin/ui/image-upload";
import { PublishToggle } from "@/features/admin/ui/publish-toggle";
import { FormDialog } from "@/features/admin/ui/form/form-dialog";
import { Field } from "@/features/admin/ui/form/fields";
import {
  AdminInput,
  AdminTextarea,
  CheckboxCard,
  adminFocusRing,
} from "@/features/admin/ui/form/controls";
import { cn } from "@/lib/utils";
import {
  moveActivity,
  removeActivity,
  saveActivity,
  setActivityPublished,
} from "@/features/admin/content/actions";

export function ActivitiesManager({
  initialRows,
}: {
  initialRows: Tables<"activities">[];
}) {
  const [editing, setEditing] = useState<Tables<"activities"> | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Tables<"activities"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isPending, startTransition] = useTransition();
  const [optimisticRows, setOptimisticPublished] = useOptimistic(
    initialRows,
    (rows, update: { id: string; is_published: boolean }) =>
      rows.map((r) =>
        r.id === update.id ? { ...r, is_published: update.is_published } : r,
      ),
  );

  const counts = {
    all: optimisticRows.length,
    active: optimisticRows.filter((r) => r.is_published).length,
    inactive: optimisticRows.filter((r) => !r.is_published).length,
  };
  const filteredRows =
    statusFilter === "all"
      ? optimisticRows
      : optimisticRows.filter((r) =>
          statusFilter === "active" ? r.is_published : !r.is_published,
        );

  function handleTogglePublished(row: Tables<"activities">, next: boolean) {
    setPendingId(row.id);
    startTransition(async () => {
      setOptimisticPublished({ id: row.id, is_published: next });
      const res = await setActivityPublished(row.id, next);
      setPendingId(null);
      if (res.ok) {
        toast.success(
          next ? `"${row.title}" diaktifkan.` : `"${row.title}" dinonaktifkan.`,
        );
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleSave(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await saveActivity(formData);
      if (res.ok) {
        toast.success(editing ? "Kegiatan diperbarui." : "Kegiatan ditambahkan.");
        setCreating(false);
        setEditing(null);
      } else {
        setErrorMessage(res.message);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      }
    });
  }

  function handleDelete() {
    if (!deleting) return;
    setDeleteError(null);
    startTransition(async () => {
      const res = await removeActivity(deleting.id);
      if (res.ok) {
        toast.success("Kegiatan dihapus.");
        setDeleting(null);
      } else {
        setDeleteError(res.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <TableToolbar
        filters={
          <div className="inline-flex flex-wrap rounded-full bg-admin-surface p-1">
            {(
              [
                { id: "all", label: `Semua (${counts.all})` },
                { id: "active", label: `Aktif (${counts.active})` },
                { id: "inactive", label: `Nonaktif (${counts.inactive})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={cn(
                  "h-9 cursor-pointer rounded-full px-4 admin-text-label transition-colors active:opacity-90",
                  adminFocusRing,
                  statusFilter === opt.id
                    ? "bg-admin-ink text-admin-on-ink"
                    : "text-admin-text-secondary hover:text-admin-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
        activeFilterCount={statusFilter === "all" ? 0 : 1}
        addLabel="Tambah Kegiatan"
        onAdd={() => {
          setErrorMessage(null);
          setFieldErrors({});
          setEditing(null);
          setCreating(true);
        }}
      />

      {filteredRows.length === 0 ? (
        <EmptyState
          title={
            optimisticRows.length === 0
              ? "Belum ada kegiatan"
              : "Tidak ada kegiatan di filter ini"
          }
          description="Tambahkan kartu kegiatan komunitas untuk ditampilkan di beranda."
        />
      ) : (
        <MediaCardGrid>
          {filteredRows.map((row, idx) => (
            <MediaCard
              key={row.id}
              imageUrl={row.image_path ? publicUrl(row.image_path) : null}
              imageAlt={row.image_caption ?? row.title}
              fallback={<span>{row.emoji ?? "•"}</span>}
              title={row.title}
              subtitle={row.image_caption ?? row.description}
              inactive={!row.is_published}
              footer={
                <div className="space-y-2.5">
                  <PublishToggle
                    checked={row.is_published}
                    pending={pendingId === row.id}
                    onCheckedChange={(next) => handleTogglePublished(row, next)}
                    label={row.title}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <SortButtons
                      isFirst={idx === 0}
                      isLast={idx === filteredRows.length - 1}
                      disabled={isPending || statusFilter !== "all"}
                      onMove={(dir) =>
                        startTransition(async () => {
                          const res = await moveActivity(row.id, dir);
                          if (!res.ok) toast.error(res.message);
                        })
                      }
                    />
                    <RowActions
                      onEdit={() => {
                        setErrorMessage(null);
                        setFieldErrors({});
                        setCreating(false);
                        setEditing(row);
                      }}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleting(row);
                      }}
                    />
                  </div>
                </div>
              }
            />
          ))}
        </MediaCardGrid>
      )}

      <FormDialog
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        title={editing ? "Ubah Kegiatan" : "Tambah Kegiatan"}
        size="md"
        mode={editing ? "edit" : "create"}
        isPending={isPending}
        errorMessage={errorMessage}
        onSubmit={handleSave}
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <Field
          label="Foto Kegiatan (opsional)"
          hint="Isi foto atau emoji (minimal salah satu). Disimpan ke folder activities/."
        >
          <ImageUpload
            key={editing?.id ?? "new-activity"}
            name="image"
            currentPath={editing?.image_path}
            maxDimension={1200}
            cropAspect={4 / 3}
            cropAspectLabel="4:3"
          />
        </Field>
        {editing?.image_path && (
          <CheckboxCard
            id="act-remove-image"
            name="remove_image"
            label="Hapus foto saat ini"
            description="Pastikan emoji terisi jika ingin menghapus foto."
            defaultChecked={false}
          />
        )}
        <Field
          label="Caption Foto (opsional)"
          htmlFor="act-caption"
          error={fieldErrors.image_caption}
        >
          <AdminInput
            id="act-caption"
            name="image_caption"
            maxLength={60}
            defaultValue={editing?.image_caption ?? ""}
            placeholder="Mis. Meetup Jakarta 2026"
          />
        </Field>
        <Field
          label="Emoji (opsional jika ada foto)"
          htmlFor="act-emoji"
          error={fieldErrors.emoji}
        >
          <AdminInput
            id="act-emoji"
            name="emoji"
            maxLength={8}
            defaultValue={editing?.emoji ?? ""}
            placeholder="Mis. 🎙️"
          />
        </Field>
        <Field label="Judul" htmlFor="act-title" required error={fieldErrors.title}>
          <AdminInput
            id="act-title"
            name="title"
            required
            maxLength={60}
            defaultValue={editing?.title ?? ""}
            placeholder="Mis. Sharing Session"
          />
        </Field>
        <Field
          label="Deskripsi"
          htmlFor="act-desc"
          required
          error={fieldErrors.description}
        >
          <AdminTextarea
            id="act-desc"
            name="description"
            required
            maxLength={200}
            defaultValue={editing?.description ?? ""}
          />
        </Field>
        <CheckboxCard
          id="act-published"
          name="is_published"
          label="Aktif"
          defaultChecked={editing ? editing.is_published : true}
        />
      </FormDialog>

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus kegiatan ini?"
        description={deleting ? `"${deleting.title}" akan dihapus.` : ""}
        onConfirm={handleDelete}
        loading={isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
