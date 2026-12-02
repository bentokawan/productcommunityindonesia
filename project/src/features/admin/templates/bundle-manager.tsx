"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import { formatPriceIdr, priceChipLabel } from "@/lib/utils";
import { DataTable, StatusChip } from "@/features/admin/ui/data-table";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { SortButtons } from "@/features/admin/ui/sort-buttons";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { FormDialog } from "@/features/admin/ui/form/form-dialog";
import { Field, FieldGrid } from "@/features/admin/ui/form/fields";
import {
  AdminInput,
  AdminTextarea,
  CheckboxCard,
} from "@/features/admin/ui/form/controls";
import {
  moveBundle,
  removeBundle,
  saveBundle,
} from "@/features/admin/templates/actions";

export function BundleManager({
  initialRows,
}: {
  initialRows: Tables<"template_bundles">[];
}) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Tables<"template_bundles"> | null>(
    null,
  );
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Tables<"template_bundles"> | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialRows;
    return initialRows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.eyebrow.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    );
  }, [initialRows, search]);

  function openCreate() {
    setErrorMessage(null);
    setFieldErrors({});
    setEditing(null);
    setCreating(true);
  }

  function openEdit(row: Tables<"template_bundles">) {
    setErrorMessage(null);
    setFieldErrors({});
    setCreating(false);
    setEditing(row);
  }

  function handleSave(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await saveBundle(formData);
      if (res.ok) {
        toast.success(
          editing ? "Paket bundle diperbarui." : "Paket bundle ditambahkan.",
        );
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
      const res = await removeBundle(deleting.id);
      if (res.ok) {
        toast.success("Paket bundle dihapus.");
        setDeleting(null);
      } else {
        setDeleteError(res.message);
      }
    });
  }

  function handleMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const res = await moveBundle(id, direction);
      if (!res.ok) {
        toast.error(res.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <TableToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul atau deskripsi paket…"
        addLabel="Tambah Bundle"
        onAdd={openCreate}
      />

      <DataTable
        rows={filtered}
        getRowKey={(r) => r.id}
        emptyTitle="Belum ada paket bundle"
        emptyDescription="Buat penawaran bundling beberapa template untuk tampil di katalog /template."
        columns={[
          {
            key: "bundle",
            header: "Paket Bundle",
            cell: (row) => (
              <div className="max-w-105">
                <p className="admin-text-chip font-medium text-admin-text-secondary">
                  {row.eyebrow}
                </p>
                <p className="mt-0.5 font-medium text-admin-ink">{row.title}</p>
                <p className="mt-0.5 line-clamp-1 admin-text-chip font-normal text-admin-text-secondary">
                  {row.description}
                </p>
              </div>
            ),
          },
          {
            key: "price",
            header: "Harga",
            cell: (row) => (
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip tone={row.price_idr === 0 ? "mint" : "peach"}>
                  {priceChipLabel(row.price_idr)}
                </StatusChip>
                {row.price_original_idr !== null && (
                  <span className="admin-text-chip font-normal text-admin-text-faint line-through">
                    {formatPriceIdr(row.price_original_idr)}
                  </span>
                )}
              </div>
            ),
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => (
              <StatusChip tone={row.is_published ? "mint" : "neutral"}>
                {row.is_published ? "Tampil" : "Disembunyikan"}
              </StatusChip>
            ),
          },
          {
            key: "order",
            header: "Urutan",
            cell: (row, idx) => (
              <SortButtons
                isFirst={idx === 0}
                isLast={idx === filtered.length - 1}
                disabled={isPending || search.trim().length > 0}
                onMove={(dir) => handleMove(row.id, dir)}
              />
            ),
          },
          {
            key: "actions",
            header: "Aksi",
            className: "text-right",
            cell: (row) => (
              <RowActions
                onEdit={() => openEdit(row)}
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
        title={editing ? "Ubah Paket Bundle" : "Tambah Paket Bundle"}
        subtitle="Penawaran paket pertama yang berstatus Tampil akan muncul di banner katalog /template."
        size="md"
        mode={editing ? "edit" : "create"}
        isPending={isPending}
        errorMessage={errorMessage}
        onSubmit={handleSave}
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}

        <Field
          label="Label atas (eyebrow)"
          htmlFor="bundle-eyebrow"
          required
          error={fieldErrors.eyebrow}
        >
          <AdminInput
            id="bundle-eyebrow"
            name="eyebrow"
            required
            maxLength={60}
            defaultValue={editing?.eyebrow ?? "PAKET HEMAT"}
            placeholder="Mis. PAKET HEMAT"
          />
        </Field>

        <Field
          label="Judul paket"
          htmlFor="bundle-title"
          required
          error={fieldErrors.title}
        >
          <AdminInput
            id="bundle-title"
            name="title"
            required
            maxLength={100}
            defaultValue={editing?.title ?? ""}
            placeholder="Mis. Full-Stack PM Template Bundle"
          />
        </Field>

        <Field
          label="Deskripsi singkat"
          htmlFor="bundle-description"
          required
          error={fieldErrors.description}
        >
          <AdminTextarea
            id="bundle-description"
            name="description"
            required
            maxLength={240}
            defaultValue={editing?.description ?? ""}
            placeholder="Jelaskan isi paket dan keuntungannya…"
          />
        </Field>

        <FieldGrid>
          <Field
            label="Harga aktif (IDR)"
            htmlFor="bundle-price"
            required
            hint="Isi 0 jika gratis."
            error={fieldErrors.price_idr}
          >
            <AdminInput
              id="bundle-price"
              name="price_idr"
              type="number"
              min={0}
              step={1000}
              required
              defaultValue={editing?.price_idr ?? 0}
            />
          </Field>

          <Field
            label="Harga coret (IDR)"
            htmlFor="bundle-price-original"
            hint="Opsional; harus lebih besar dari harga aktif."
            error={fieldErrors.price_original_idr}
          >
            <AdminInput
              id="bundle-price-original"
              name="price_original_idr"
              type="number"
              min={0}
              step={1000}
              defaultValue={editing?.price_original_idr ?? ""}
              placeholder="Mis. 350000"
            />
          </Field>
        </FieldGrid>

        <Field
          label="URL pembelian"
          htmlFor="bundle-purchase-url"
          hint="Opsional; harus diawali https://"
          error={fieldErrors.purchase_url}
        >
          <AdminInput
            id="bundle-purchase-url"
            name="purchase_url"
            type="url"
            maxLength={500}
            defaultValue={editing?.purchase_url ?? ""}
            placeholder="https://mayar.id/pci/..."
          />
        </Field>

        <CheckboxCard
          id="bundle-published"
          name="is_published"
          label="Tampilkan di situs"
          description="Nonaktifkan jika ingin menyembunyikan penawaran bundle ini sementara."
          defaultChecked={editing ? editing.is_published : true}
        />
      </FormDialog>

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus paket bundle ini?"
        description={
          deleting ? `"${deleting.title}" akan dihapus permanen.` : ""
        }
        onConfirm={handleDelete}
        loading={isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
