import { createFileRoute } from "@tanstack/react-router";
import { KmReconciliationReport } from "@/components/report/reconciliation/KmReconciliationReport";

export const Route = createFileRoute("/reconciliation")({
  head: () => ({
    meta: [
      { title: "Reconciliation (Planned vs Actual km) — Trakzee" },
      {
        name: "description",
        content:
          "Daily distance reconciliation for electric bus operations: planned vs GPS vs odometer km, variance threshold alerts, source precedence rules, and exception workflows (UC-04).",
      },
      {
        property: "og:title",
        content: "Reconciliation (Planned vs Actual km) — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Daily distance reconciliation for electric bus operations: planned vs GPS vs odometer km, variance threshold alerts, source precedence rules, and exception workflows (UC-04).",
      },
    ],
  }),
  component: KmReconciliationReport,
});
