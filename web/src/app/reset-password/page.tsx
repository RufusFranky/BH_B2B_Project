'use client';
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { useToast } from "../../components/ui/Toast";

function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const { push } = useToast();

  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Set a new password</CardTitle>
          <CardDescription>Your reset link must be valid and not expired.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>New password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>

          {error && <Alert variant="danger">{error}</Alert>}
          {msg && <Alert variant="success">{msg}</Alert>}

          <Button
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setError(null);
              setMsg(null);
              setLoading(true);
              try {
                await api.resetPassword({ token, newPassword });
                setMsg("Password reset successful. Redirecting to login…");
                push({ type: "success", title: "Password updated" });
                setTimeout(() => router.push("/login"), 900);
              } catch (e: any) {
                setError(e.data?.error || e.message);
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? "Updating…" : "Reset password"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
