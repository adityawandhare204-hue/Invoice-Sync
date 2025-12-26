import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, errorSchemas } from "@shared/routes";
import { type InsertInvoice, type Invoice, type FraudReport } from "@shared/schema";
import { z } from "zod";

export function useInvoices() {
  return useQuery({
    queryKey: [api.invoices.list.path],
    queryFn: async () => {
      const res = await fetch(api.invoices.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invoices");
      return api.invoices.list.responses[200].parse(await res.json());
    },
  });
}

export function useBatchCreateInvoices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (invoices: InsertInvoice[]) => {
      const res = await fetch(api.invoices.batchCreate.path, {
        method: api.invoices.batchCreate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoices }),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.invoices.batchCreate.responses[400].parse(await res.json());
          throw new Error(err.message);
        }
        throw new Error("Failed to upload invoices");
      }
      
      return api.invoices.batchCreate.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.invoices.list.path] });
    },
  });
}

export function useReconcileInvoices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.invoices.reconcile.path, {
        method: api.invoices.reconcile.method,
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Reconciliation failed");
      return api.invoices.reconcile.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.invoices.list.path] });
    },
  });
}

export function useFraudCheck() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.invoices.fraudCheck.path, {
        method: api.invoices.fraudCheck.method,
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Fraud check failed");
      return api.invoices.fraudCheck.responses[200].parse(await res.json());
    },
  });
}

// Separate query for fetching fraud reports if we wanted to persist them differently
// For now, we can just filter the invoice list or assume the fraud check endpoint returns the list
