import { cn } from "@/lib/cn";
import { ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "cta" | "secondary" | "ghost" | "gold";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  cta: "bg-cta text-cta-ink hover:brightness-110 font-semibold",
  secondary:
    "bg-elevated text-text border border-border hover:bg-surface font-medium",
  ghost: "bg-transparent text-text-muted hover:text-text hover:bg-elevated/50",
  gold: "bg-gold text-cta-ink hover:brightness-110 font-semibold",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "cta",
      fullWidth,
      type = "button",
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm transition-colors disabled:opacity-50 disabled:pointer-events-none",
        variantClasses[variant],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);

Button.displayName = "Button";
