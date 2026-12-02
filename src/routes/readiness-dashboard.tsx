import { createFileRoute } from "@tanstack/react-router";
import { BusReadinessPage } from "@/components/dashboard/readiness/BusReadinessPage";

export const Route = createFileRoute("/readiness-dashboard")({
  head: () => ({
    meta: [
      { title: "Bus Readiness & Checklist — Trakzee" },
      {
        name: "description",
        content:
          "Duty Supervisor bus readiness inspection detail and checklist: SOC verification gauge, dual sign-off approval, and hold/release controls.",
      },
      {
        property: "og:title",
        content: "Bus Readiness & Checklist — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Duty Supervisor bus readiness inspection detail and checklist: SOC verification gauge, dual sign-off approval, and hold/release controls.",
      },
    ],
  }),
  component: BusReadinessPage,
});
