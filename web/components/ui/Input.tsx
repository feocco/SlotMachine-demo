import { cn } from "@/lib/cn";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, id, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={id} className="text-sm text-text-muted">
          {label}
        </label>
      ) : null}
      <input
        ref={ref}
        id={id}
        className={cn(
          "w-full rounded-sm border border-border bg-elevated px-3 py-2.5 text-sm text-text placeholder:text-text-muted/60 focus:border-dolphin-teal focus:outline-none focus:ring-1 focus:ring-dolphin-teal",
          className,
        )}
        {...props}
      />
    </div>
  ),
);

Input.displayName = "Input";
