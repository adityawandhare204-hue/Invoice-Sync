import { ReactNode } from "react";
import { motion } from "framer-motion";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendUp?: boolean;
  delay?: number;
  color?: "primary" | "orange" | "red" | "green";
}

export function StatsCard({ title, value, icon, trend, trendUp, delay = 0, color = "primary" }: StatsCardProps) {
  const colorStyles = {
    primary: "bg-blue-50 text-blue-600 border-blue-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    red: "bg-red-50 text-red-600 border-red-100",
    green: "bg-green-50 text-green-600 border-green-100",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-card p-6 rounded-2xl shadow-sm border border-border/50 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-display font-bold text-foreground">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorStyles[color]} border`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trendUp ? "text-green-600" : "text-red-600"}`}>
            {trend}
          </span>
          <span className="text-muted-foreground ml-2">vs last month</span>
        </div>
      )}
    </motion.div>
  );
}
