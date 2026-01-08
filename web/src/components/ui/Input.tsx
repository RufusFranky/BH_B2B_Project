'use client';
import * as React from "react";
import { cn } from "../../lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm shadow-sm transition placeholder:text-mutedForeground focus:border-primary/40",
        className
      )}
      {...props}
    />
  );
}
