"use client";

import { useState, useTransition } from "react";
import type { AdminTemplateWithChildren } from "@/lib/queries/admin/templates";
import { STAGES } from "@/content/stages";
import { cn } from "@/lib/utils";
import { ImageUpload } from "@/features/admin/ui/image-upload";
import { Field, FieldGrid, FormPage } from "@/features/admin/ui/form/fields";
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  CheckboxCard,
  adminFocusRing,
} from "@/features/admin/ui/form/controls";
import {
  TabsForm,
  type FormTabItem,
} from "@/features/admin/ui/form/tabs-form";
import {
  ObjectListField,
  StringListField,
} from "@/features/admin/ui/form/repeater";
import {
  TEMPLATE_FORMAT_LABELS,
  TEMPLATE_FORMAT_VALUES,
  toTemplateSlug,
  todayWibDate,
  type TemplateFormatValue,
} from "@/features/admin/templates/schema";
import { saveTemplate } from "@/features/admin/templates/actions";

const TAB_FIELD_KEYS = {
  info: [
    "title",
    "slug",
    "stage",
    "price_idr",
    "formats",
    "summary",
    "description",
    "contents_label",
    "license_label",
    "last_updated_on",
    "purchase_url",
    "cover",
    "is_published",
    "is_featured",
  ],
  konten: ["sections", "benefits", "audiences"],
  faq: ["faqs"],
} as const;

type TabId = keyof typeof TAB_FIELD_KEYS;

function hasAnyError(
  fieldErrors: Record<string, string>,
  keys: readonly string[],
): boolean {
  return keys.some((key) => Boolean(fieldErrors[key]));
}

