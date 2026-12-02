import { createFileRoute } from "@tanstack/react-router";
import { ChargingStatusReport } from "@/components/report/bms/ChargingStatusReport";

export const Route = createFileRoute("/charging-status")({
  head: () => ({
    meta: [
      { title: "Charging Status (BMS) — Trakzee" },
      {
        name: "description",
        content:
          "Depot EV Charging Control Board: Location A & B chargers, dual-gun live telemetry, connector availability, and charging queue.",
      },
      {
        property: "og:title",
        content: "Charging Status (BMS) — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Depot EV Charging Control Board: Location A & B chargers, dual-gun live telemetry, connector availability, and charging queue.",
      },
    ],
  }),
  component: ChargingStatusPage,
});

function ChargingStatusPage() {
  return (
    <div className="min-h-[calc(100vh-48px)] bg-slate-50/60 dark:bg-slate-950">
      <ChargingStatusReport />
    </div>
  );
}
