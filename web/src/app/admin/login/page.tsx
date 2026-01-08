'use client';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { Button } from "../../../components/ui/Button";
import { Alert } from "../../../components/ui/Alert";
import { Shield } from "lucide-react";
import { useToast } from "../../../components/ui/Toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const { push } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-secondary p-2"><Shield className="h-5 w-5" /></div>
            <div>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>Secure access for onboarding operations.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@b2b.local" />
          </div>
          <div className="space-y-2">
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          <Button
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setError(null);
              setLoading(true);
              try {
                await api.login({ email, password, role: "ADMIN" });
                push({ type: "success", title: "Signed in" });
                router.push("/admin/dealers");
              } catch (e: any) {
                setError(e.data?.error || e.message);
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <div className="flex items-center justify-between text-sm">
            <Link className="text-mutedForeground hover:underline" href="/">Home</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
