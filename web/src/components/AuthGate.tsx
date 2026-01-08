'use client';
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { api, ApiUser } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/Card";
import { Alert } from "./ui/Alert";

export function AuthGate({
  role,
  children,
}: {
  role: "ADMIN" | "DEALER";
  children: (user: ApiUser) => any;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.me();
        if (me.user.role !== role) {
          router.push(role === "ADMIN" ? "/admin/login" : "/login");
          return;
        }
        if (role === "DEALER" && me.user.forcePasswordChange && !pathname.startsWith("/account")) {
          router.push("/account?force=1");
          return;
        }
        setUser(me.user);
      } catch (e: any) {
        setErr(e.message || "Not authenticated");
        router.push(role === "ADMIN" ? "/admin/login" : "/login");
      }
    })();
  }, [role, router, pathname]);

  if (err) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Authentication required</CardTitle>
          <CardDescription>Please sign in again.</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="danger">{err}</Alert>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading</CardTitle>
          <CardDescription>Validating your session…</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-2 w-full animate-pulse rounded-full bg-secondary" />
        </CardContent>
      </Card>
    );
  }

  return children(user);
}
