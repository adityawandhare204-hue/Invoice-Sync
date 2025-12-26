import { db } from "./db";
import { invoices, fraudReports, type Invoice, type InsertInvoice, type FraudReport, type InsertFraudReport } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth";
import { chatStorage } from "./replit_integrations/chat";

export interface IStorage {
  // Auth & Chat (inherit or compose)
  getUser: typeof authStorage.getUser;
  upsertUser: typeof authStorage.upsertUser;
  // Invoices
  createInvoices(invoicesData: InsertInvoice[]): Promise<Invoice[]>;
  getInvoices(userId: string): Promise<Invoice[]>;
  updateInvoiceStatus(id: number, status: string, details?: string, matchedId?: number): Promise<Invoice>;
  // Fraud
  createFraudReport(report: InsertFraudReport): Promise<FraudReport>;
  getFraudReports(userId: string): Promise<FraudReport[]>;
  // Chat
  getConversation: typeof chatStorage.getConversation;
  getAllConversations: typeof chatStorage.getAllConversations;
  createConversation: typeof chatStorage.createConversation;
  deleteConversation: typeof chatStorage.deleteConversation;
  getMessagesByConversation: typeof chatStorage.getMessagesByConversation;
  createMessage: typeof chatStorage.createMessage;
}

export class DatabaseStorage implements IStorage {
  // Auth delegates
  getUser = authStorage.getUser;
  upsertUser = authStorage.upsertUser;
  
  // Chat delegates
  getConversation = chatStorage.getConversation;
  getAllConversations = chatStorage.getAllConversations;
  createConversation = chatStorage.createConversation;
  deleteConversation = chatStorage.deleteConversation;
  getMessagesByConversation = chatStorage.getMessagesByConversation;
  createMessage = chatStorage.createMessage;

  async createInvoices(invoicesData: InsertInvoice[]): Promise<Invoice[]> {
    if (invoicesData.length === 0) return [];
    return await db.insert(invoices).values(invoicesData).returning();
  }

  async getInvoices(userId: string): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.userId, userId));
  }

  async updateInvoiceStatus(id: number, status: string, details?: string, matchedId?: number): Promise<Invoice> {
    const [updated] = await db.update(invoices)
      .set({ 
        status: status as any, 
        discrepancyDetails: details,
        matchedInvoiceId: matchedId 
      })
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  async createFraudReport(report: InsertFraudReport): Promise<FraudReport> {
    const [newReport] = await db.insert(fraudReports).values(report).returning();
    return newReport;
  }

  async getFraudReports(userId: string): Promise<FraudReport[]> {
    return await db.select().from(fraudReports).where(eq(fraudReports.userId, userId));
  }
}

export const storage = new DatabaseStorage();
