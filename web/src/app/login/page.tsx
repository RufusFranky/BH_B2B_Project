'use client';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { Building2 } from "lucide-react";
import { useToast } from "../../components/ui/Toast";

export default function DealerLoginPage() {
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
            <div className="rounded-xl bg-secondary p-2"><Building2 className="h-5 w-5" /></div>
            <div>
              <CardTitle>Dealer Login</CardTitle>
              <CardDescription>Use the credentials provided by your administrator.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dealer@example.com" />
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" />
          </div>

          {error && <Alert variant="danger">{error}</Alert>}

          <Button
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setError(null);
              setLoading(true);
              try {
                const res = await api.login({ email, password, role: "DEALER" });
                push({ type: "success", title: "Welcome back" });
                if (res.mustChangePassword) router.push("/account?force=1");
                else router.push("/dashboard");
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
            <Link className="text-mutedForeground hover:underline" href="/forgot-password">Forgot password?</Link>
            <Link className="text-mutedForeground hover:underline" href="/">Home</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
