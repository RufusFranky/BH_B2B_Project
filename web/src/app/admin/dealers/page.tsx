'use client';
import { useEffect, useMemo, useState } from "react";
import { AuthGate } from "../../../components/AuthGate";
import { Shell } from "../../../components/Shell";
import { TopActions } from "../../../components/Nav";
import { api } from "../../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Badge } from "../../../components/ui/Badge";
import { Alert } from "../../../components/ui/Alert";
import { Search, RefreshCcw } from "lucide-react";
import { useToast } from "../../../components/ui/Toast";

function statusBadge(status: string) {
  if (status === "ACTIVE") return <Badge variant="success">ACTIVE</Badge>;
  if (status === "INACTIVE") return <Badge variant="danger">INACTIVE</Badge>;
  return <Badge variant="muted">PENDING</Badge>;
}

export default function DealersListPage() {
  const { push } = useToast();
  const [dealers, setDealers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  async function refresh() {
    setError(null);
    setLoading(true);
    try {
      const res = await api.adminDealers();
      setDealers(res.dealers);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return dealers;
    return dealers.filter((d) =>
      [d.tradingId, d.email, d.firstName, d.lastName, d.companyName, d.tierBand].filter(Boolean).join(" ").toLowerCase().includes(s)
    );
  }, [dealers, q]);

  return (
    <AuthGate role="ADMIN">
      {() => (
        <Shell role="ADMIN" activePath="/admin/dealers" right={<TopActions role="ADMIN" />}>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>Dealers</CardTitle>
                  <CardDescription>Manage onboarding status and issue credentials upon activation.</CardDescription>
                </div>
                <Button variant="secondary" onClick={refresh} disabled={loading}>
                  <RefreshCcw size={16} />
                  {loading ? "Refreshing…" : "Refresh"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && <Alert variant="danger">{error}</Alert>}

              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mutedForeground" />
                  <Input className="pl-9" placeholder="Search dealers…" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>
                <div className="text-sm text-mutedForeground">
                  Showing <span className="font-medium text-foreground">{filtered.length}</span> of{" "}
                  <span className="font-medium text-foreground">{dealers.length}</span>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary text-mutedForeground">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Trading ID</th>
                      <th className="px-4 py-3 text-left font-medium">Name</th>
                      <th className="px-4 py-3 text-left font-medium">Email</th>
                      <th className="px-4 py-3 text-left font-medium">Status</th>
                      <th className="px-4 py-3 text-left font-medium">Tier</th>
                      <th className="px-4 py-3 text-left font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-background">
                    {filtered.map((d) => (
                      <tr key={d.id} className="hover:bg-secondary/40">
                        <td className="px-4 py-3">{d.tradingId}</td>
                        <td className="px-4 py-3">{d.firstName} {d.lastName}</td>
                        <td className="px-4 py-3">{d.email}</td>
                        <td className="px-4 py-3">{statusBadge(d.status)}</td>
                        <td className="px-4 py-3">{d.tierBand || "-"}</td>
                        <td className="px-4 py-3">
                          <Select
                            value={d.status}
                            onChange={async (e) => {
                              const status = e.target.value;
                              setError(null);
                              try {
                                await api.adminSetDealerStatus(d.id, status);
                                push({ type: "success", title: "Status updated", description: `${d.email} → ${status}` });
                                await refresh();
                              } catch (err: any) {
                                const msg = err.data?.error || err.message;
                                setError(msg);
                                push({ type: "error", title: "Update failed", description: msg });
                              }
                            }}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                          </Select>
                          <div className="mt-1 text-xs text-mutedForeground">Setting ACTIVE triggers credential email (MailHog in dev).</div>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-center text-mutedForeground" colSpan={6}>
                          No dealers match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </Shell>
      )}
    </AuthGate>
  );
}
