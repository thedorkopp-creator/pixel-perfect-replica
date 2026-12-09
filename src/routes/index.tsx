import { createFileRoute } from "@tanstack/react-router";

import { HazardCheck } from "@/components/grunnsjekk/hazard-check";

const TITLE = "Grunnsjekk – sjekk radon, flom og kvikkleire før boligkjøp";
const DESCRIPTION =
  "Søk opp en norsk boligadresse og se kartlagte naturfarer i området: kvikkleire og flom fra NVE og radon-aktsomhet fra NGU.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <HazardCheck />;
}
