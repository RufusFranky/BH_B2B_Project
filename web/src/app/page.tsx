import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Building2, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-background p-8 shadow-soft">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight">B2B Portal</h1>
          <p className="mt-2 text-sm text-mutedForeground">
            Phase 1 onboarding is admin-only. Dealers authenticate to access their dashboard and account settings.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/login"><Button><Building2 size={16} />Dealer Login</Button></Link>
            <Link href="/admin/login"><Button variant="secondary"><Shield size={16} />Admin Login</Button></Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dealer</CardTitle>
            <CardDescription>Login, dashboard, account details, password reset.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login"><Button>Continue</Button></Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin</CardTitle>
            <CardDescription>Manual dealer creation, activation & credential issuance.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/admin/login"><Button variant="secondary">Continue</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
