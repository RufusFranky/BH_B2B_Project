'use client';
import { AuthGate } from "../../components/AuthGate";
import { Shell } from "../../components/Shell";
import { TopActions } from "../../components/Nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

export default function Dashboard() {
  return (
    <AuthGate role="DEALER">
      {(user) => (
        <Shell role="DEALER" activePath="/dashboard" right={<TopActions role="DEALER" />}>
          <Card>
            <CardHeader>
              <CardTitle>Dashboard</CardTitle>
              <CardDescription>Account overview and access status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                Welcome, <span className="font-medium">{user.firstName} {user.lastName}</span>.
              </div>
              <div className="flex items-center gap-2 text-sm">
                Status{" "}
                <Badge variant={user.status === "ACTIVE" ? "success" : user.status === "INACTIVE" ? "danger" : "muted"}>
                  {user.status}
                </Badge>
              </div>
              <div className="rounded-2xl border border-border bg-secondary p-4 text-sm text-mutedForeground">
                Phase 1 focuses on onboarding and authentication. Extend this area with order history, pricing tiers, and dispatch workflows.
              </div>
            </CardContent>
          </Card>
        </Shell>
      )}
    </AuthGate>
  );
}
