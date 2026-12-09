import type { Metadata } from "next";
import { Suspense } from "react";
import { Reserve } from "./Reserve";

export const metadata: Metadata = {
  title: "Reserve a build slot",
  description: "Hold a place in the build queue for your Bruder with a refundable reservation. Demo: no payment is taken.",
};

export default function ReservePage() {
  return (
    <Suspense fallback={<p className="container">Loading your reservation.</p>}>
      <Reserve />
    </Suspense>
  );
}
