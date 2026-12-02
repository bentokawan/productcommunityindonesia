"use client";

import { useState, useTransition } from "react";
import { DateTimePicker } from "@/components/admin-ui/date-time-picker";
import type { Tables } from "@/lib/supabase/database.types";
import type { AdminEventWithChildren } from "@/lib/queries/admin/content";
import { ImageUpload } from "@/features/admin/ui/image-upload";
import { Field, FieldGrid, FormPage } from "@/features/admin/ui/form/fields";
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  CheckboxCard,
} from "@/features/admin/ui/form/controls";
import { TabsForm, type FormTabItem } from "@/features/admin/ui/form/tabs-form";
import { StringListField } from "@/features/admin/ui/form/repeater";
import { isoToWibLocal } from "@/features/admin/events/schema";
import { saveEvent } from "@/features/admin/events/actions";
import { SpeakersEditor } from "@/features/admin/events/speakers-editor";
import { AgendaEditor } from "@/features/admin/events/agenda-editor";
import { SessionsEditor } from "@/features/admin/events/sessions-editor";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

const TAB_FIELD_KEYS = {
  info: [
    "layout",
    "category_id",
    "edition_label",
    "title",
    "slug",
    "starts_at_local",
    "format_label",
    "duration_label",
    "partner_id",
    "poster",
    "instagram_url",
    "is_published",
  ],
  harga: [
    "price_idr",
    "price_original_idr",
    "price_note",
    "payment_note",
    "capacity",
    "participant_count",
    "registration_url",
  ],
  konten: [
    "summary",
    "description",
    "benefits",
    "audiences",
    "event_agenda_items",
  ],
  pembicara: ["speakers", "event_speakers"],
  kurikulum: ["event_sessions"],
} as const;

type TabId = keyof typeof TAB_FIELD_KEYS;

function hasAnyError(
  fieldErrors: Record<string, string>,
  keys: readonly string[],
): boolean {
  return keys.some((key) => Boolean(fieldErrors[key]));
}

