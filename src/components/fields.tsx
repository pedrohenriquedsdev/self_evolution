import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const SELECT_CLASS = "h-8 w-full rounded-lg border border-input bg-background px-2 text-sm";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Label className="flex-col items-stretch gap-1">
      {label}
      {children}
    </Label>
  );
}

export function TextField({ label, ...props }: { label: string } & ComponentProps<typeof Input>) {
  return (
    <Field label={label}>
      <Input {...props} />
    </Field>
  );
}

export function SelectField({ label, options, labels, className, ...props }: {
  label: string;
  options: readonly string[];
  labels?: Record<string, string>;
} & ComponentProps<"select">) {
  return (
    <Field label={label}>
      <select className={cn(SELECT_CLASS, className)} {...props}>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function FormError({ error }: { error: string | null }) {
  return error && <p role="alert" className="text-sm whitespace-pre-line text-destructive">{error}</p>;
}
