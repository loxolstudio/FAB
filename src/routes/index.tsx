import { createFileRoute } from "@tanstack/react-router";

import { Hero, SiteHeader } from "@/components/home/hero";
import {
  Contact,
  MobileActionBar,
  Pricing,
  Process,
  Proof,
  ScrollBand,
  Services,
} from "@/components/home/sections";

const title = "FAB Windows & Gutters | Window, Gutter & Driveway Cleaning in Bilston";
const description =
  "Streak-free window, gutter, fascia and driveway cleaning across Bilston, Coseley, Wolverhampton and Walsall. Free quote on WhatsApp.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />
      <main>
        <Hero />
        <ScrollBand />
        <Services />
        <Proof />
        <Process />
        <Pricing />
      </main>
      <Contact />
      <MobileActionBar />
    </div>
  );
}
