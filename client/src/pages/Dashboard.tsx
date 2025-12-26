import { useInvoices } from "@/hooks/use-invoices";
import { StatsCard } from "@/components/StatsCard";
import { Sidebar } from "@/components/Sidebar";
import { FileText, AlertTriangle, CheckCheck, TrendingUp, CheckCircle2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";

export default function Dashboard() {
  const { data: invoices, isLoading } = useInvoices();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const totalInvoices = invoices?.length || 0;
  const matchedInvoices = invoices?.filter(i => i.status === "matched").length || 0;
  const mismatchedInvoices = invoices?.filter(i => i.status === "mismatched").length || 0;
  const fraudSuspects = invoices?.filter(i => i.status === "fraud_suspect").length || 0;
  const pendingInvoices = invoices?.filter(i => i.status === "pending").length || 0;

  const pieData = [
    { name: "Matched", value: matchedInvoices, color: "#22c55e" },
    { name: "Mismatched", value: mismatchedInvoices, color: "#f97316" },
    { name: "Fraud Suspect", value: fraudSuspects, color: "#ef4444" },
    { name: "Pending", value: pendingInvoices, color: "#94a3b8" },
  ];

  // Dummy monthly data for visualization since we don't have historical aggregation on backend yet
  const monthlyData = [
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Apr', value: 800 },
    { name: 'May', value: 500 },
    { name: 'Jun', value: 900 },
  ];

  return (
    <div className="flex min-h-screen bg-background font-body">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 lg:p-12 overflow-y-auto">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-display font-bold text-foreground">Overview</h1>
            <p className="text-muted-foreground mt-2">Welcome back, {user?.firstName || 'User'}. Here's what's happening today.</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-muted-foreground">Last updated</p>
            <p className="text-lg font-bold">{new Date().toLocaleDateString()}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatsCard 
            title="Total Invoices" 
            value={totalInvoices} 
            icon={<FileText className="w-6 h-6" />}
            color="primary"
            delay={0.1}
          />
          <StatsCard 
            title="Matched" 
            value={matchedInvoices} 
            icon={<CheckCircle2 className="w-6 h-6" />}
            color="green"
            delay={0.2}
          />
          <StatsCard 
            title="Pending Review" 
            value={mismatchedInvoices} 
            icon={<AlertTriangle className="w-6 h-6" />}
            color="orange"
            delay={0.3}
          />
          <StatsCard 
            title="Fraud Detected" 
            value={fraudSuspects} 
            icon={<ShieldAlert className="w-6 h-6" />}
            color="red"
            delay={0.4}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 bg-card rounded-2xl p-8 border border-border shadow-sm"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold font-display">Reconciliation Volume</h3>
              <div className="flex items-center gap-2 text-sm text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
                <TrendingUp className="w-4 h-4" />
                +12.5% vs last month
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <Tooltip 
                    cursor={{fill: 'rgba(0,0,0,0.03)'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Pie Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card rounded-2xl p-8 border border-border shadow-sm"
          >
            <h3 className="text-xl font-bold font-display mb-8">Status Distribution</h3>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total</p>
                  <p className="text-2xl font-bold font-display">{totalInvoices}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
