import type { Metadata } from "next";
import { Suspense } from "react";
import { Configurator } from "./Configurator";

export const metadata: Metadata = {
  title: "Configure",
  description: "Configure a Bruder, see the mass and indicative price of every option, and check the build against your tow vehicle.",
};

export default function ConfigurePage() {
  return (
    <Suspense fallback={<p className="container section">Loading the configurator.</p>}>
      <Configurator />
    </Suspense>
  );
}
