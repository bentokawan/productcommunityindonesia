"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import { publicUrl } from "@/lib/supabase/storage";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { SortButtons } from "@/features/admin/ui/sort-buttons";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { ImageUpload } from "@/features/admin/ui/image-upload";
import { EmptyState } from "@/features/admin/ui/empty-state";
import { MediaCard, MediaCardGrid } from "@/features/admin/ui/media-card";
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
  moveCommunityGroup,
  removeCommunityGroup,
  saveCommunityGroup,
  setCommunityGroupPublished,
} from "@/features/admin/media/actions";

export function GroupsManager({
  initialRows,
}: {
  initialRows: Tables<"community_groups">[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tables<"community_groups"> | null>(
    null,
  );
  const [deleting, setDeleting] = useState<Tables<"community_groups"> | null>(
    null,
  );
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

  function handleTogglePublished(
    group: Tables<"community_groups">,
    next: boolean,
  ) {
    setPendingId(group.id);
    startTransition(async () => {
      setOptimisticPublished({ id: group.id, is_published: next });
      const res = await setCommunityGroupPublished(group.id, next);
      setPendingId(null);
      if (res.ok) {
        toast.success(
          next
            ? `"${group.name}" diaktifkan.`
            : `"${group.name}" dinonaktifkan.`,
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
      const res = await saveCommunityGroup(formData);
      if (res.ok) {
        toast.success(editing ? "Grup diperbarui." : "Grup ditambahkan.");
        setOpen(false);
        setEditing(null);
      } else {
        setErrorMessage(res.message);
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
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
        addLabel="Tambah Grup"
        onAdd={() => {
          setErrorMessage(null);
          setFieldErrors({});
          setEditing(null);
          setOpen(true);
        }}
      />

      {filteredRows.length === 0 ? (
        <EmptyState
          title={
            optimisticRows.length === 0
              ? "Belum ada grup komunitas"
              : "Tidak ada grup di filter ini"
          }
        />
      ) : (
        <MediaCardGrid>
          {filteredRows.map((group, idx) => (
            <MediaCard
              key={group.id}
              imageUrl={publicUrl(group.logo_path)}
              imageAlt={group.name}
              title={group.name}
              subtitle={group.description}
              inactive={!group.is_published}
              footer={
                <div className="space-y-2.5">
                  <PublishToggle
                    checked={group.is_published}
                    pending={pendingId === group.id}
                    onCheckedChange={(next) =>
                      handleTogglePublished(group, next)
                    }
                    label={group.name}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <SortButtons
                      isFirst={idx === 0}
                      isLast={idx === filteredRows.length - 1}
                      disabled={isPending || statusFilter !== "all"}
                      onMove={(dir) =>
                        startTransition(async () => {
                          const res = await moveCommunityGroup(group.id, dir);
                          if (!res.ok) toast.error(res.message);
                        })
                      }
                    />
                    <RowActions
                      onEdit={() => {
                        setErrorMessage(null);
                        setFieldErrors({});
                        setEditing(group);
                        setOpen(true);
                      }}
                      onDelete={() => {
                        setDeleteError(null);
                        setDeleting(group);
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
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) setEditing(null);
        }}
        title={editing ? "Ubah Grup" : "Tambah Grup"}
        size="lg"
        mode={editing ? "edit" : "create"}
        isPending={isPending}
        errorMessage={errorMessage}
        onSubmit={handleSave}
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <Field label="Logo Grup (1:1)" required={!editing}>
          <ImageUpload
            name="logo"
            currentPath={editing?.logo_path}
            required={!editing}
            maxDimension={512}
            cropAspect={1}
            cropAspectLabel="1:1"
          />
        </Field>
        <Field label="Nama Grup" htmlFor="grp-name" required error={fieldErrors.name}>
          <AdminInput
            id="grp-name"
            name="name"
            required
            maxLength={60}
            defaultValue={editing?.name ?? ""}
          />
        </Field>
        <Field
          label="Deskripsi"
          htmlFor="grp-desc"
          required
          error={fieldErrors.description}
        >
          <AdminTextarea
            id="grp-desc"
            name="description"
            required
            maxLength={200}
            defaultValue={editing?.description ?? ""}
          />
        </Field>
        <CheckboxCard
          id="grp-published"
          name="is_published"
          label="Aktif"
          defaultChecked={editing ? editing.is_published : true}
        />
      </FormDialog>

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(v) => {
          if (!v) setDeleting(null);
        }}
        title="Hapus grup ini?"
        description={deleting ? `"${deleting.name}" akan dihapus.` : ""}
        onConfirm={() => {
          if (!deleting) return;
          setDeleteError(null);
          startTransition(async () => {
            const res = await removeCommunityGroup(deleting.id);
            if (res.ok) {
              toast.success("Grup dihapus.");
              setDeleting(null);
            } else {
              setDeleteError(res.message);
            }
          });
        }}
        loading={isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
