'use client';
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { AuthGate } from "../../components/AuthGate";
import { Shell } from "../../components/Shell";
import { TopActions } from "../../components/Nav";
import { api } from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { useToast } from "../../components/ui/Toast";

function Inner() {
  const sp = useSearchParams();
  const force = sp.get("force") === "1";
  const { push } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <AuthGate role="DEALER">
      {(user) => (
        <Shell role="DEALER" activePath="/account" right={<TopActions role="DEALER" />}>
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Manage your profile and credentials.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {force && <Alert variant="danger">You must change your password before continuing.</Alert>}

              <div className="rounded-2xl border border-border bg-secondary p-4 text-sm">
                <div className="text-mutedForeground">Signed in as</div>
                <div className="mt-1 font-medium">{user.email}</div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-1">
                  <div className="text-sm font-semibold">Change password</div>
                  <div className="text-sm text-mutedForeground">
                    Enter your current password and choose a new one that meets complexity requirements.
                  </div>
                </div>

                <div className="md:col-span-2 space-y-3">
                  <div className="space-y-2">
                    <Label>Current password</Label>
                    <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>New password</Label>
                      <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Confirm new password</Label>
                      <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>
                  </div>

                  {error && <Alert variant="danger">{error}</Alert>}
                  {msg && <Alert variant="success">{msg}</Alert>}

                  <Button
                    disabled={loading}
                    onClick={async () => {
                      setError(null);
                      setMsg(null);
                      setLoading(true);
                      try {
                        await api.changePassword({ currentPassword, newPassword, confirmPassword });
                        setMsg("Password changed successfully.");
                        push({ type: "success", title: "Password updated" });
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                      } catch (e: any) {
                        setError(e.data?.error || e.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    {loading ? "Updating…" : "Update password"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </Shell>
      )}
    </AuthGate>
  );
}

export default function AccountPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
