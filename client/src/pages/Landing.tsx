import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Loader2, Receipt, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background font-body">
      {/* Left Panel - Branding */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between bg-card border-r border-border relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30 mb-8">
            <Receipt className="w-7 h-7" />
          </div>
          
          <h1 className="font-display font-bold text-5xl lg:text-7xl leading-tight text-foreground mb-6">
            Smart Invoice <br />
            <span className="text-primary">Reconciliation</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-md leading-relaxed">
            Automate your financial reconciliation process. Detect fraud, match invoices, and generate reports in seconds with AI.
          </p>
        </div>

        <div className="mt-12 relative z-10 grid grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-secondary/50 border border-border">
            <h3 className="font-bold text-lg mb-2">99% Accuracy</h3>
            <p className="text-sm text-muted-foreground">AI-driven matching reduces human error significantly.</p>
          </div>
          <div className="p-6 rounded-2xl bg-secondary/50 border border-border">
            <h3 className="font-bold text-lg mb-2">Fraud Detection</h3>
            <p className="text-sm text-muted-foreground">Advanced algorithms flag suspicious patterns instantly.</p>
          </div>
        </div>
      </motion.div>

      {/* Right Panel - Login */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="lg:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-background relative"
      >
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="font-display font-bold text-3xl">Welcome Back</h2>
            <p className="text-muted-foreground mt-2">Sign in to access your dashboard</p>
          </div>

          <div className="bg-card p-8 rounded-3xl shadow-xl shadow-black/5 border border-border">
            <div className="space-y-4">
              <button
                onClick={() => window.location.href = "/api/login"}
                className="w-full py-4 px-6 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-3 group"
              >
                Sign in with Replit
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Secure Access</span>
                </div>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                By signing in, you agree to our Terms of Service and Privacy Policy.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
