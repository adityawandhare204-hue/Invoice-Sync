import { pgTable, text, serial, integer, boolean, timestamp, numeric, varchar, date, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Auth & Chat models
export * from "./models/auth";
export * from "./models/chat";

// Import users for foreign key
import { users } from "./models/auth";

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id), // Changed to varchar to match auth.ts
  invoiceNumber: text("invoice_number").notNull(),
  date: date("date").notNull(),
  amount: numeric("amount").notNull(),
  vendorName: text("vendor_name").notNull(),
  source: text("source", { enum: ["erp", "tally"] }).notNull(),
  status: text("status", { enum: ["pending", "matched", "mismatched", "fraud_suspect"] }).default("pending"),
  matchedInvoiceId: integer("matched_invoice_id"), // Self reference if needed, or just logic
  discrepancyDetails: text("discrepancy_details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fraudReports = pgTable("fraud_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  invoiceId: integer("invoice_id").references(() => invoices.id),
  riskScore: integer("risk_score").notNull(), // 0-100
  reason: text("reason").notNull(),
  aiAnalysis: text("ai_analysis"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ 
  id: true, 
  createdAt: true, 
  status: true,
  matchedInvoiceId: true,
  discrepancyDetails: true
});

export const insertFraudReportSchema = createInsertSchema(fraudReports).omit({ 
  id: true, 
  createdAt: true 
});

// Types
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type FraudReport = typeof fraudReports.$inferSelect;
export type InsertFraudReport = z.infer<typeof insertFraudReportSchema>;

// Relations
export const invoicesRelations = relations(invoices, ({ one }) => ({
  user: one(users, {
    fields: [invoices.userId],
    references: [users.id],
  }),
}));