export function TemplateForm({
  template,
}: {
  template: AdminTemplateWithChildren | null;
}) {
  const [activeTab, setActiveTab] = useState<string>("info");
  const [slug, setSlug] = useState(template?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(template));
  const [selectedFormats, setSelectedFormats] = useState<TemplateFormatValue[]>(
    () =>
      template?.formats?.length
        ? (template.formats as TemplateFormatValue[])
        : ["notion"],
  );
  const [removeCover, setRemoveCover] = useState(false);
  const [coverResetKey, setCoverResetKey] = useState(0);
  const [defaultUpdatedOn] = useState(
    () => template?.last_updated_on ?? todayWibDate(),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function toggleFormat(format: TemplateFormatValue) {
    setSelectedFormats((prev) => {
      if (prev.includes(format)) {
        return prev.filter((item) => item !== format);
      }
      if (prev.length >= 4) return prev;
      return [...prev, format];
    });
  }

  function handleSubmit(formData: FormData) {
    setErrorMessage(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await saveTemplate(formData);
      if (res && !res.ok) {
        setErrorMessage(res.message);
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          const tabOrder: TabId[] = ["info", "konten", "faq"];
          const firstBadTab = tabOrder.find((tab) =>
            hasAnyError(res.fieldErrors ?? {}, TAB_FIELD_KEYS[tab]),
          );
          if (firstBadTab) setActiveTab(firstBadTab);
        }
      }
    });
  }

  const initialSections = (template?.template_sections ?? []).map((sec) => ({
    title: sec.title,
    description: sec.description ?? "",
  }));

  const initialFaqs = (template?.faqs ?? []).map((faq) => ({
    question: faq.question,
    answer: faq.answer,
    is_published: faq.is_published ? "true" : "false",
  }));

  const tabs: FormTabItem[] = [
    {
      id: "info",
      label: "Info & Harga",
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.info),
      content: (
        <div className="space-y-5">
          <FieldGrid>
            <Field
              label="Judul template"
              htmlFor="tpl-title"
              required
              error={fieldErrors.title}
            >
              <AdminInput
                id="tpl-title"
                name="title"
                required
                maxLength={80}
                defaultValue={template?.title ?? ""}
                placeholder="Mis. PRD & Discovery Starter Kit"
                onChange={(e) => {
                  if (!slugEdited) {
                    setSlug(toTemplateSlug(e.target.value));
                  }
                }}
              />
            </Field>

            <Field
              label="Slug URL"
              htmlFor="tpl-slug"
              hint="Kosongkan untuk dibuat otomatis dari judul. Tampil di /template/[slug]."
              error={fieldErrors.slug}
            >
              <AdminInput
                id="tpl-slug"
                name="slug"
                maxLength={80}
                value={slug}
                placeholder="prd-discovery-starter-kit"
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value);
                }}
              />
            </Field>
          </FieldGrid>

          <FieldGrid>
            <Field
              label="Tahap produk"
              htmlFor="tpl-stage"
              required
              error={fieldErrors.stage}
            >
              <AdminSelect
                id="tpl-stage"
                name="stage"
                required
                defaultValue={String(template?.stage ?? 1)}
              >
                {STAGES.map((st) => (
                  <option key={st.n} value={String(st.n)}>
                    Tahap {String(st.n).padStart(2, "0")} · {st.name}
                  </option>
                ))}
              </AdminSelect>
            </Field>

            <Field
              label="Harga (IDR)"
              htmlFor="tpl-price"
              required
              hint="Isi 0 untuk template gratis."
              error={fieldErrors.price_idr}
            >
              <AdminInput
                id="tpl-price"
                name="price_idr"
                type="number"
                min={0}
                step={1000}
                required
                defaultValue={template?.price_idr ?? 0}
              />
            </Field>
          </FieldGrid>

          <fieldset className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <legend className="admin-text-label text-admin-ink">
                Format template <span className="text-admin-danger">*</span>
              </legend>
              <span className="admin-text-chip font-normal text-admin-text-secondary">
                {selectedFormats.length}/4 dipilih
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TEMPLATE_FORMAT_VALUES.map((fmt) => {
                const checked = selectedFormats.includes(fmt);
                const disabled = !checked && selectedFormats.length >= 4;
                return (
                  <label
                    key={fmt}
                    className={cn(
                      "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 admin-text-body font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-admin-ink",
                      checked
                        ? "border-admin-ink bg-admin-ink text-admin-on-ink"
                        : "border-admin-line bg-admin-canvas text-admin-ink hover:bg-admin-surface",
                      disabled && "cursor-not-allowed opacity-45",
                    )}
                  >
                    <input
                      type="checkbox"
                      name="formats"
                      value={fmt}
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleFormat(fmt)}
                      className="sr-only"
                    />
                    <span>{TEMPLATE_FORMAT_LABELS[fmt]}</span>
                  </label>
                );
              })}
            </div>
            {fieldErrors.formats ? (
              <p
                role="alert"
                className="admin-text-chip font-normal text-admin-danger"
              >
                {fieldErrors.formats}
              </p>
            ) : (
              <p className="admin-text-chip font-normal text-admin-text-secondary">
                Pilih 1 sampai 4 format yang tersedia untuk template ini.
              </p>
            )}
          </fieldset>

          <Field
            label="Ringkasan singkat"
            htmlFor="tpl-summary"
            required
            hint="Tampil di kartu katalog dan ringkasan halaman detail (maks. 160 karakter)."
            error={fieldErrors.summary}
          >
            <AdminTextarea
              id="tpl-summary"
              name="summary"
              required
              maxLength={160}
              defaultValue={template?.summary ?? ""}
              placeholder="Ringkas manfaat utama template ini dalam 1–2 kalimat…"
            />
          </Field>

          <Field
            label="Deskripsi lengkap"
            htmlFor="tpl-description"
            hint="Opsional; penjelasan tambahan di halaman detail (maks. 400 karakter)."
            error={fieldErrors.description}
          >
            <AdminTextarea
              id="tpl-description"
              name="description"
              maxLength={400}
              defaultValue={template?.description ?? ""}
              placeholder="Jelaskan konteks pemakaian dan keunggulan template…"
            />
          </Field>

          <FieldGrid>
            <Field
              label="Label isi"
              htmlFor="tpl-contents-label"
              hint="Opsional; mis. 12 halaman · 4 database"
              error={fieldErrors.contents_label}
            >
              <AdminInput
                id="tpl-contents-label"
                name="contents_label"
                maxLength={60}
                defaultValue={template?.contents_label ?? ""}
                placeholder="Mis. 8 halaman · 3 tabel"
              />
            </Field>

            <Field
              label="Label lisensi"
              htmlFor="tpl-license-label"
              hint="Opsional; mis. Penggunaan personal & tim"
              error={fieldErrors.license_label}
            >
              <AdminInput
                id="tpl-license-label"
                name="license_label"
                maxLength={60}
                defaultValue={template?.license_label ?? ""}
                placeholder="Mis. Penggunaan personal & tim"
              />
            </Field>
          </FieldGrid>

          <FieldGrid>
            <Field
              label="Terakhir diperbarui"
              htmlFor="tpl-updated-on"
              error={fieldErrors.last_updated_on}
            >
              <AdminInput
                id="tpl-updated-on"
                name="last_updated_on"
                type="date"
                defaultValue={defaultUpdatedOn}
              />
            </Field>

            <Field
              label="URL akses / pembelian"
              htmlFor="tpl-purchase-url"
              hint="Opsional; harus diawali https://"
              error={fieldErrors.purchase_url}
            >
              <AdminInput
                id="tpl-purchase-url"
                name="purchase_url"
                type="url"
                maxLength={500}
                defaultValue={template?.purchase_url ?? ""}
                placeholder="https://mayar.id/pci/..."
              />
            </Field>
          </FieldGrid>

          <Field
            label="Gambar cover"
            hint="Opsional. Kosongkan jika ingin memakai placeholder merek PCI."
            error={fieldErrors.cover}
          >
            <input
              type="hidden"
              name="remove_cover"
              value={removeCover ? "true" : "false"}
            />
            <ImageUpload
              key={`${template?.cover_path ?? "empty"}-${coverResetKey}`}
              name="cover"
              currentPath={removeCover ? null : template?.cover_path}
              aspectClass="aspect-[16/10] w-60"
              onClear={() => setRemoveCover(true)}
              onFileSelect={(file) => {
                if (file) setRemoveCover(false);
              }}
            />
            {template?.cover_path && !removeCover && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRemoveCover(true);
                    setCoverResetKey((k) => k + 1);
                  }}
                  className={cn(
                    "cursor-pointer admin-text-chip font-medium text-admin-danger hover:underline",
                    adminFocusRing,
                  )}
                >
                  Hapus cover saat disimpan
                </button>
              </div>
            )}
          </Field>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <CheckboxCard
              id="tpl-published"
              name="is_published"
              label="Tampilkan di katalog"
              description="Aktifkan agar template muncul di halaman /template."
              defaultChecked={template ? template.is_published : true}
            />
            <CheckboxCard
              id="tpl-featured"
              name="is_featured"
              label="Jadikan unggulan di beranda"
              description="Hingga 3 template unggulan tampil di section Template beranda."
              defaultChecked={template ? template.is_featured : false}
            />
          </div>
        </div>
      ),
    },
    {
      id: "konten",
      label: "Isi & Manfaat",
      badge: initialSections.length || undefined,
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.konten),
      content: (
        <div className="space-y-6">
          <ObjectListField<{ title: string; description: string }>
            name="sections"
            label="Isi template"
            itemLabel="Bagian"
            addLabel="Tambah bagian isi"
            max={20}
            defaultValue={initialSections}
            hint="Rincian modul, halaman, atau lembar kerja yang ada di dalam template."
            error={fieldErrors.sections}
            fields={[
              {
                key: "title",
                label: "Judul bagian",
                required: true,
                maxLength: 80,
                placeholder: "Mis. Problem Framing Canvas",
                colSpan: 2,
              },
              {
                key: "description",
                label: "Penjelasan singkat",
                type: "textarea",
                maxLength: 200,
                placeholder: "Apa isi bagian ini dan cara memakainya…",
                colSpan: 2,
              },
            ]}
          />

          <StringListField
            name="benefits"
            label="Manfaat utama"
            defaultValue={template?.benefits ?? []}
            max={8}
            itemMax={120}
            addLabel="Tambah manfaat"
            placeholder="Mis. Mempercepat penyusunan PRD dengan struktur siap pakai"
            hint="Maksimal 8 butir, masing-masing hingga 120 karakter."
            error={fieldErrors.benefits}
          />

          <StringListField
            name="audiences"
            label="Cocok untuk siapa"
            defaultValue={template?.audiences ?? []}
            max={8}
            itemMax={40}
            addLabel="Tambah audiens"
            placeholder="Mis. Junior PM, Product Lead"
            hint="Maksimal 8 peran/audiens, masing-masing hingga 40 karakter."
            error={fieldErrors.audiences}
          />
        </div>
      ),
    },
    {
      id: "faq",
      label: "FAQ Template",
      badge: initialFaqs.length || undefined,
      hasError: hasAnyError(fieldErrors, TAB_FIELD_KEYS.faq),
      content: (
        <div className="space-y-5">
          <ObjectListField<{
            question: string;
            answer: string;
            is_published: string;
          }>
            name="faqs"
            label="FAQ khusus template ini"
            itemLabel="FAQ"
            addLabel="Tambah FAQ template"
            max={20}
            defaultValue={initialFaqs}
            hint="Pertanyaan yang tampil hanya di halaman detail template ini."
            error={fieldErrors.faqs}
            createEmpty={() => ({
              question: "",
              answer: "",
              is_published: "true",
            })}
            fields={[
              {
                key: "question",
                label: "Pertanyaan",
                required: true,
                maxLength: 160,
                placeholder: "Mis. Apakah template ini bisa dipakai di Notion gratis?",
                colSpan: 2,
              },
              {
                key: "answer",
                label: "Jawaban",
                type: "textarea",
                required: true,
                maxLength: 1000,
                placeholder: "Tulis jawaban yang singkat dan jelas…",
                colSpan: 2,
              },
              {
                key: "is_published",
                label: "Status tampilan",
                type: "select",
                options: [
                  { value: "true", label: "Tampil" },
                  { value: "false", label: "Disembunyikan" },
                ],
              },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <FormPage
      backHref="/admin/templates"
      cancelHref="/admin/templates"
      width="wide"
      title={template ? "Ubah Template" : "Tambah Template Baru"}
      subtitle={
        template
          ? `Mengubah "${template.title}".`
          : "Lengkapi info, isi template, dan FAQ khusus untuk katalog /template."
      }
      submitLabel={template ? "Simpan Perubahan" : "Simpan Template"}
      isPending={isPending}
      errorMessage={errorMessage}
      noValidate
      onSubmit={handleSubmit}
    >
      {template && <input type="hidden" name="id" value={template.id} />}
      <input
        type="hidden"
        name="slug_edited"
        value={slugEdited ? "1" : "0"}
      />
      <TabsForm
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="Bagian formulir template"
      />
    </FormPage>
  );
}
