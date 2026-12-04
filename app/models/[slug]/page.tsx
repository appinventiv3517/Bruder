import type { Metadata } from "next";
import { MODELS, modelBySlug } from "@/lib/data";
import { ModelView } from "./ModelView";

export const dynamicParams = false;

export function generateStaticParams() {
  return MODELS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = modelBySlug(slug);
  return m ? { title: m.id, description: `${m.id}. ${m.line} Story, engineering and specifications.` } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ModelView slug={slug} />;
}
