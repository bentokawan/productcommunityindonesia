"use client";

import { useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  adminFocusRing,
} from "@/features/admin/ui/form/controls";

export { parseList, parseObjectList } from "@/features/admin/ui/form/parse-list";
export type {
  ParseListOptions,
  ParseListResult,
  ParseObjectListOptions,
  ParseObjectListResult,
} from "@/features/admin/ui/form/parse-list";

const ICON_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-ink transition-colors hover:bg-admin-surface active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

const REMOVE_BTN_CLASS =
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-admin-line bg-admin-canvas text-admin-danger transition-colors hover:bg-admin-rose-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-35";

export interface StringListFieldProps {
  name: string;
  label: string;
  defaultValue?: string[];
  max?: number;
  itemMax?: number;
  placeholder?: string;
  addLabel?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

interface StringRow {
  id: string;
  value: string;
}

export function StringListField({
  name,
  label,
  defaultValue = [],
  max = 8,
  itemMax = 200,
  placeholder = "Tulis butir di sini…",
  addLabel = "Tambah butir",
  hint,
  error,
  required,
  disabled,
  className,
}: StringListFieldProps) {
  const baseId = useId();
  const nextIdRef = useRef(defaultValue.length);
  const [rows, setRows] = useState<StringRow[]>(() =>
    defaultValue.map((value, idx) => ({
      id: `${baseId}-${idx}`,
      value,
    })),
  );

  function addRow() {
    if (disabled || rows.length >= max) return;
    const id = `${baseId}-${nextIdRef.current++}`;
    setRows((prev) => [...prev, { id, value: "" }]);
  }

  function updateRow(index: number, value: string) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, value } : row)),
    );
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  function moveRow(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    setRows((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return next;
    });
  }

  const canAdd = !disabled && rows.length < max;

  return (
    <fieldset className={cn("space-y-2.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <legend className="admin-text-label text-admin-ink">
          {label}
          {required && <span className="ml-1 text-admin-danger">*</span>}
        </legend>
        <span className="admin-text-chip font-normal text-admin-text-secondary">
          {rows.length}/{max}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-admin-inner border border-dashed border-admin-line bg-admin-surface/40 px-4 py-4 admin-text-body text-admin-text-secondary">
          Belum ada butir. Klik tombol di bawah untuk menambahkan.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((row, index) => (
            <li key={row.id} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-admin-surface admin-text-chip font-medium text-admin-text-secondary"
              >
                {index + 1}
              </span>
              <AdminInput
                name={`${name}[]`}
                value={row.value}
                maxLength={itemMax}
                placeholder={placeholder}
                disabled={disabled}
                aria-label={`${label} butir ${index + 1}`}
                aria-invalid={Boolean(error)}
                onChange={(e) => updateRow(index, e.target.value)}
              />
              <div className="inline-flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveRow(index, "up")}
                  disabled={disabled || index === 0}
                  aria-label={`Geser naik ${label} butir ${index + 1}`}
                  title="Geser naik"
                  className={cn(ICON_BTN_CLASS, adminFocusRing)}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRow(index, "down")}
                  disabled={disabled || index === rows.length - 1}
                  aria-label={`Geser turun ${label} butir ${index + 1}`}
                  title="Geser turun"
                  className={cn(ICON_BTN_CLASS, adminFocusRing)}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  disabled={disabled}
                  aria-label={`Hapus ${label} butir ${index + 1}`}
                  title="Hapus butir"
                  className={cn(REMOVE_BTN_CLASS, adminFocusRing)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div>
        <button
          type="button"
          onClick={addRow}
          disabled={!canAdd}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-admin-line bg-admin-canvas px-4 admin-text-body font-medium text-admin-ink transition-colors hover:bg-admin-surface active:bg-admin-surface-muted disabled:cursor-not-allowed disabled:opacity-40",
            adminFocusRing,
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{addLabel}</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="admin-text-chip font-normal text-admin-danger">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="admin-text-chip font-normal text-admin-text-secondary">
          {hint}
        </p>
      )}
    </fieldset>
  );
}

export interface ObjectFieldDef<K extends string = string> {
  key: K;
  label: string;
  type?: "text" | "textarea" | "number" | "url" | "select";
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  options?: { value: string; label: string }[];
  colSpan?: 1 | 2;
}

export interface ObjectListFieldProps<T extends Record<string, string>> {
  name: string;
  label: string;
  fields: ObjectFieldDef<Extract<keyof T, string>>[];
  defaultValue?: T[];
  max?: number;
  addLabel?: string;
  itemLabel?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  createEmpty?: () => T;
}

interface ObjectRow<T> {
  id: string;
  data: T;
}

function buildEmptyRecord<T extends Record<string, string>>(
  fields: ObjectFieldDef<Extract<keyof T, string>>[],
): T {
  const record: Record<string, string> = {};
  for (const field of fields) {
    record[field.key] = field.options?.[0]?.value ?? "";
  }
  return record as T;
}

export function ObjectListField<T extends Record<string, string>>({
  name,
  label,
  fields,
  defaultValue = [],
  max = 12,
  addLabel = "Tambah item",
  itemLabel = "Item",
  hint,
  error,
  disabled,
  className,
  createEmpty,
}: ObjectListFieldProps<T>) {
  const baseId = useId();
  const nextIdRef = useRef(defaultValue.length);
  const [rows, setRows] = useState<ObjectRow<T>[]>(() =>
    defaultValue.map((data, idx) => ({
      id: `${baseId}-${idx}`,
      data: { ...buildEmptyRecord(fields), ...data },
    })),
  );

  function addRow() {
    if (disabled || rows.length >= max) return;
    const id = `${baseId}-${nextIdRef.current++}`;
    const empty = createEmpty ? createEmpty() : buildEmptyRecord(fields);
    setRows((prev) => [...prev, { id, data: empty }]);
  }

  function updateField(index: number, key: Extract<keyof T, string>, value: string) {
    setRows((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, data: { ...row.data, [key]: value } } : row,
      ),
    );
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  function moveRow(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    setRows((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return next;
    });
  }

  const canAdd = !disabled && rows.length < max;
  const serialized = JSON.stringify(rows.map((r) => r.data));

  return (
    <fieldset className={cn("space-y-3", className)}>
      <input type="hidden" name={name} value={serialized} />

      <div className="flex items-center justify-between gap-2">
        <legend className="admin-text-label text-admin-ink">{label}</legend>
        <span className="admin-text-chip font-normal text-admin-text-secondary">
          {rows.length}/{max}
        </span>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-admin-inner border border-dashed border-admin-line bg-admin-surface/40 px-4 py-4 admin-text-body text-admin-text-secondary">
          Belum ada {itemLabel.toLowerCase()}. Klik tombol di bawah untuk menambahkan.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, index) => (
            <li
              key={row.id}
              className="space-y-3 rounded-admin-inner border border-admin-line bg-admin-surface/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="admin-text-label text-admin-ink">
                  {itemLabel} {index + 1}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveRow(index, "up")}
                    disabled={disabled || index === 0}
                    aria-label={`Geser naik ${itemLabel} ${index + 1}`}
                    title="Geser naik"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRow(index, "down")}
                    disabled={disabled || index === rows.length - 1}
                    aria-label={`Geser turun ${itemLabel} ${index + 1}`}
                    title="Geser turun"
                    className={cn(ICON_BTN_CLASS, adminFocusRing)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    disabled={disabled}
                    aria-label={`Hapus ${itemLabel} ${index + 1}`}
                    title={`Hapus ${itemLabel.toLowerCase()}`}
                    className={cn(REMOVE_BTN_CLASS, adminFocusRing)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {fields.map((field) => {
                  const inputId = `${row.id}-${field.key}`;
                  const value = row.data[field.key] ?? "";
                  const ariaLabel = `${itemLabel} ${index + 1} — ${field.label}`;

                  return (
                    <div
                      key={field.key}
                      className={cn(
                        "space-y-1.5",
                        field.colSpan === 2 && "md:col-span-2",
                      )}
                    >
                      <label
                        htmlFor={inputId}
                        className="block admin-text-chip font-medium text-admin-text-secondary"
                      >
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-admin-danger">*</span>
                        )}
                      </label>

                      {field.type === "textarea" ? (
                        <AdminTextarea
                          id={inputId}
                          value={value}
                          maxLength={field.maxLength}
                          placeholder={field.placeholder}
                          disabled={disabled}
                          aria-label={ariaLabel}
                          onChange={(e) =>
                            updateField(index, field.key, e.target.value)
                          }
                        />
                      ) : field.type === "select" ? (
                        <AdminSelect
                          id={inputId}
                          value={value}
                          disabled={disabled}
                          aria-label={ariaLabel}
                          onChange={(e) =>
                            updateField(index, field.key, e.target.value)
                          }
                        >
                          {(field.options ?? []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </AdminSelect>
                      ) : (
                        <AdminInput
                          id={inputId}
                          type={field.type ?? "text"}
                          value={value}
                          maxLength={field.maxLength}
                          placeholder={field.placeholder}
                          disabled={disabled}
                          aria-label={ariaLabel}
                          onChange={(e) =>
                            updateField(index, field.key, e.target.value)
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div>
        <button
          type="button"
          onClick={addRow}
          disabled={!canAdd}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-admin-line bg-admin-canvas px-4 admin-text-body font-medium text-admin-ink transition-colors hover:bg-admin-surface active:bg-admin-surface-muted disabled:cursor-not-allowed disabled:opacity-40",
            adminFocusRing,
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{addLabel}</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="admin-text-chip font-normal text-admin-danger">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="admin-text-chip font-normal text-admin-text-secondary">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
