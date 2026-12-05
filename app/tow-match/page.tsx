import type { Metadata } from "next";
import { Suspense } from "react";
import { TowMatch } from "./TowMatch";

export const metadata: Metadata = {
  title: "Tow-Match",
  description: "Check a Bruder, with the options you want, against your tow vehicle ratings. Provisional result, demo data.",
};

export default function TowMatchPage() {
  return (
    <Suspense fallback={<p className="container section">Loading Tow-Match.</p>}>
      <TowMatch />
    </Suspense>
  );
}
