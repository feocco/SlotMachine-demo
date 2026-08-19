"use client";

import { cn } from "@/lib/cn";

interface CheckboxRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function CheckboxRow({ label, checked, onChange }: CheckboxRowProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted hover:text-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 rounded border-border bg-elevated accent-cta"
      />
      {label}
    </label>
  );
}

interface CheckboxGroupProps {
  title: string;
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  className?: string;
}

export function CheckboxGroup({
  title,
  options,
  selected,
  onChange,
  className,
}: CheckboxGroupProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
        {title}
      </p>
      {options.map((opt) => (
        <CheckboxRow
          key={opt.id}
          label={opt.label}
          checked={selected.includes(opt.id)}
          onChange={() => toggle(opt.id)}
        />
      ))}
    </div>
  );
}
