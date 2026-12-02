import { createFileRoute } from "@tanstack/react-router";
import { DepotMasterDataPage } from "@/components/setting/master/DepotMasterDataPage";

export const Route = createFileRoute("/master-data")({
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
  component: DepotMasterDataPage,
});
