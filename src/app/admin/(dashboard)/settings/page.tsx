import type { Metadata } from "next";
import { AddAdminForm } from "@/components/admin/AddAdminForm";
import { requireAdmin } from "@/components/admin/auth/session";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import {
  getSuperAdminEmail,
  isRegistrationOpen,
  listAccommodationRequests,
  listAdminEmails,
  listQueries,
  listRegistrations,
} from "@/components/admin/data/sample-data";
import { DataTable } from "@/components/admin/DataTable";
import { PageSection } from "@/components/admin/PageSection";
import { StatusLabel } from "@/components/admin/StatusLabel";
import { styles } from "@/components/admin/styles";
import type { RecordKind } from "@/components/admin/types";
import { changeRegistrationAction, deleteRecordAction, removeAdminAction } from "./actions";

export const metadata: Metadata = { title: "SuperAdmin settings" };

export default function SettingsPage() {
  return (
    <PageSection title="SuperAdmin settings">
      <Settings />
    </PageSection>
  );
}

async function Settings() {
  // The role is checked here, on the server, before any of this data is read.
  const { role } = await requireAdmin();
  if (role !== "superadmin") {
    return <p role="alert">Access denied. Only the SuperAdmin can use this page.</p>;
  }

  const open = await isRegistrationOpen();
  const superAdmin = await getSuperAdminEmail();
  const admins = await listAdminEmails();
  const registrations = await listRegistrations({ search: "", eventSlug: "", accommodation: "" });
  const stays = await listAccommodationRequests();
  const queries = await listQueries();

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="registration-heading" className={`${styles.card} p-4`}>
        <h2 id="registration-heading" className={`${styles.heading} mb-2`}>
          Registration
        </h2>
        <form action={changeRegistrationAction} className="flex flex-wrap items-center justify-between gap-4">
          <p role="status" className="flex items-center gap-2">
            Registration is
            <StatusLabel tone={open ? "green" : "grey"}>{open ? "open" : "closed"}</StatusLabel>
          </p>
          <input type="hidden" name="open" value={String(!open)} />
          <ConfirmButton question={open ? "Close registration?" : "Open registration?"}>
            {open ? "Close registration" : "Open registration"}
          </ConfirmButton>
        </form>
      </section>

      <section aria-labelledby="admins-heading" className="flex flex-col gap-4">
        <DataTable
          label="Admins"
          toolbar={
            <div>
              {/* tabIndex lets focus move here after an admin is removed. */}
              <h2 id="admins-heading" tabIndex={-1} className={styles.heading}>
                Admins
              </h2>
              <p className="text-(--muted)">SuperAdmin: {superAdmin || "not set"}</p>
            </div>
          }
          emptyMessage="No admins yet."
          headers={["Email", "Action"]}
          numeric={["Action"]}
          rows={admins.map((email) => ({
            key: email,
            cells: [
              email,
              <form key="remove" action={removeAdminAction}>
                <input type="hidden" name="email" value={email} />
                <ConfirmButton
                  small
                  question={`Remove ${email} as an admin?`}
                  label={`Remove ${email}`}
                  removedMessage={`${email} was removed as an admin.`}
                  focusAfterRemove="admins-heading"
                >
                  Remove
                </ConfirmButton>
              </form>,
            ],
          }))}
        />
        <div className={`${styles.card} p-4`}>
          <AddAdminForm />
        </div>
      </section>

      <section aria-labelledby="delete-heading" className="flex flex-col gap-2">
        <div>
          <h2 id="delete-heading" className={styles.heading}>
            Delete records
          </h2>
          <p className="text-(--muted)">Deleting cannot be undone.</p>
        </div>
        <DeleteTable
          title="Registrations"
          kind="registration"
          records={registrations.map((item) => ({ id: item.id, summary: `${item.leadName}, ${item.college}` }))}
        />
        <DeleteTable
          title="Accommodation requests"
          kind="accommodation"
          records={stays.map((item) => ({ id: item.id, summary: `${item.contactName}, ${item.people} people` }))}
        />
        <DeleteTable
          title="Queries"
          kind="query"
          records={queries.map((item) => ({ id: item.id, summary: `${item.name}: ${item.category}` }))}
        />
      </section>
    </div>
  );
}

function DeleteTable({
  title,
  kind,
  records,
}: {
  title: string;
  kind: RecordKind;
  records: { id: string; summary: string }[];
}) {
  return (
    // <details> is a built-in open/close box that works with the keyboard.
    <details className={`${styles.card} group`}>
      <summary
        id={`delete-${kind}`}
        className="cursor-pointer rounded-lg p-4 font-medium group-open:border-b group-open:border-(--line)"
      >
        {title} ({records.length})
      </summary>
      <DataTable
        bare
        label={`Delete ${title.toLowerCase()}`}
        headers={["ID", "Details", "Action"]}
        numeric={["Action"]}
        rows={records.map((record) => ({
          key: record.id,
          cells: [
            <span key="id" className="whitespace-nowrap">{record.id}</span>,
            <span key="summary" className="block min-w-48">{record.summary}</span>,
            <form key="delete" action={deleteRecordAction}>
              <input type="hidden" name="kind" value={kind} />
              <input type="hidden" name="id" value={record.id} />
              <ConfirmButton
                small
                question={`Delete ${record.id}? This cannot be undone.`}
                label={`Delete ${record.id}`}
                removedMessage={`${record.id} was deleted.`}
                focusAfterRemove={`delete-${kind}`}
              >
                Delete
              </ConfirmButton>
            </form>,
          ],
        }))}
      />
    </details>
  );
}
