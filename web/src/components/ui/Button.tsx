'use client';
import * as React from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition shadow-sm disabled:opacity-50 disabled:pointer-events-none";
  const styles: Record<Variant, string> = {
    primary: "bg-primary text-primary-foreground hover:opacity-90 shadow-soft",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "bg-transparent hover:bg-secondary text-foreground",
    danger: "bg-danger text-danger-foreground hover:opacity-90 shadow-soft",
  };

  return <button className={cn(base, styles[variant], className)} {...props} />;
}
