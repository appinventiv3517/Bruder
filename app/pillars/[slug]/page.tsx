import type { Metadata } from "next";
import { PILLARS, PillarSlug } from "@/lib/nav";
import { PILLAR_CONTENT } from "@/lib/pillars";
import { PillarView } from "./PillarView";

export const dynamicParams = false;

export function generateStaticParams() {
  return PILLARS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = PILLAR_CONTENT[slug as PillarSlug];
  return c ? { title: c.title, description: c.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PillarView slug={slug} />;
}
