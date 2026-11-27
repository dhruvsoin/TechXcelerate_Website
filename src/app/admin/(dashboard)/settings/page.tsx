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
    return <p role="alert" className="text-sm">Access denied. Only the SuperAdmin can use this page.</p>;
  }

  const open = await isRegistrationOpen();
  const superAdmin = await getSuperAdminEmail();
  const admins = await listAdminEmails();
  const registrations = await listRegistrations({ search: "", eventSlug: "", accommodation: "" });
  const stays = await listAccommodationRequests();
  const queries = await listQueries();

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="registration-heading">
        <h2 id="registration-heading" className="mb-2 font-semibold text-(--navy)">
          Registration
        </h2>
        <form action={changeRegistrationAction} className={`${styles.panel} flex flex-wrap items-center gap-4 text-sm`}>
          <p role="status">
            Registration is <strong>{open ? "open" : "closed"}</strong>.
          </p>
          <input type="hidden" name="open" value={String(!open)} />
          <ConfirmButton question={open ? "Close registration?" : "Open registration?"}>
            {open ? "Close registration" : "Open registration"}
          </ConfirmButton>
        </form>
      </section>

      <section aria-labelledby="admins-heading">
        <h2 id="admins-heading" className="mb-2 font-semibold text-(--navy)">
          Admins
        </h2>
        <p className="mb-2 text-sm">SuperAdmin: {superAdmin || "not set"}</p>
        <DataTable
          label="Admins"
          emptyMessage="No admins yet."
          headers={["Email", "Action"]}
          rows={admins.map((email) => ({
            key: email,
            cells: [
              email,
              <form key="remove" action={removeAdminAction}>
                <input type="hidden" name="email" value={email} />
                <ConfirmButton question={`Remove ${email} as an admin?`} label={`Remove ${email}`}>
                  Remove
                </ConfirmButton>
              </form>,
            ],
          }))}
        />
        <AddAdminForm />
      </section>

      <section aria-labelledby="delete-heading" className="flex flex-col gap-4">
        <div>
          <h2 id="delete-heading" className="font-semibold text-(--navy)">
            Delete records
          </h2>
          <p className="text-sm">Deleting cannot be undone.</p>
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
    <details className={styles.panel}>
      <summary className="cursor-pointer text-sm">
        {title} ({records.length})
      </summary>
      <div className="mt-3">
        <DataTable
          label={`Delete ${title.toLowerCase()}`}
          headers={["ID", "Details", "Action"]}
          rows={records.map((record) => ({
            key: record.id,
            cells: [
              <span key="id" className="whitespace-nowrap">{record.id}</span>,
              record.summary,
              <form key="delete" action={deleteRecordAction}>
                <input type="hidden" name="kind" value={kind} />
                <input type="hidden" name="id" value={record.id} />
                <ConfirmButton question={`Delete ${record.id}? This cannot be undone.`} label={`Delete ${record.id}`}>
                  Delete
                </ConfirmButton>
              </form>,
            ],
          }))}
        />
      </div>
    </details>
  );
}
