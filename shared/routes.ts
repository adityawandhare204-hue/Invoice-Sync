import { z } from 'zod';
import { insertInvoiceSchema, invoices, fraudReports } from './schema';

export const api = {
  invoices: {
    list: {
      method: 'GET' as const,
      path: '/api/invoices',
      responses: {
        200: z.array(z.custom<typeof invoices.$inferSelect>()),
      },
    },
    batchCreate: {
      method: 'POST' as const,
      path: '/api/invoices/batch',
      input: z.object({
        invoices: z.array(insertInvoiceSchema)
      }),
      responses: {
        201: z.array(z.custom<typeof invoices.$inferSelect>()),
        400: z.object({ message: z.string() }),
      },
    },
    reconcile: {
      method: 'POST' as const,
      path: '/api/invoices/reconcile',
      responses: {
        200: z.object({
          matched: z.number(),
          mismatched: z.number(),
          updatedInvoices: z.array(z.custom<typeof invoices.$inferSelect>())
        }),
      },
    },
    fraudCheck: {
      method: 'POST' as const,
      path: '/api/invoices/fraud-check',
      responses: {
        200: z.array(z.custom<typeof fraudReports.$inferSelect>()),
      },
    }
  }
};

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};
