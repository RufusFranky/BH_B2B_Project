'use client';
import { useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { useToast } from "../../components/ui/Toast";

export default function ForgotPasswordPage() {
  const { push } = useToast();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Password reset</CardTitle>
          <CardDescription>Enter your email. If it exists, we’ll send a secure reset link.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dealer@example.com" />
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
                const res = await api.forgotPassword({ email });
                setMsg(res.message);
                push({ type: "success", title: "Request submitted", description: "Check your email (or MailHog in dev)." });
              } catch (e: any) {
                setError(e.message);
              } finally {
                setLoading(false);
              }
            }}
          >
            {loading ? "Sending…" : "Send reset link"}
          </Button>

          <div className="flex items-center justify-between text-sm">
            <Link className="text-mutedForeground hover:underline" href="/login">Back to login</Link>
            <Link className="text-mutedForeground hover:underline" href="/">Home</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
