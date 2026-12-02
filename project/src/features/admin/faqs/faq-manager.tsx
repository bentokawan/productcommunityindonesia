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
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  CheckboxCard,
} from "@/features/admin/ui/form/controls";
import { moveFaq, removeFaq, saveFaq } from "@/features/admin/faqs/actions";

export interface FaqScopeOption {
  id: string;
  label: string;
}

type FaqScopeFilter = "all" | "home" | "event" | "template";
type FaqFormScope = "home" | "event" | "template";

function resolveRowScope(row: Tables<"faqs">): FaqFormScope {
  if (row.event_id) return "event";
  if (row.template_id) return "template";
  return "home";
}

export function FaqManager({
  initialRows,
  eventOptions = [],
  templateOptions = [],
}: {
  initialRows: Tables<"faqs">[];
  eventOptions?: FaqScopeOption[];
  templateOptions?: FaqScopeOption[];
}) {
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<FaqScopeFilter>("all");
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>("all");
  const [selectedTemplateFilter, setSelectedTemplateFilter] =
    useState<string>("all");
  const [formScope, setFormScope] = useState<FaqFormScope>("home");
  const [editing, setEditing] = useState<Tables<"faqs"> | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Tables<"faqs"> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const eventLabelMap = useMemo(
    () => new Map(eventOptions.map((o) => [o.id, o.label])),
    [eventOptions],
  );
  const templateLabelMap = useMemo(
    () => new Map(templateOptions.map((o) => [o.id, o.label])),
    [templateOptions],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialRows.filter((r) => {
      if (scopeFilter === "home" && (r.event_id || r.template_id)) {
        return false;
      }
      if (scopeFilter === "event") {
        if (!r.event_id) return false;
        if (selectedEventFilter !== "all" && r.event_id !== selectedEventFilter) {
          return false;
        }
      }
      if (scopeFilter === "template") {
        if (!r.template_id) return false;
        if (
          selectedTemplateFilter !== "all" &&
          r.template_id !== selectedTemplateFilter
        ) {
          return false;
        }
      }
      if (!q) return true;
      return (
        r.question.toLowerCase().includes(q) ||
        r.answer.toLowerCase().includes(q)
      );
    });
  }, [
    initialRows,
    search,
    scopeFilter,
    selectedEventFilter,
    selectedTemplateFilter,
  ]);

  const canReorder =
    search.trim().length === 0 &&
    (scopeFilter === "home" ||
      (scopeFilter === "event" && selectedEventFilter !== "all") ||
      (scopeFilter === "template" && selectedTemplateFilter !== "all"));

  function openCreate() {
    setErrorMessage(null);
    setFieldErrors({});
    setEditing(null);
    setFormScope(scopeFilter === "all" ? "home" : scopeFilter);
    setCreating(true);
  }

  function openEdit(row: Tables<"faqs">) {
    setErrorMessage(null);
    setFieldErrors({});
    setCreating(false);
    setFormScope(resolveRowScope(row));
    setEditing(row);
  }

  function handleSave(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await saveFaq(formData);
      if (res.ok) {
        toast.success(editing ? "FAQ diperbarui." : "FAQ ditambahkan.");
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
      const res = await removeFaq(deleting.id);
      if (res.ok) {
        toast.success("FAQ dihapus.");
        setDeleting(null);
      } else {
        setDeleteError(res.message);
      }
    });
  }

  function handleMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const res = await moveFaq(id, direction);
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
        searchPlaceholder="Cari pertanyaan…"
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <AdminSelect
              aria-label="Filter lokasi FAQ"
              value={scopeFilter}
              onChange={(e) => {
                const next = e.target.value as FaqScopeFilter;
                setScopeFilter(next);
                setSelectedEventFilter("all");
                setSelectedTemplateFilter("all");
              }}
              className="w-auto min-w-44"
            >
              <option value="all">Semua lokasi</option>
              <option value="home">Beranda</option>
              <option value="event">Event tertentu</option>
              <option value="template">Template tertentu</option>
            </AdminSelect>

            {scopeFilter === "event" && (
              <AdminSelect
                aria-label="Pilih event"
                value={selectedEventFilter}
                onChange={(e) => setSelectedEventFilter(e.target.value)}
                className="w-auto max-w-64"
              >
                <option value="all">Semua event</option>
                {eventOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </AdminSelect>
            )}

            {scopeFilter === "template" && (
              <AdminSelect
                aria-label="Pilih template"
                value={selectedTemplateFilter}
                onChange={(e) => setSelectedTemplateFilter(e.target.value)}
                className="w-auto max-w-64"
              >
                <option value="all">Semua template</option>
                {templateOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </AdminSelect>
            )}
          </div>
        }
        addLabel="Tambah FAQ"
        onAdd={openCreate}
      />

      <DataTable
        rows={filtered}
        getRowKey={(r) => r.id}
        emptyTitle="Belum ada FAQ"
        emptyDescription="Tambahkan pertanyaan yang sering diajukan anggota komunitas."
        columns={[
          {
            key: "question",
            header: "Pertanyaan",
            cell: (row) => (
              <div className="max-w-115">
                <p className="font-medium text-admin-ink">{row.question}</p>
                <p className="mt-0.5 line-clamp-1 admin-text-chip font-normal text-admin-text-secondary">
                  {row.answer}
                </p>
              </div>
            ),
          },
          {
            key: "scope",
            header: "Lokasi",
            cell: (row) => {
              if (row.event_id) {
                return (
                  <StatusChip tone="mint">
                    Event: {eventLabelMap.get(row.event_id) ?? "Event"}
                  </StatusChip>
                );
              }
              if (row.template_id) {
                return (
                  <StatusChip tone="lilac">
                    Template:{" "}
                    {templateLabelMap.get(row.template_id) ?? "Template"}
                  </StatusChip>
                );
              }
              return <StatusChip tone="neutral">Beranda</StatusChip>;
            },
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
                disabled={isPending || !canReorder}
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
        title={editing ? "Ubah FAQ" : "Tambah FAQ"}
        subtitle="Pilih apakah FAQ tampil di beranda, halaman event tertentu, atau halaman template tertentu."
        size="md"
        mode={editing ? "edit" : "create"}
        isPending={isPending}
        errorMessage={errorMessage}
        onSubmit={handleSave}
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}

        <Field label="Lokasi FAQ" htmlFor="faq-scope-type" required>
          <AdminSelect
            id="faq-scope-type"
            value={formScope}
            onChange={(e) => setFormScope(e.target.value as FaqFormScope)}
          >
            <option value="home">Beranda</option>
            <option value="event">Event tertentu</option>
            <option value="template">Template tertentu</option>
          </AdminSelect>
        </Field>

        {formScope === "event" ? (
          <>
            <Field
              label="Event"
              htmlFor="faq-event-id"
              required
              error={fieldErrors.event_id}
            >
              <AdminSelect
                id="faq-event-id"
                name="event_id"
                required
                defaultValue={
                  editing?.event_id ??
                  (selectedEventFilter !== "all" ? selectedEventFilter : "")
                }
              >
                <option value="">Pilih event…</option>
                {eventOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </AdminSelect>
            </Field>
            <input type="hidden" name="template_id" value="" />
          </>
        ) : formScope === "template" ? (
          <>
            <input type="hidden" name="event_id" value="" />
            <Field
              label="Template"
              htmlFor="faq-template-id"
              required
              error={fieldErrors.template_id}
            >
              <AdminSelect
                id="faq-template-id"
                name="template_id"
                required
                defaultValue={
                  editing?.template_id ??
                  (selectedTemplateFilter !== "all"
                    ? selectedTemplateFilter
                    : "")
                }
              >
                <option value="">Pilih template…</option>
                {templateOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </AdminSelect>
            </Field>
          </>
        ) : (
          <>
            <input type="hidden" name="event_id" value="" />
            <input type="hidden" name="template_id" value="" />
          </>
        )}

        <Field
          label="Pertanyaan"
          htmlFor="faq-question"
          required
          error={fieldErrors.question}
        >
          <AdminInput
            id="faq-question"
            name="question"
            required
            maxLength={160}
            defaultValue={editing?.question ?? ""}
            placeholder="Mis. Apakah gabung komunitas PCI berbayar?"
          />
        </Field>

        <Field
          label="Jawaban"
          htmlFor="faq-answer"
          required
          error={fieldErrors.answer}
        >
          <AdminTextarea
            id="faq-answer"
            name="answer"
            required
            maxLength={1000}
            defaultValue={editing?.answer ?? ""}
            placeholder="Tulis jawaban yang singkat dan jelas…"
          />
        </Field>

        <CheckboxCard
          id="faq-published"
          name="is_published"
          label="Tampilkan di situs"
          description="Nonaktifkan jika ingin menyembunyikan pertanyaan ini sementara."
          defaultChecked={editing ? editing.is_published : true}
        />
      </FormDialog>

      <DeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Hapus FAQ ini?"
        description={
          deleting ? `"${deleting.question}" akan dihapus permanen.` : ""
        }
        onConfirm={handleDelete}
        loading={isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
