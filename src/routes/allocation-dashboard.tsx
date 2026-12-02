import { createFileRoute } from "@tanstack/react-router";
import { AllocationDashboardPage } from "@/components/dashboard/allocation/AllocationDashboardPage";

export const Route = createFileRoute("/allocation-dashboard")({
  head: () => ({
    meta: [
      { title: "Allocation Operation — Trakzee" },
      {
        name: "description",
        content:
          "Depot charging allocation and priority queue: advisory recommendations, 5-factor evaluation, operator overrides, and A/B depot routing map (UC-02).",
      },
      {
        property: "og:title",
        content: "Allocation Operation — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Depot charging allocation and priority queue: advisory recommendations, 5-factor evaluation, operator overrides, and A/B depot routing map (UC-02).",
      },
    ],
  }),
  component: AllocationDashboardPage,
});