export function EventForm({
  event,
  categories,
  partners,
}: {
  event: AdminEventWithChildren | null;
  categories: Tables<"event_categories">[];
  partners: Tables<"partners">[];
}) {
  const [layout, setLayout] = useState<"single" | "multi_session">(
    event?.layout === "multi_session" ? "multi_session" : "single",
  );
  const [activeTab, setActiveTab] = useState<string>("info");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(event));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function handleLayoutChange(next: "single" | "multi_session") {
    setLayout(next);
    if (next === "single" && activeTab === "kurikulum") {
      setActiveTab("info");
    }
  }

  function handleSubmit(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await saveEvent(formData);
      if (res && !res.ok) {
        setErrorMessage(res.message);
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          const tabOrder: TabId[] =
            layout === "multi_session"
              ? ["info", "harga", "konten", "pembicara", "kurikulum"]
              : ["info", "harga", "konten", "pembicara"];
          const firstBadTab = tabOrder.find((tab) =>
            hasAnyError(res.fieldErrors ?? {}, TAB_FIELD_KEYS[tab]),
          );
          if (firstBadTab) setActiveTab(firstBadTab);
        }
      }
    });
  }

  const tabs: FormTabItem[] = [
    {
      id: "info",
      label: "Info",
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.info),
      content: (
        <div className="space-y-5">
          <FieldGrid>
            <Field
              label="Format acara"
              htmlFor="ev-layout"
              required
              hint="Pilih Class (Multi-sesi) untuk mengaktifkan tab Kurikulum & peran Mentor."
              error={fieldErrors.layout}
            >
              <AdminSelect
                id="ev-layout"
                name="layout"
                value={layout}
                onValueChange={(val) =>
                  handleLayoutChange(
                    val === "multi_session" ? "multi_session" : "single",
                  )
                }
                options={[
                  { value: "single", label: "Webinar (1 sesi)" },
                  { value: "multi_session", label: "Class (Multi-sesi)" },
                ]}
              />
            </Field>

            <Field
              label="Kategori"
              htmlFor="ev-cat"
              required
              error={fieldErrors.category_id}
            >
              <AdminSelect
                id="ev-cat"
                name="category_id"
                required
                defaultValue={event?.category_id ?? categories[0]?.id ?? ""}
                options={categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                }))}
              />
            </Field>
          </FieldGrid>

          <FieldGrid>
            <Field
              label="Label edisi"
              htmlFor="ev-edition"
              required
              error={fieldErrors.edition_label}
            >
              <AdminInput
                id="ev-edition"
                name="edition_label"
                maxLength={40}
                defaultValue={event?.edition_label ?? ""}
                placeholder="Mis. #SharingSession8"
              />
            </Field>

            <Field
              label="Jadwal mulai (WIB)"
              htmlFor="ev-starts"
              required
              error={fieldErrors.starts_at_local}
            >
              <DateTimePicker
                id="ev-starts"
                name="starts_at_local"
                required
                invalid={Boolean(fieldErrors.starts_at_local)}
                defaultValue={event ? isoToWibLocal(event.starts_at) : ""}
              />
            </Field>
          </FieldGrid>

          <Field
            label="Judul webinar"
            htmlFor="ev-title"
            required
            error={fieldErrors.title}
          >
            <AdminInput
              id="ev-title"
              name="title"
              maxLength={140}
              defaultValue={event?.title ?? ""}
              onChange={(e) => {
                if (!slugEdited) {
                  setSlug(toSlug(e.target.value));
                }
              }}
            />
          </Field>

          <Field
            label="Slug URL"
            htmlFor="ev-slug"
            required
            hint="Otomatis dari judul, bisa disesuaikan. Dipakai di /webinar/<slug>."
            error={fieldErrors.slug}
          >
            <AdminInput
              id="ev-slug"
              name="slug"
              maxLength={120}
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value);
              }}
            />
          </Field>

          <FieldGrid>
            <Field
              label="Label format (opsional)"
              htmlFor="ev-format"
              error={fieldErrors.format_label}
            >
              <AdminInput
                id="ev-format"
                name="format_label"
                maxLength={60}
                defaultValue={event?.format_label ?? ""}
                placeholder="Mis. Online via Zoom"
              />
            </Field>

            <Field
              label="Label durasi (opsional)"
              htmlFor="ev-duration"
              error={fieldErrors.duration_label}
            >
              <AdminInput
                id="ev-duration"
                name="duration_label"
                maxLength={60}
                defaultValue={event?.duration_label ?? ""}
                placeholder="Mis. 90 menit atau 5 sesi"
              />
            </Field>
          </FieldGrid>

          <Field
            label="Partner kolaborasi (opsional)"
            htmlFor="ev-partner"
            error={fieldErrors.partner_id}
          >
            <AdminSelect
              id="ev-partner"
              name="partner_id"
              defaultValue={event?.partner_id ?? ""}
              options={[
                { value: "", label: "Tanpa partner" },
                ...partners.map((partner) => ({
                  value: partner.id,
                  label: partner.name,
                })),
              ]}
            />
          </Field>

          <Field
            label="Poster Webinar (1:1)"
            required={!event}
            error={fieldErrors.poster}
          >
            <ImageUpload
              name="poster"
              currentPath={event?.poster_path}
              required={!event}
              maxDimension={1200}
              cropAspect={1}
              cropAspectLabel="1:1"
            />
          </Field>

          <Field
            label="URL Post Instagram (opsional)"
            htmlFor="ev-ig"
            hint="Bila diisi, harus diawali https://www.instagram.com/"
            error={fieldErrors.instagram_url}
          >
            <AdminInput
              id="ev-ig"
              name="instagram_url"
              type="url"
              defaultValue={event?.instagram_url ?? ""}
              placeholder="https://www.instagram.com/p/..."
            />
          </Field>

          <CheckboxCard
            id="ev-pub"
            name="is_published"
            label="Tampilkan di situs"
            description="Nonaktifkan jika webinar ini masih berupa draf."
            defaultChecked={event ? event.is_published : true}
          />
        </div>
      ),
    },
    {
      id: "harga",
      label: "Harga & Kuota",
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.harga),
      content: (
        <div className="space-y-5">
          <FieldGrid>
            <Field
              label="Harga tiket (Rp)"
              htmlFor="ev-price"
              hint="Isi 0 untuk acara gratis."
              error={fieldErrors.price_idr}
            >
              <AdminInput
                id="ev-price"
                name="price_idr"
                type="number"
                min={0}
                step={1000}
                defaultValue={String(event?.price_idr ?? 0)}
              />
            </Field>

            <Field
              label="Harga coret / asli (Rp, opsional)"
              htmlFor="ev-price-orig"
              hint="Harus lebih besar dari harga tiket jika diisi."
              error={fieldErrors.price_original_idr}
            >
              <AdminInput
                id="ev-price-orig"
                name="price_original_idr"
                type="number"
                min={1}
                step={1000}
                defaultValue={
                  event?.price_original_idr !== null &&
                  event?.price_original_idr !== undefined
                    ? String(event.price_original_idr)
                    : ""
                }
                placeholder="Kosongkan bila tanpa diskon"
              />
            </Field>
          </FieldGrid>

          <FieldGrid>
            <Field
              label="Catatan harga (opsional)"
              htmlFor="ev-price-note"
              error={fieldErrors.price_note}
            >
              <AdminInput
                id="ev-price-note"
                name="price_note"
                maxLength={200}
                defaultValue={event?.price_note ?? ""}
                placeholder="Mis. Early bird sampai 10 Nov"
              />
            </Field>

            <Field
              label="Catatan pembayaran (opsional)"
              htmlFor="ev-payment-note"
              error={fieldErrors.payment_note}
            >
              <AdminInput
                id="ev-payment-note"
                name="payment_note"
                maxLength={200}
                defaultValue={event?.payment_note ?? ""}
                placeholder="Mis. Transfer bank / QRIS setelah daftar"
              />
            </Field>
          </FieldGrid>

          <FieldGrid>
            <Field
              label="Kuota peserta (opsional)"
              htmlFor="ev-capacity"
              hint="Kosongkan jika tidak ada batas kuota."
              error={fieldErrors.capacity}
            >
              <AdminInput
                id="ev-capacity"
                name="capacity"
                type="number"
                min={1}
                step={1}
                defaultValue={
                  event?.capacity !== null && event?.capacity !== undefined
                    ? String(event.capacity)
                    : ""
                }
                placeholder="Mis. 50"
              />
            </Field>

            <Field
              label="Jumlah peserta terdaftar"
              htmlFor="ev-participants"
              hint="Tidak boleh melebihi kuota jika kuota diisi."
              error={fieldErrors.participant_count}
            >
              <AdminInput
                id="ev-participants"
                name="participant_count"
                type="number"
                min={0}
                step={1}
                defaultValue={String(event?.participant_count ?? 0)}
              />
            </Field>
          </FieldGrid>

          <Field
            label="URL Pendaftaran (opsional)"
            htmlFor="ev-reg-url"
            hint="Harus diawali https:// (mis. Lu.ma, Google Form, atau WhatsApp)."
            error={fieldErrors.registration_url}
          >
            <AdminInput
              id="ev-reg-url"
              name="registration_url"
              type="url"
              maxLength={500}
              defaultValue={event?.registration_url ?? ""}
              placeholder="https://lu.ma/..."
            />
          </Field>
        </div>
      ),
    },
    {
      id: "konten",
      label: "Konten",
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.konten),
      content: (
        <div className="space-y-6">
          <Field
            label="Ringkasan singkat (opsional)"
            htmlFor="ev-summary"
            hint="Maksimal 240 karakter. Tampil di bagian atas halaman detail."
            error={fieldErrors.summary}
          >
            <AdminTextarea
              id="ev-summary"
              name="summary"
              maxLength={240}
              defaultValue={event?.summary ?? ""}
              placeholder="Satu-dua kalimat tentang isi webinar ini…"
            />
          </Field>

          <Field
            label="Deskripsi lengkap (opsional)"
            htmlFor="ev-description"
            hint="Maksimal 1.500 karakter."
            error={fieldErrors.description}
          >
            <AdminTextarea
              id="ev-description"
              name="description"
              maxLength={1500}
              defaultValue={event?.description ?? ""}
              placeholder="Ceritakan konteks, studi kasus, dan apa yang akan dibawa pulang peserta…"
              className="min-h-36"
            />
          </Field>

          <StringListField
            name="benefits"
            label="Manfaat yang didapat (opsional)"
            defaultValue={event?.benefits ?? []}
            max={8}
            itemMax={120}
            placeholder="Mis. Rekaman sesi & slide materi"
            addLabel="Tambah manfaat"
            hint="Maksimal 8 butir, masing-masing hingga 120 karakter."
            error={fieldErrors.benefits}
            disabled={isPending}
          />

          <StringListField
            name="audiences"
            label="Cocok untuk siapa (opsional)"
            defaultValue={event?.audiences ?? []}
            max={8}
            itemMax={40}
            placeholder="Mis. Junior PM, Career Switcher"
            addLabel="Tambah target peserta"
            hint="Maksimal 8 butir, masing-masing hingga 40 karakter."
            error={fieldErrors.audiences}
            disabled={isPending}
          />

          <AgendaEditor
            initialItems={event?.event_agenda_items ?? []}
            error={fieldErrors.event_agenda_items}
            disabled={isPending}
          />
        </div>
      ),
    },
    {
      id: "pembicara",
      label: "Pembicara",
      badge: event?.event_speakers.length || undefined,
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.pembicara),
      content: (
        <div className="space-y-6">
          <Field
            label="Ringkasan nama pembicara (untuk kartu)"
            htmlFor="ev-speakers"
            hint="Boleh dikosongkan — otomatis diisi dari daftar pembicara di bawah bila kosong."
            error={fieldErrors.speakers}
          >
            <AdminInput
              id="ev-speakers"
              name="speakers"
              maxLength={200}
              defaultValue={event?.speakers ?? ""}
              placeholder="Nama · Peran, Perusahaan"
            />
          </Field>

          <SpeakersEditor
            initialSpeakers={event?.event_speakers ?? []}
            layout={layout}
            error={fieldErrors.event_speakers}
            disabled={isPending}
          />
        </div>
      ),
    },
  ];

  if (layout === "multi_session") {
    tabs.push({
      id: "kurikulum",
      label: "Kurikulum",
      badge: event?.event_sessions.length || undefined,
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.kurikulum),
      content: (
        <SessionsEditor
          initialSessions={event?.event_sessions ?? []}
          error={fieldErrors.event_sessions}
          disabled={isPending}
        />
      ),
    });
  }

  return (
    <FormPage
      backHref="/admin/events"
      cancelHref="/admin/events"
      title={event ? `Ubah ${event.edition_label}` : "Tambah Webinar"}
      subtitle="Jadwal disimpan dalam zona waktu WIB (Asia/Jakarta)."
      width="wide"
      noValidate
      isPending={isPending}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
    >
      {event && <input type="hidden" name="id" value={event.id} />}

      <TabsForm
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="Bagian formulir webinar"
      />
    </FormPage>
  );
}
