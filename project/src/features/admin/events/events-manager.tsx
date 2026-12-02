"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/database.types";
import type { AdminEventRow } from "@/lib/queries/admin/content";
import { cn, formatEventDate, priceChipLabel } from "@/lib/utils";
import {
  getEventEndsAt,
  getEventPriceState,
  type EventPriceState,
} from "@/lib/events/state";
import { publicUrl } from "@/lib/supabase/storage";
import { StatusChip, type ChipTone } from "@/features/admin/ui/data-table";
import { EmptyState } from "@/features/admin/ui/empty-state";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";
import { RowActions } from "@/features/admin/ui/row-actions";
import { DeleteDialog } from "@/features/admin/ui/delete-dialog";
import { PublishToggle } from "@/features/admin/ui/publish-toggle";
import { AdminSelect, adminFocusRing } from "@/features/admin/ui/form/controls";
import {
  removeEvent,
  setEventPublished,
} from "@/features/admin/events/actions";

const PAGE_SIZE = 12;

function getPriceChip(
  state: EventPriceState,
  priceIdr: number,
): { tone: ChipTone; label: string } {
  switch (state) {
    case "selesai":
      return { tone: "neutral", label: "Selesai" };
    case "penuh":
      return { tone: "rose", label: "Penuh" };
    case "gratis":
      return { tone: "mint", label: "GRATIS" };
    case "berbayar":
      return { tone: "peach", label: priceChipLabel(priceIdr) };
  }
}

