import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import { listEvents, listRegistrations } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { filtersToQuery, parseFilters } from "@/components/admin/filters";
import { formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Registrations" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function RegistrationsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageSection title="Registrations">
      <Results searchParams={searchParams} />
    </PageSection>
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();

  const filters = parseFilters(await searchParams);
  const [events, registrations] = await Promise.all([listEvents(), listRegistrations(filters)]);
  const eventNames = new Map(events.map((event) => [event.slug, event.name]));

  return (
    <>
      {/* A plain form: it puts the values in the web address and reloads the page. */}
      <form
        key={filtersToQuery(filters)}
        method="get"
        action="/admin/registrations"
        role="search"
        className="mb-4 flex flex-wrap items-end gap-3"
      >
        <label className="flex flex-col gap-1 text-sm">
          Search name, email, phone, college or ID
          <input type="search" name="q" defaultValue={filters.search} className={`${styles.input} w-72 max-w-full`} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Event
          <select name="event" defaultValue={filters.eventSlug} className={styles.input}>
            <option value="">All events</option>
            {events.map((event) => (
              <option key={event.slug} value={event.slug}>
                {event.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Accommodation
          <select name="stay" defaultValue={filters.accommodation} className={styles.input}>
            <option value="">All</option>
            <option value="yes">Needed</option>
            <option value="no">Not needed</option>
          </select>
        </label>
        <button type="submit" className={styles.primaryButton}>
          Search
        </button>
        {/* A full page load on purpose, so anything typed in the boxes is emptied too. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/admin/registrations" className={`${styles.link} py-1.5 text-sm`}>
          Clear
        </a>
      </form>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p role="status">
          {registrations.length} {registrations.length === 1 ? "registration" : "registrations"}
        </p>
        <a href={`/admin/export/registrations?${filtersToQuery(filters)}`} className={styles.link} download>
          Export these results as CSV
        </a>
      </div>

      <DataTable
        label="Registrations"
        emptyMessage="No registrations match your search."
        headers={["ID", "Team lead", "College", "Event", "Team size", "Accommodation", "Received"]}
        rows={registrations.map((item) => ({
          key: item.id,
          cells: [
            <Link key="id" href={`/admin/registrations/${item.id}`} className={`${styles.link} whitespace-nowrap`}>
              {item.id}
            </Link>,
            item.leadName,
            item.college,
            eventNames.get(item.eventSlug) ?? item.eventSlug,
            item.members.length + 1,
            item.needsAccommodation ? "Needed" : "No",
            formatDateTime(item.createdAt),
          ],
        }))}
      />
    </>
  );
}
