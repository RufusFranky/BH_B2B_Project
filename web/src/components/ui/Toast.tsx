'use client';
import * as React from "react";
import { cn } from "../../lib/utils";
import { X } from "lucide-react";

type ToastType = "success" | "error" | "info";
type Toast = { id: string; type: ToastType; title: string; description?: string };

const ToastContext = React.createContext<{ push: (t: Omit<Toast, "id">) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const push = React.useCallback((t: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    const toast: Toast = { id, ...t };
    setToasts((s) => [toast, ...s]);
    window.setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 5000);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed right-4 top-4 z-50 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "rounded-2xl border bg-background p-4 shadow-soft",
              t.type === "success" && "border-success/30",
              t.type === "error" && "border-danger/30"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">{t.title}</div>
                {t.description && <div className="mt-1 text-sm text-mutedForeground">{t.description}</div>}
              </div>
              <button
                className="rounded-lg p-1 hover:bg-secondary"
                onClick={() => setToasts((s) => s.filter((x) => x.id !== t.id))}
                aria-label="Close toast"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
