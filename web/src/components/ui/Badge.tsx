import * as React from "react";
import { cn } from "../../lib/utils";

type Variant = "default" | "success" | "danger" | "muted";

export function Badge({ className, variant = "default", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  const styles: Record<Variant, string> = {
    default: "bg-secondary text-secondary-foreground border-border",
    muted: "bg-muted text-mutedForeground border-border",
    success: "bg-success text-success-foreground border-success/20",
    danger: "bg-danger text-danger-foreground border-danger/20",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", styles[variant], className)} {...props} />
  );
}
