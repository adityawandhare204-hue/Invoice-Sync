import { Sidebar } from "@/components/Sidebar";
import { useInvoices, useReconcileInvoices } from "@/hooks/use-invoices";
import { Loader2, RefreshCw, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { clsx } from "clsx";
import { useToast } from "@/hooks/use-toast";

export default function Reconciliation() {
  const { data: invoices, isLoading } = useInvoices();
  const reconcile = useReconcileInvoices();
  const { toast } = useToast();

  const handleReconcile = () => {
    reconcile.mutate(undefined, {
      onSuccess: (data) => {
        toast({
          title: "Reconciliation Complete",
          description: `Matched: ${data.matched}, Mismatched: ${data.mismatched}`,
        });
      },
      onError: (err) => {
        toast({
          title: "Failed",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background font-body">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 lg:p-12">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-display font-bold text-foreground">Reconciliation</h1>
            <p className="text-muted-foreground mt-2">Match invoices between ERP and Tally systems.</p>
          </div>
          <button
            onClick={handleReconcile}
            disabled={reconcile.isPending}
            className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none transition-all flex items-center gap-2"
          >
            {reconcile.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            Run Reconciliation
          </button>
        </header>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="p-4 font-semibold text-muted-foreground pl-6">Status</th>
                <th className="p-4 font-semibold text-muted-foreground">Invoice #</th>
                <th className="p-4 font-semibold text-muted-foreground">Vendor</th>
                <th className="p-4 font-semibold text-muted-foreground">Source</th>
                <th className="p-4 font-semibold text-muted-foreground text-right pr-6">Amount</th>
                <th className="p-4 font-semibold text-muted-foreground">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoices?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-muted-foreground">
                    No invoices found. Upload some data first.
                  </td>
                </tr>
              ) : (
                invoices?.map((inv) => (
                  <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                    <td className="p-4 pl-6">
                      <span
                        className={clsx(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide",
                          inv.status === "matched" && "bg-green-100 text-green-700",
                          inv.status === "mismatched" && "bg-orange-100 text-orange-700",
                          inv.status === "fraud_suspect" && "bg-red-100 text-red-700",
                          inv.status === "pending" && "bg-slate-100 text-slate-700"
                        )}
                      >
                        {inv.status === "matched" && <CheckCircle className="w-3.5 h-3.5" />}
                        {inv.status === "mismatched" && <XCircle className="w-3.5 h-3.5" />}
                        {inv.status === "fraud_suspect" && <AlertCircle className="w-3.5 h-3.5" />}
                        {inv.status?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-4 font-medium">{inv.invoiceNumber}</td>
                    <td className="p-4 text-muted-foreground">{inv.vendorName}</td>
                    <td className="p-4">
                      <span className="uppercase text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded">
                        {inv.source}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-medium pr-6">${Number(inv.amount).toFixed(2)}</td>
                    <td className="p-4 text-sm text-muted-foreground max-w-xs truncate">
                      {inv.discrepancyDetails || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
