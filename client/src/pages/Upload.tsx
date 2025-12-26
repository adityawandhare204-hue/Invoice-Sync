import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { UploadCloud, FileText, Check, AlertCircle, Loader2 } from "lucide-react";
import { useBatchCreateInvoices } from "@/hooks/use-invoices";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";

export default function Upload() {
  const [activeTab, setActiveTab] = useState<"erp" | "tally">("erp");
  const [dragActive, setDragActive] = useState(false);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const { toast } = useToast();
  const createInvoices = useBatchCreateInvoices();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const parseFile = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length) {
          toast({
            title: "Error parsing CSV",
            description: "Please check the file format and try again.",
            variant: "destructive",
          });
          return;
        }

        // Transform data to match schema
        const transformed = results.data.map((row: any) => ({
          invoiceNumber: row.invoice_number || row.InvoiceNo || row["Invoice Number"],
          date: row.date || row.Date || new Date().toISOString().split('T')[0], // Fallback for demo
          amount: String(row.amount || row.Amount || row.Total || "0").replace(/[^0-9.]/g, ""),
          vendorName: row.vendor_name || row.Vendor || row.PartyName || "Unknown Vendor",
          source: activeTab,
          status: "pending",
        }));

        setParsedData(transformed);
        toast({
          title: "File parsed successfully",
          description: `Found ${transformed.length} invoices ready to upload.`,
        });
      },
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      parseFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    createInvoices.mutate(parsedData, {
      onSuccess: () => {
        toast({
          title: "Upload Complete",
          description: `Successfully uploaded ${parsedData.length} invoices.`,
        });
        setParsedData([]);
      },
      onError: (err) => {
        toast({
          title: "Upload Failed",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  };

  return (
    <div className="flex min-h-screen bg-background font-body">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 lg:p-12">
        <header className="mb-10">
          <h1 className="text-4xl font-display font-bold text-foreground">Data Upload</h1>
          <p className="text-muted-foreground mt-2">Import your invoice data from ERP systems or Tally.</p>
        </header>

        <div className="max-w-4xl">
          {/* Tabs */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setActiveTab("erp")}
              className={clsx(
                "px-6 py-3 rounded-xl font-medium transition-all duration-200",
                activeTab === "erp"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "bg-card text-muted-foreground hover:bg-white hover:text-foreground"
              )}
            >
              ERP System Upload
            </button>
            <button
              onClick={() => setActiveTab("tally")}
              className={clsx(
                "px-6 py-3 rounded-xl font-medium transition-all duration-200",
                activeTab === "tally"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "bg-card text-muted-foreground hover:bg-white hover:text-foreground"
              )}
            >
              Tally Data Upload
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!parsedData.length ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key="upload-area"
                className={clsx(
                  "relative border-2 border-dashed rounded-3xl p-16 text-center transition-all duration-300",
                  dragActive
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-border bg-card hover:border-primary/50"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                  <UploadCloud className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold font-display mb-2">
                  Drag & Drop {activeTab === "erp" ? "ERP" : "Tally"} CSV
                </h3>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                  Supported formats: CSV. Ensure columns include invoice number, date, amount, and vendor.
                </p>
                
                <label className="inline-flex cursor-pointer">
                  <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
                  <span className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    Browse Files
                  </span>
                </label>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key="preview-area"
                className="bg-card rounded-3xl border border-border overflow-hidden shadow-lg"
              >
                <div className="p-6 border-b border-border bg-muted/30 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Ready to Upload</h3>
                      <p className="text-sm text-muted-foreground">{parsedData.length} invoices extracted</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setParsedData([])}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUpload}
                      disabled={createInvoices.isPending}
                      className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {createInvoices.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                        </>
                      ) : (
                        "Confirm Upload"
                      )}
                    </button>
                  </div>
                </div>
                
                <div className="max-h-[400px] overflow-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-muted/50 sticky top-0 backdrop-blur-sm">
                      <tr>
                        <th className="p-4 font-semibold text-muted-foreground">Invoice #</th>
                        <th className="p-4 font-semibold text-muted-foreground">Date</th>
                        <th className="p-4 font-semibold text-muted-foreground">Vendor</th>
                        <th className="p-4 font-semibold text-muted-foreground text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {parsedData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-muted/20 transition-colors">
                          <td className="p-4 font-medium">{row.invoiceNumber}</td>
                          <td className="p-4 text-muted-foreground">{row.date}</td>
                          <td className="p-4">{row.vendorName}</td>
                          <td className="p-4 text-right font-mono font-medium">${Number(row.amount).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
