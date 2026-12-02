"use client";

import * as React from "react";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import { Checkbox } from "@/components/admin-ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/admin-ui/select";
import { cn } from "@/lib/utils";
import { adminFieldClass, adminFocusRing } from "@/features/admin/ui/styles";

export { adminFieldClass, adminFocusRing };

export function AdminInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return <Input className={className} {...props} />;
}

export function AdminTextarea({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      className={cn("min-h-26 py-3.5", className)}
      {...props}
    />
  );
}

export interface AdminSelectOption {
  value: string;
  label: string;
}

export interface AdminSelectProps {
  name?: string;
  id?: string;
  options: AdminSelectOption[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

const EMPTY_VALUE_SENTINEL = "__ADMIN_SELECT_EMPTY__";

export function AdminSelect({
  name,
  id,
  options,
  defaultValue,
  value,
  onValueChange,
  placeholder = "Pilih opsi…",
  required,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: AdminSelectProps) {
  const hasEmptyOption = options.some((opt) => opt.value === "");
  const encode = (v: string | undefined) =>
    v === "" && hasEmptyOption ? EMPTY_VALUE_SENTINEL : v;
  const decode = (v: string) => (v === EMPTY_VALUE_SENTINEL ? "" : v);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
  const rawValue = isControlled ? value : internalValue;

  const handleChange = (next: string) => {
    const decoded = decode(next);
    if (!isControlled) setInternalValue(decoded);
    onValueChange?.(decoded);
  };

  return (
    <>
      {hasEmptyOption && name && (
        <input type="hidden" name={name} value={rawValue} />
      )}
      <Select
        name={hasEmptyOption ? undefined : name}
        required={hasEmptyOption ? undefined : required}
        disabled={disabled}
        value={isControlled ? encode(value) : undefined}
        defaultValue={!isControlled ? encode(defaultValue) : undefined}
        onValueChange={handleChange}
      >
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid}
          className={className}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem
              key={opt.value === "" ? EMPTY_VALUE_SENTINEL : opt.value}
              value={opt.value === "" ? EMPTY_VALUE_SENTINEL : opt.value}
            >
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

export interface CheckboxCardProps {
  id?: string;
  name?: string;
  value?: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function CheckboxCard({
  label,
  description,
  className,
  id,
  name,
  value = "on",
  defaultChecked,
  checked,
  onCheckedChange,
  disabled,
}: CheckboxCardProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;

  return (
    <label
      htmlFor={controlId}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-admin-textarea border border-admin-line bg-admin-mint-soft/45 px-4 py-3.5 transition-colors hover:border-admin-line-strong hover:bg-admin-mint-soft/70 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-admin-ink",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <Checkbox
        id={controlId}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        checked={checked}
        onCheckedChange={(state) => onCheckedChange?.(state === true)}
        disabled={disabled}
        className="mt-0.5"
      />
      <span className="min-w-0">
        <span className="block admin-text-body font-medium text-admin-ink">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block admin-text-chip font-normal text-admin-text-secondary">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
