'use client';
import { useState } from "react";
import { AuthGate } from "../../../../components/AuthGate";
import { Shell } from "../../../../components/Shell";
import { TopActions } from "../../../../components/Nav";
import { api } from "../../../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../../components/ui/Card";
import { Input } from "../../../../components/ui/Input";
import { Label } from "../../../../components/ui/Label";
import { Button } from "../../../../components/ui/Button";
import { Select } from "../../../../components/ui/Select";
import { Alert } from "../../../../components/ui/Alert";
import { useToast } from "../../../../components/ui/Toast";

export default function CreateDealerPage() {
  const { push } = useToast();
  const [form, setForm] = useState({
    tradingId: "",
    firstName: "",
    lastName: "",
    email: "",
    companyName: "",
    tierBand: "",
    dispatchMethod: "",
    status: "INACTIVE",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <AuthGate role="ADMIN">
      {() => (
        <Shell role="ADMIN" activePath="/admin/dealers/new" right={<TopActions role="ADMIN" />}>
          <Card>
            <CardHeader>
              <CardTitle>Create dealer</CardTitle>
              <CardDescription>Manual onboarding for Phase 1. Email must be unique.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-2 md:col-span-2">
                  <Label>Trading ID</Label>
                  <Input value={form.tradingId} onChange={(e) => set("tradingId", e.target.value)} placeholder="External account reference" />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="PENDING">PENDING</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>First name</Label>
                  <Input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Last name</Label>
                  <Input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Email / Username (unique)</Label>
                <Input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="dealer@example.com" />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Company name (optional)</Label>
                  <Input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tier / Band (optional)</Label>
                  <Input value={form.tierBand} onChange={(e) => set("tierBand", e.target.value)} placeholder="e.g., Gold / Band 2" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Dispatch method (optional)</Label>
                <Input value={form.dispatchMethod} onChange={(e) => set("dispatchMethod", e.target.value)} placeholder="Leave blank if unknown" />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={loading}
                  onClick={async () => {
                    setError(null);
                    setSuccess(null);
                    setLoading(true);
                    try {
                      await api.adminCreateDealer(form);
                      setSuccess("Dealer created.");
                      push({ type: "success", title: "Dealer created", description: form.email });
                      setForm({ ...form, tradingId: "", firstName: "", lastName: "", email: "" });
                    } catch (e: any) {
                      if (e.status === 409 && e.data?.field === "email") {
                        const msg = "Email/Username already exists.";
                        setError(msg);
                        push({ type: "error", title: "Validation error", description: msg });
                      } else {
                        const msg = e.data?.error || e.message;
                        setError(msg);
                        push({ type: "error", title: "Create failed", description: msg });
                      }
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  {loading ? "Creating…" : "Create dealer"}
                </Button>
                <div className="text-sm text-mutedForeground self-center">
                  Setting status to <span className="font-medium text-foreground">ACTIVE</span> will send credentials email (MailHog in dev).
                </div>
              </div>
            </CardContent>
          </Card>
        </Shell>
      )}
    </AuthGate>
  );
}
