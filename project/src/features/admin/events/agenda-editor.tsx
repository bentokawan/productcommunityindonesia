"use client";

import type { Tables } from "@/lib/supabase/database.types";
import {
  ObjectListField,
  type ObjectFieldDef,
} from "@/features/admin/ui/form/repeater";

type AgendaFormRow = {
  tag: string;
  title: string;
  description: string;
};

const AGENDA_FIELDS: ObjectFieldDef<keyof AgendaFormRow>[] = [
  {
    key: "tag",
    label: "Label singkat (opsional)",
    type: "text",
    maxLength: 20,
    placeholder: "Mis. 01 atau Q&A",
  },
  {
    key: "title",
    label: "Judul topik",
    type: "text",
    required: true,
    maxLength: 120,
    placeholder: "Mis. Menentukan Prioritas Roadmap",
  },
  {
    key: "description",
    label: "Ringkasan (opsional)",
    type: "textarea",
    maxLength: 240,
    colSpan: 2,
    placeholder: "Penjelasan singkat topik yang akan dibahas…",
  },
];

export interface AgendaEditorProps {
  initialItems: Tables<"event_agenda_items">[];
  error?: string;
  disabled?: boolean;
}

export function AgendaEditor({
  initialItems,
  error,
  disabled,
}: AgendaEditorProps) {
  const defaultValue: AgendaFormRow[] = initialItems.map((item) => ({
    tag: item.tag ?? "",
    title: item.title,
    description: item.description ?? "",
  }));

  return (
    <ObjectListField<AgendaFormRow>
      name="event_agenda_items"
      label="Yang bakal dibahas (Agenda)"
      fields={AGENDA_FIELDS}
      defaultValue={defaultValue}
      max={20}
      itemLabel="Topik"
      addLabel="Tambah topik"
      hint="Urutan di sini langsung mengikuti urutan tampil di halaman detail webinar."
      error={error}
      disabled={disabled}
    />
  );
}
