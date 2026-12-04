import { createFileRoute } from "@tanstack/react-router";
import { DepotMasterDataPage } from "@/components/setting/master/DepotMasterDataPage";
import type { MasterTabId } from "@/components/setting/master/masterReportConfig";

export const Route = createFileRoute("/master-data")({
  validateSearch: (search: Record<string, unknown>): { section?: string } => ({
    section:
      typeof search["section"] === "string" ? search["section"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Master Data & Cross-Reference — Trakzee" },
      {
        name: "description",
        content:
          "Depot EV Master Data: Charging locations, Chargers & connectors, Buses cross-reference registry (GPS, BMS ID, IC Card), Duties, Reason codes, Users & roles, Data upload, and Audit trail.",
      },
      {
        property: "og:title",
        content: "Master Data & Cross-Reference — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Depot EV Master Data: Charging locations, Chargers & connectors, Buses cross-reference registry (GPS, BMS ID, IC Card), Duties, Reason codes, Users & roles, Data upload, and Audit trail.",
      },
    ],
  }),
  component: MasterDataRouteComponent,
});

function MasterDataRouteComponent() {
  const search = Route.useSearch();
  return <DepotMasterDataPage initialTab={search.section as MasterTabId | undefined} />;
}