export function EventsManager({
  initialRows,
  categories,
}: {
  initialRows: AdminEventRow[];
  categories: Tables<"event_categories">[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<AdminEventRow | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [nowDate] = useState(() => new Date());
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [optimisticRows, setOptimisticPublished] = useOptimistic(
    initialRows,
    (rows, update: { id: string; is_published: boolean }) =>
      rows.map((r) =>
        r.id === update.id ? { ...r, is_published: update.is_published } : r,
      ),
  );

  function handleTogglePublished(row: AdminEventRow, next: boolean) {
    setPendingId(row.id);
    startTransition(async () => {
      setOptimisticPublished({ id: row.id, is_published: next });
      const res = await setEventPublished(row.id, next);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const nowMs = nowDate.getTime();
    return optimisticRows.filter((row) => {
      if (q) {
        const matches =
          row.title.toLowerCase().includes(q) ||
          row.edition_label.toLowerCase().includes(q) ||
          row.speakers.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (categoryFilter !== "all" && row.category_id !== categoryFilter) {
        return false;
      }
      if (statusFilter === "published" && !row.is_published) return false;
      if (statusFilter === "draft" && row.is_published) return false;
      if (
        statusFilter === "upcoming" &&
        new Date(row.starts_at).getTime() <= nowMs
      ) {
        return false;
      }
      if (
        statusFilter === "past" &&
        new Date(row.starts_at).getTime() > nowMs
      ) {
        return false;
      }
      return true;
    });
  }, [optimisticRows, search, categoryFilter, statusFilter, nowDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filtered.slice(offset, offset + PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : offset + 1;
  const rangeEnd = Math.min(offset + PAGE_SIZE, filtered.length);

  function resetFilters() {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <TableToolbar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari judul, edisi, pembicara…"
        addLabel="Tambah Webinar"
        addHref="/admin/events/new"
        activeFilterCount={
          (categoryFilter !== "all" ? 1 : 0) + (statusFilter !== "all" ? 1 : 0)
        }
        filters={
          <div className="flex flex-wrap gap-2">
            <AdminSelect
              value={categoryFilter}
              onValueChange={(val) => {
                setCategoryFilter(val);
                setPage(1);
              }}
              aria-label="Saring kategori"
              className="w-auto min-w-40"
              options={[
                { value: "all", label: "Semua kategori" },
                ...categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                })),
              ]}
            />
            <AdminSelect
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              aria-label="Saring status"
              className="w-auto min-w-37.5"
              options={[
                { value: "all", label: "Semua status" },
                { value: "published", label: "Aktif" },
                { value: "draft", label: "Nonaktif" },
                { value: "upcoming", label: "Akan datang" },
                { value: "past", label: "Sudah lewat" },
              ]}
            />
          </div>
        }
      />

      {initialRows.length === 0 ? (
        <EmptyState
          title="Belum ada webinar"
          description="Tambahkan webinar baru untuk ditampilkan di beranda dan arsip."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada hasil untuk filter ini"
          description="Coba ubah kata kunci pencarian atau pilih kategori dan status lain."
          action={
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
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {paginatedRows.map((row) => {
              const endsAt = getEventEndsAt({
                startsAt: row.starts_at,
                sessionStarts: (row.event_sessions ?? []).map(
                  (s) => s.starts_at,
                ),
              });
              const priceState = getEventPriceState(
                {
                  priceIdr: row.price_idr,
                  capacity: row.capacity,
                  participantCount: row.participant_count,
                  endsAt,
                },
                nowDate,
              );
              const priceChip = getPriceChip(priceState, row.price_idr);

              return (
                <div
                  key={row.id}
                  className="flex flex-col overflow-hidden rounded-admin-inner border border-admin-line bg-admin-canvas"
                >
                  <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-admin-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={publicUrl(row.poster_path)}
                      alt={row.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
                      <StatusChip tone={row.is_published ? "mint" : "neutral"}>
                        {row.is_published ? "Aktif" : "Nonaktif"}
                      </StatusChip>
                      <StatusChip tone={priceChip.tone}>
                        {priceChip.label}
                      </StatusChip>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="truncate admin-text-chip text-admin-text-secondary">
                        {row.edition_label} · {row.event_categories?.name ?? "—"}
                      </p>
                      <h3 className="mt-1 line-clamp-2 font-medium text-admin-ink">
                        {row.title}
                      </h3>
                      <p className="mt-1 truncate admin-text-label font-normal text-admin-text-secondary">
                        {row.speakers}
                      </p>
                      {row.capacity !== null && (
                        <p className="mt-2 inline-flex items-center gap-1.5 admin-text-chip font-normal text-admin-text-secondary">
                          <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {row.participant_count} / {row.capacity} peserta
                          </span>
                        </p>
                      )}
                      <div className="mt-3">
                        <PublishToggle
                          checked={row.is_published}
                          pending={pendingId === row.id}
                          onCheckedChange={(next) =>
                            handleTogglePublished(row, next)
                          }
                          label={row.title}
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-admin-line pt-3">
                      <span className="truncate admin-text-chip font-normal text-admin-text-secondary">
                        {formatEventDate(row.starts_at)}
                      </span>
                      <RowActions
                        onEdit={() => router.push(`/admin/events/${row.id}`)}
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleting(row);
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman webinar"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-line pt-4"
            >
              <p className="admin-text-chip font-normal text-admin-text-secondary">
                Menampilkan {rangeStart}–{rangeEnd} dari {filtered.length} webinar
              </p>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className={cn(
                    "inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-admin-line bg-admin-canvas px-3.5 admin-text-label text-admin-ink transition-colors hover:bg-admin-surface disabled:cursor-not-allowed disabled:opacity-40",
                    adminFocusRing,
                  )}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <span className="px-2 admin-text-chip font-medium text-admin-ink">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className={cn(
                    "inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-admin-line bg-admin-canvas px-3.5 admin-text-label text-admin-ink transition-colors hover:bg-admin-surface disabled:cursor-not-allowed disabled:opacity-40",
                    adminFocusRing,
                  )}
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(v) => {
          if (!v) setDeleting(null);
        }}
        title="Hapus webinar ini?"
        description={deleting ? `"${deleting.title}" akan dihapus.` : ""}
        onConfirm={() => {
          if (!deleting) return;
          setDeleteError(null);
          startTransition(async () => {
            const res = await removeEvent(deleting.id);
            if (res.ok) {
              toast.success("Webinar dihapus.");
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
