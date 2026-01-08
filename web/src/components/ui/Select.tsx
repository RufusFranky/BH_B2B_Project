'use client';
import * as React from "react";
import { cn } from "../../lib/utils";

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm shadow-sm transition focus:border-primary/40",
        className
      )}
      {...props}
    />
  );
}
