import { Suspense } from "react";
import type { Metadata } from "next";
import { publicMetadata } from "@/content/metadata";
import { notFound } from "next/navigation";
import { ALL_EVENTS, getEventBySlug } from "@/content/events";
import EventDetailView from "@/components/events/EventDetailView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ALL_EVENTS.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found | TechXcelerate 2027",
      description: "The requested TechXcelerate 2027 event could not be found.",
    };
  }

  const title = `${event.name} — ${event.domain} | TechXcelerate 2027`;
  const description = event.shortDescription;

  return {
    ...publicMetadata(`/events/${event.slug}`, { title, description }),
    keywords: event.seo.keywords,
  };
}

async function EventPageContent({ params }: PageProps) {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return <EventDetailView event={event} />;
}

export default function EventPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#24160c]" aria-hidden="true" />}>
      <EventPageContent params={params} />
    </Suspense>
  );
}
