"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Star } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import { STAGES } from "@/content/stages";
import { publicUrl } from "@/lib/supabase/storage";
import { cn, priceChipLabel } from "@/lib/utils";
import { DataTable, StatusChip } from "@/features/admin/ui/data-table";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { SortButtons } from "@/features/admin/ui/sort-buttons";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { AdminSelect, adminFocusRing } from "@/features/admin/ui/form/controls";
import {
  TEMPLATE_FORMAT_LABELS,
  type TemplateFormatValue,
} from "@/features/admin/templates/schema";
import {
  moveTemplate,
  removeTemplate,
  toggleTemplateFeatured,
  toggleTemplatePublished,
} from "@/features/admin/templates/actions";

function stageDisplay(stage: number): string {
  const found = STAGES.find((s) => s.n === stage);
  return found ? `Tahap ${String(found.n).padStart(2, "0")} · ${found.name}` : `Tahap ${stage}`;
}

export function TemplatesManager({
  initialRows,
}: {
  initialRows: Tables<"templates">[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState<Tables<"templates"> | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isFiltered =
    search.trim().length > 0 || stageFilter !== "all" || statusFilter !== "all";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialRows.filter((row) => {
      if (q) {
        const matches =
          row.title.toLowerCase().includes(q) ||
          row.summary.toLowerCase().includes(q) ||
          row.slug.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (stageFilter !== "all" && String(row.stage) !== stageFilter) {
        return false;
      }
      if (statusFilter === "published" && !row.is_published) return false;
      if (statusFilter === "draft" && row.is_published) return false;
      if (statusFilter === "featured" && !row.is_featured) return false;
      return true;
    });
  }, [initialRows, search, stageFilter, statusFilter]);

  function handleTogglePublished(row: Tables<"templates">) {
    const next = !row.is_published;
    startTransition(async () => {
      const res = await toggleTemplatePublished(row.id, next);
      if (res.ok) {
        toast.success(
          next
            ? `"${row.title}" ditampilkan di situs.`
            : `"${row.title}" disembunyikan dari situs.`,
        );
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleToggleFeatured(row: Tables<"templates">) {
    const next = !row.is_featured;
    startTransition(async () => {
      const res = await toggleTemplateFeatured(row.id, next);
      if (res.ok) {
        toast.success(
          next
            ? `"${row.title}" ditandai sebagai unggulan.`
            : `"${row.title}" dihapus dari unggulan.`,
        );
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const res = await moveTemplate(id, direction);
      if (!res.ok) {
        toast.error(res.message);
      }
    });
  }

  function handleDelete() {
    if (!deleting) return;
    setDeleteError(null);
    startTransition(async () => {
      const res = await removeTemplate(deleting.id);
      if (res.ok) {
        toast.success("Template dihapus.");
        setDeleting(null);
      } else {
        setDeleteError(res.message);
      }
    });
  }

  function resetFilters() {
    setSearch("");
    setStageFilter("all");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-6">
      <TableToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari judul, ringkasan, slug…"
        addLabel="Tambah Template"
        addHref="/admin/templates/new"
        filters={
          <div className="flex flex-wrap gap-2">
            <AdminSelect
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Saring tahap"
              className="w-auto min-w-44"
            >
              <option value="all">Semua tahap</option>
              {STAGES.map((st) => (
                <option key={st.n} value={String(st.n)}>
                  Tahap {String(st.n).padStart(2, "0")} · {st.name}
                </option>
              ))}
            </AdminSelect>
            <AdminSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Saring status"
              className="w-auto min-w-37.5"
            >
              <option value="all">Semua status</option>
              <option value="published">Tampil</option>
              <option value="draft">Disembunyikan</option>
              <option value="featured">Unggulan</option>
            </AdminSelect>
          </div>
        }
      />

      <DataTable
        rows={filtered}
        getRowKey={(r) => r.id}
        emptyTitle={
          initialRows.length === 0
            ? "Belum ada template"
            : "Tidak ada hasil untuk filter ini"
        }
        emptyDescription={
          initialRows.length === 0
            ? "Tambahkan template kerja PM untuk ditampilkan di katalog /template."
            : "Coba ubah kata kunci pencarian atau pilih tahap dan status lain."
        }
        emptyAction={
          initialRows.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas px-5 admin-text-body font-medium text-admin-ink transition-colors hover:bg-admin-surface active:bg-admin-surface-muted",
                adminFocusRing,
              )}
            >
              Reset filter
            </button>
          ) : undefined
        }
        columns={[
          {
            key: "template",
            header: "Template",
            cell: (row) => (
              <div className="flex items-start gap-3">
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-admin-textarea border border-admin-line bg-admin-surface">
                  {row.cover_path ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={publicUrl(row.cover_path)}
                      alt={row.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-admin-text-faint">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 max-w-80">
                  <p className="truncate font-medium text-admin-ink">
                    {row.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 admin-text-chip font-normal text-admin-text-secondary">
                    {row.summary}
                  </p>
                  <p className="mt-1 admin-text-chip font-normal text-admin-text-faint">
                    {row.formats
                      .map(
                        (f) =>
                          TEMPLATE_FORMAT_LABELS[f as TemplateFormatValue] ?? f,
                      )
                      .join(" · ")}
                  </p>
                </div>
              </div>
            ),
          },
          {
            key: "stage",
            header: "Tahap",
            cell: (row) => (
              <span className="admin-text-chip font-medium text-admin-ink">
                {stageDisplay(row.stage)}
              </span>
            ),
          },
          {
            key: "price",
            header: "Harga",
            cell: (row) => (
              <StatusChip tone={row.price_idr === 0 ? "mint" : "peach"}>
                {priceChipLabel(row.price_idr)}
              </StatusChip>
            ),
          },
          {
            key: "status",
            header: "Status & Unggulan",
            cell: (row) => (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTogglePublished(row)}
                  title={
                    row.is_published
                      ? "Klik untuk sembunyikan"
                      : "Klik untuk tampilkan"
                  }
                  className={cn(
                    "cursor-pointer rounded-full transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50",
                    adminFocusRing,
                  )}
                >
                  <StatusChip tone={row.is_published ? "mint" : "neutral"}>
                    {row.is_published ? "Tampil" : "Disembunyikan"}
                  </StatusChip>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleFeatured(row)}
                  aria-pressed={row.is_featured}
                  title={
                    row.is_featured
                      ? "Hapus dari unggulan beranda"
                      : "Jadikan unggulan di beranda"
                  }
                  className={cn(
                    "inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full px-2.5 admin-text-chip transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    adminFocusRing,
                    row.is_featured
                      ? "bg-admin-butter-soft text-admin-butter-ink"
                      : "border border-admin-line bg-admin-canvas text-admin-text-secondary hover:bg-admin-surface hover:text-admin-ink",
                  )}
                >
                  <Star
                    className={cn(
                      "h-3 w-3 shrink-0",
                      row.is_featured && "fill-current",
                    )}
                    aria-hidden="true"
                  />
                  <span>Unggulan</span>
                </button>
              </div>
            ),
          },
          {
            key: "order",
            header: "Urutan",
            cell: (row, idx) => (
              <SortButtons
                isFirst={idx === 0}
                isLast={idx === filtered.length - 1}
                disabled={isPending || isFiltered}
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
                onEdit={() => router.push(`/admin/templates/${row.id}`)}
                onDelete={() => {
                  setDeleteError(null);
                  setDeleting(row);
                }}
              />
            ),
          },
        ]}
      />

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus template ini?"
        description={
          deleting
            ? `"${deleting.title}" beserta isi dan FAQ khususnya akan dihapus permanen.`
            : ""
        }
        onConfirm={handleDelete}
        loading={isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
