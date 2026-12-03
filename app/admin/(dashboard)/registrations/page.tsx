import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/components/admin/auth/session";
import { getRegistration, listEvents, listRegistrations } from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { Drawer } from "@/components/admin/Drawer";
import { ExportButton } from "@/components/admin/ExportButton";
import { filtersToQuery, parseFilters } from "@/components/admin/filters";
import { formatDateTime } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { RegistrationDetails } from "@/components/admin/RegistrationDetails";
import { paymentStatuses, verificationStatuses, type StatusWords } from "@/components/admin/status";
import { StatusLabel } from "@/components/admin/StatusLabel";
import { styles } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { cleanId, maxLength } from "@/components/admin/validate";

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

  const params = await searchParams;
  const filters = parseFilters(params);
  // The side panel is open when the address has ?view=<registration ID>.
  const viewId = cleanId(params.view);
  const [events, registrations, viewed] = await Promise.all([
    listEvents(),
    listRegistrations(filters),
    viewId ? getRegistration(viewId) : null,
  ]);
  const eventNames = new Map(events.map((event) => [event.id, event.name]));
  const query = filtersToQuery(filters);

  const listHref = `/admin/registrations${query ? `?${query}` : ""}`;
  const viewHref = (id: string) => `${listHref}${query ? "&" : "?"}view=${encodeURIComponent(id)}`;

  // It puts the values in the web address, then shows that page without a full reload.
  const searchForm = (
    <Form
      key={query}
      action="/admin/registrations"
      scroll={false}
      role="search"
      className="flex w-full min-w-0 flex-wrap items-end gap-2 md:w-auto"
    >
      <label className={`${styles.field} md:w-72`}>
        Search name, email, phone, college or ID
        <input
          type="search"
          name="q"
          maxLength={maxLength.search}
          defaultValue={filters.search}
          className={`${styles.input} ${styles.fieldControl}`}
        />
      </label>
      <label className={styles.field}>
        Event
        <select name="event" defaultValue={filters.eventId} className={`${styles.input} ${styles.fieldControl}`}>
          <option value="">All events</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.name}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        Accommodation
        <select name="stay" defaultValue={filters.accommodation} className={`${styles.input} ${styles.fieldControl}`}>
          <option value="">Any accommodation</option>
          <option value="yes">Needs accommodation</option>
          <option value="no">No accommodation</option>
        </select>
      </label>
      <SubmitButton waiting="Searching…" className={`${styles.primaryButton} w-full md:w-auto`}>
        Search
      </SubmitButton>
      {/* A full page load on purpose, so anything typed in the boxes is emptied too. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/admin/registrations" className={`${styles.link} flex h-(--control-height) w-full items-center justify-center px-2 md:w-auto`}>
        Clear
      </a>
    </Form>
  );

  return (
    <>
      <DataTable
        label="Registrations"
        toolbar={searchForm}
        actions={
          <>
            <p role="status" className="text-(--muted)">
              {registrations.length} {registrations.length === 1 ? "registration" : "registrations"}
            </p>
            <ExportButton type="registrations" query={query} />
          </>
        }
        emptyMessage={query ? "No registrations match your search." : "No registrations yet."}
        headers={["ID", "Team lead", "College", "Event", "Category", "Team size", "Accommodation", "Received"]}
        numeric={["Team size"]}
        rows={registrations.map((item) => ({
          key: item.id,
          href: viewHref(item.code),
          cells: [
            <Link key="id" id={`open-${item.code}`} href={viewHref(item.code)} scroll={false} className={`${styles.link} whitespace-nowrap`}>
              {item.code}
            </Link>,
            <div key="lead" className="whitespace-nowrap">
              {item.leadName}
              {item.teamName && <div className={styles.subtle}>{item.teamName}</div>}
            </div>,
            <span key="college" className="block min-w-48">{item.college}</span>,
            <span key="event" className="whitespace-nowrap">{eventNames.get(item.eventId) ?? item.eventId}</span>,
            <CategoryCell key="category" category={item.category} status={item.verificationStatus} feeInr={item.feeInr} />,
            item.teamSize,
            <StatusLabel key="stay" tone={item.hasAccommodation ? "amber" : "grey"}>
              {item.hasAccommodation ? "Yes" : "No"}
            </StatusLabel>,
            <span key="received" className="whitespace-nowrap">{formatDateTime(item.createdAt)}</span>,
          ],
        }))}
      />

      {viewId && (
        <Drawer key={viewId} title="Registration details" closeHref={listHref} returnFocusId={`open-${viewId}`}>
          {viewed ? (
            // The panel opens at once and its details follow.
            <Suspense fallback={<p role="status">Loading details…</p>}>
              <RegistrationDetails registration={viewed} />
            </Suspense>
          ) : (
            <p>No registration has this ID. It may have been deleted.</p>
          )}
        </Drawer>
      )}
    </>
  );
}

/** The category, with where its check stands: payment for National, student ID for International. */
function CategoryCell({ category, status, feeInr }: { category: string; status: string; feeInr: number }) {
  const isInternational = category === "international";
  const name = isInternational ? "International" : "National";
  // A free National registration has nothing to check.
  if (!isInternational && feeInr === 0) return <span className="whitespace-nowrap">{name}</span>;

  const words: StatusWords = isInternational ? verificationStatuses : paymentStatuses;
  const word = Object.hasOwn(words, status) ? words[status] : undefined;
  return (
    <div className="whitespace-nowrap">
      {name}
      <div>
        <StatusLabel tone={word?.tone ?? "grey"}>{word?.label ?? status}</StatusLabel>
      </div>
    </div>
  );
}
