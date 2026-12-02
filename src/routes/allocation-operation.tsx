import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/allocation-operation")({
  beforeLoad: () => {
    throw redirect({ to: "/allocation-dashboard" });
  },
});
