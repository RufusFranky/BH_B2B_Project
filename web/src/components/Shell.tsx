import Link from "next/link";
import { cn } from "../lib/utils";
import { Building2, Shield, LayoutDashboard, Users, UserCog } from "lucide-react";
import React from "react";

type NavItem = { href: string; label: string; icon: React.ReactNode };

function brand(role: "ADMIN" | "DEALER") {
  return role === "ADMIN"
    ? { title: "Admin Console", subtitle: "Dealer onboarding & access", icon: <Shield className="h-5 w-5" /> }
    : { title: "Dealer Portal", subtitle: "Dashboard & account access", icon: <Building2 className="h-5 w-5" /> };
}

export function Shell({
  role,
  activePath,
  children,
  right,
}: {
  role: "ADMIN" | "DEALER";
  activePath: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  const nav: NavItem[] =
    role === "ADMIN"
      ? [
          { href: "/admin/dealers", label: "Dealers", icon: <Users className="h-4 w-4" /> },
          { href: "/admin/dealers/new", label: "Create Dealer", icon: <UserCog className="h-4 w-4" /> },
        ]
      : [
          { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
          { href: "/account", label: "Account", icon: <UserCog className="h-4 w-4" /> },
        ];

  const b = brand(role);

  return (
    <div className="grid gap-6 md:grid-cols-[260px_1fr]">
      <aside className="hidden md:block">
        <div className="rounded-2xl border border-border bg-background p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-secondary p-2">{b.icon}</div>
            <div>
              <div className="text-sm font-semibold">{b.title}</div>
              <div className="text-xs text-mutedForeground">{b.subtitle}</div>
            </div>
          </div>

          <nav className="mt-5 space-y-1">
            {nav.map((n) => {
              const active = activePath === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition",
                    active ? "bg-secondary font-medium" : "hover:bg-secondary/70"
                  )}
                >
                  {n.icon}
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 border-t border-border pt-4">
            <Link href="/" className="text-xs text-mutedForeground hover:underline">
              Back to Home
            </Link>
          </div>
        </div>
      </aside>

      <main className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="md:hidden">
            <div className="text-lg font-semibold">{b.title}</div>
            <div className="text-sm text-mutedForeground">{b.subtitle}</div>
          </div>
          <div className="ml-auto">{right}</div>
        </div>
        {children}
      </main>
    </div>
  );
}
