import { createFileRoute } from "@tanstack/react-router";
import { DepotControlDashboardPage } from "@/components/dashboard/depot/DepotControlDashboardPage";

export const Route = createFileRoute("/depot-dashboard")({
  head: () => ({
    meta: [
      { title: "Depot Control — Trakzee" },
      {
        name: "description",
        content:
          "Operations Manager control board for electric-bus depot: pilot buses, SOC, status badges, countdown, and active alerts.",
      },
      {
        property: "og:title",
        content: "Depot Control — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Operations Manager control board for electric-bus depot: pilot buses, SOC, status badges, countdown, and active alerts.",
      },
    ],
  }),
  component: DepotControlDashboardPage,
});
