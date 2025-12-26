import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { registerAuthRoutes, setupAuth, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // App Routes
  
  // List Invoices
  app.get(api.invoices.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const invoices = await storage.getInvoices(userId);
    res.json(invoices);
  });

  // Batch Create Invoices
  app.post(api.invoices.batchCreate.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.invoices.batchCreate.input.parse(req.body);
      // Inject userId into each invoice
      const invoicesWithUser = input.invoices.map(inv => ({
        ...inv,
        userId: req.user.claims.sub
      }));
      
      const created = await storage.createInvoices(invoicesWithUser);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.message });
      }
      throw err;
    }
  });

  // Reconcile Logic
  app.post(api.invoices.reconcile.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const allInvoices = await storage.getInvoices(userId);
    
    const erpInvoices = allInvoices.filter(i => i.source === 'erp');
    const tallyInvoices = allInvoices.filter(i => i.source === 'tally');
    
    let matchedCount = 0;
    let mismatchedCount = 0;
    const updatedInvoices = [];

    // Simple matching logic by Invoice Number
    for (const erpInv of erpInvoices) {
      const match = tallyInvoices.find(t => t.invoiceNumber === erpInv.invoiceNumber);
      if (match) {
        // Check amount
        const amountDiff = Math.abs(Number(erpInv.amount) - Number(match.amount));
        if (amountDiff < 0.01) {
          await storage.updateInvoiceStatus(erpInv.id, 'matched', undefined, match.id);
          await storage.updateInvoiceStatus(match.id, 'matched', undefined, erpInv.id);
          matchedCount += 2;
        } else {
          await storage.updateInvoiceStatus(erpInv.id, 'mismatched', `Amount mismatch: ERP ${erpInv.amount} vs Tally ${match.amount}`, match.id);
          await storage.updateInvoiceStatus(match.id, 'mismatched', `Amount mismatch: ERP ${erpInv.amount} vs Tally ${match.amount}`, erpInv.id);
          mismatchedCount += 2;
        }
      } else {
        await storage.updateInvoiceStatus(erpInv.id, 'mismatched', 'No matching invoice in Tally');
        mismatchedCount++;
      }
    }

    // Check for orphan tally invoices
    for (const tallyInv of tallyInvoices) {
      const match = erpInvoices.find(e => e.invoiceNumber === tallyInv.invoiceNumber);
      if (!match) {
        await storage.updateInvoiceStatus(tallyInv.id, 'mismatched', 'No matching invoice in ERP');
        mismatchedCount++;
      }
    }

    const finalList = await storage.getInvoices(userId);
    res.json({ matched: matchedCount, mismatched: mismatchedCount, updatedInvoices: finalList });
  });

  // Fraud Check (AI)
  app.post(api.invoices.fraudCheck.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const invoices = await storage.getInvoices(userId);
    
    // Sample last 10 invoices for demo analysis to save tokens/time
    const sample = invoices.slice(0, 10).map(i => ({
      number: i.invoiceNumber,
      amount: i.amount,
      vendor: i.vendorName,
      date: i.date,
      source: i.source
    }));

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{
          role: "system",
          content: "Analyze these invoices for potential fraud. Look for round numbers, weekend dates, duplicate numbers across sources with different amounts. Return JSON array of objects with 'invoiceNumber', 'riskScore' (0-100), 'reason', 'aiAnalysis'."
        }, {
          role: "user",
          content: JSON.stringify(sample)
        }],
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(response.choices[0]?.message?.content || "{\"reports\": []}");
      const reports = analysis.reports || [];

      const savedReports = [];
      for (const r of reports) {
        // Find invoice ID
        const inv = invoices.find(i => i.invoiceNumber === r.invoiceNumber);
        if (inv) {
          const report = await storage.createFraudReport({
            userId,
            invoiceId: inv.id,
            riskScore: r.riskScore,
            reason: r.reason,
            aiAnalysis: r.aiAnalysis
          });
          savedReports.push(report);
          
          if (r.riskScore > 70) {
            await storage.updateInvoiceStatus(inv.id, 'fraud_suspect', r.reason);
          }
        }
      }
      
      res.json(savedReports);

    } catch (e) {
      console.error("AI Fraud check failed", e);
      res.status(500).json({ message: "AI Analysis failed" });
    }
  });

  return httpServer;
}
