'use client';
import { useRouter } from "next/navigation";
import { Button } from "./ui/Button";
import { api } from "../lib/api";
import { LogOut } from "lucide-react";
import { useToast } from "./ui/Toast";

export function TopActions({ role }: { role: "ADMIN" | "DEALER" }) {
  const router = useRouter();
  const { push } = useToast();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="secondary"
        onClick={async () => {
          try {
            await api.logout();
            push({ type: "success", title: "Logged out", description: "Your session has been ended." });
            router.push(role === "ADMIN" ? "/admin/login" : "/login");
          } catch (e: any) {
            push({ type: "error", title: "Logout failed", description: e.message });
          }
        }}
      >
        <LogOut size={16} />
        Logout
      </Button>
    </div>
  );
}
