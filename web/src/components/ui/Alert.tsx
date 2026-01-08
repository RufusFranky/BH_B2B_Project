import * as React from "react";
import { cn } from "../../lib/utils";

export function Alert({ className, variant = "info", ...props }: React.HTMLAttributes<HTMLDivElement> & { variant?: "info" | "danger" | "success" }) {
  const styles = {
    info: "border-border bg-secondary text-secondary-foreground",
    danger: "border-danger/30 bg-danger/10 text-foreground",
    success: "border-success/30 bg-success/10 text-foreground",
  }[variant];

  return <div className={cn("rounded-2xl border px-4 py-3 text-sm", styles, className)} {...props} />;
}
