"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import { DataTable, StatusChip } from "@/features/admin/ui/data-table";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { SortButtons } from "@/features/admin/ui/sort-buttons";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { FormDialog } from "@/features/admin/ui/form/form-dialog";
import { Field } from "@/features/admin/ui/form/fields";
import { AdminInput, AdminSelect } from "@/features/admin/ui/form/controls";
import { adminFocusRing } from "@/features/admin/ui/styles";
import { cn } from "@/lib/utils";
import {
  PARTNER_KINDS,
  PARTNER_KIND_LABELS,
  type PartnerKind,
} from "@/features/admin/content/schemas";
import {
  movePartner,
  removePartner,
  savePartner,
} from "@/features/admin/content/actions";

type PartnerFilter = "all" | PartnerKind;

export function PartnersManager({
  initialRows,
}: {
  initialRows: Tables<"partners">[];
}) {
  const [kindFilter, setKindFilter] = useState<PartnerFilter>("all");
  const [editing, setEditing] = useState<Tables<"partners"> | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Tables<"partners"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(
    () => ({
      all: initialRows.length,
      partner: initialRows.filter((r) => r.kind === "partner").length,
      speaker_company: initialRows.filter((r) => r.kind === "speaker_company")
        .length,
    }),
    [initialRows],
  );

  const filteredRows = useMemo(() => {
    if (kindFilter === "all") return initialRows;
    return initialRows.filter((r) => r.kind === kindFilter);
  }, [initialRows, kindFilter]);

  function handleSave(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await savePartner(formData);
      if (res.ok) {
        toast.success(editing ? "Partner diperbarui." : "Partner ditambahkan.");
        setCreating(false);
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
                { id: "partner", label: `Kolaborasi (${counts.partner})` },
                {
                  id: "speaker_company",
                  label: `Praktisi yang sharing (${counts.speaker_company})`,
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKindFilter(opt.id)}
                className={cn(
                  "h-9 cursor-pointer rounded-full px-4 admin-text-label transition-colors active:opacity-90",
                  adminFocusRing,
                  kindFilter === opt.id
                    ? "bg-admin-ink text-admin-on-ink"
                    : "text-admin-text-secondary hover:text-admin-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
        addLabel="Tambah Partner"
        onAdd={() => {
          setErrorMessage(null);
          setFieldErrors({});
          setEditing(null);
          setCreating(true);
        }}
      />

      <DataTable
        rows={filteredRows}
        getRowKey={(r) => r.id}
        emptyTitle="Belum ada partner"
        columns={[
          {
            key: "name",
            header: "Nama Partner",
            cell: (row) => (
              <span className="font-medium text-admin-ink">{row.name}</span>
            ),
          },
          {
            key: "kind",
            header: "Jenis",
            cell: (row) => (
              <StatusChip tone={row.kind === "partner" ? "mint" : "lilac"}>
                {PARTNER_KIND_LABELS[row.kind as PartnerKind] ?? row.kind}
              </StatusChip>
            ),
          },
          {
            key: "url",
            header: "URL",
            cell: (row) => (
              <span className="admin-text-label font-normal text-admin-text-secondary">
                {row.url ?? "—"}
              </span>
            ),
          },
          {
            key: "order",
            header: "Urutan",
            cell: (row, idx) => (
              <SortButtons
                isFirst={idx === 0}
                isLast={idx === filteredRows.length - 1}
                disabled={isPending || kindFilter === "all"}
                onMove={(dir) =>
                  startTransition(async () => {
                    const res = await movePartner(row.id, dir);
                    if (!res.ok) toast.error(res.message);
                  })
                }
              />
            ),
          },
          {
            key: "actions",
            header: "Aksi",
            className: "text-right",
            cell: (row) => (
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
            ),
          },
        ]}
      />

      <FormDialog
        open={creating || editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        title={editing ? "Ubah Partner" : "Tambah Partner"}
        size="sm"
        mode={editing ? "edit" : "create"}
        isPending={isPending}
        errorMessage={errorMessage}
        onSubmit={handleSave}
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <Field label="Jenis" htmlFor="p-kind" required error={fieldErrors.kind}>
          <AdminSelect
            id="p-kind"
            name="kind"
            defaultValue={
              editing?.kind ?? (kindFilter === "all" ? "partner" : kindFilter)
            }
          >
            {PARTNER_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {PARTNER_KIND_LABELS[kind]}
              </option>
            ))}
          </AdminSelect>
        </Field>
        <Field label="Nama Partner" htmlFor="p-name" required error={fieldErrors.name}>
          <AdminInput
            id="p-name"
            name="name"
            required
            maxLength={60}
            defaultValue={editing?.name ?? ""}
          />
        </Field>
        <Field
          label="URL (opsional)"
          htmlFor="p-url"
          hint="Harus diawali https:// jika diisi."
          error={fieldErrors.url}
        >
          <AdminInput
            id="p-url"
            name="url"
            type="url"
            defaultValue={editing?.url ?? ""}
            placeholder="https://..."
          />
        </Field>
      </FormDialog>

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus partner ini?"
        description={deleting ? `"${deleting.name}" akan dihapus.` : ""}
        onConfirm={() => {
          if (!deleting) return;
          setDeleteError(null);
          startTransition(async () => {
            const res = await removePartner(deleting.id);
            if (res.ok) {
              toast.success("Partner dihapus.");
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
