import { createFileRoute } from "@tanstack/react-router";
import { DispatchOpsPage } from "@/components/tracking/dispatch/DispatchOpsPage";

export const Route = createFileRoute("/dispatch-ops")({
  head: () => ({
    meta: [
      { title: "Dispatch Ops — BSRTC Digital Duty Memo" },
      {
        name: "description",
        content:
          "Digital version of the BSRTC Coach Captain Memo for duty 111A, service ref FIRE 101, bus BR-01PU-0409 with route points, odometer calculation, SOC, and trip closure.",
      },
      {
        property: "og:title",
        content: "Dispatch Ops — BSRTC Digital Duty Memo",
      },
      {
        property: "og:description",
        content:
          "Digital version of the BSRTC Coach Captain Memo for duty 111A, service ref FIRE 101, bus BR-01PU-0409 with route points, odometer calculation, SOC, and trip closure.",
      },
    ],
  }),
  component: DispatchOpsPage,
});
