import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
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
import { shortId } from "@/components/admin/format";
import { PageSection } from "@/components/admin/PageSection";
import { StatusLabel } from "@/components/admin/StatusLabel";
import { styles } from "@/components/admin/styles";
import type { ActionResult } from "@/components/admin/types";
import {
  changeRegistrationAction,
  deleteAccommodationAction,
  deleteQueryAction,
  deleteRegistrationAction,
  removeAdminAction,
} from "./actions";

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

  // Everything is asked for at the same time, so the page appears sooner.
  const [open, superAdmin, admins, registrations, stays, queries] = await Promise.all([
    isRegistrationOpen(),
    getSuperAdminEmail(),
    listAdminEmails(),
    listRegistrations({ search: "", eventId: "", accommodation: "" }),
    listAccommodationRequests(),
    listQueries(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="registration-heading" className={`${styles.card} ${styles.pad}`}>
        <h2 id="registration-heading" className={`${styles.heading} mb-2`}>
          Registration
        </h2>
        <ActionForm action={changeRegistrationAction} className="flex flex-wrap items-center justify-between gap-4">
          <p role="status" className="flex items-center gap-2">
            Registration is
            <StatusLabel tone={open ? "green" : "grey"}>{open ? "open" : "closed"}</StatusLabel>
          </p>
          <input type="hidden" name="open" value={String(!open)} />
          <ConfirmButton question={open ? "Close registration?" : "Open registration?"}>
            {open ? "Close registration" : "Open registration"}
          </ConfirmButton>
        </ActionForm>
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
              <p className="text-(--muted)">SuperAdmin: {superAdmin || "not set (add it in Supabase)"}</p>
            </div>
          }
          emptyMessage="No admins yet."
          headers={["Email", "Action"]}
          numeric={["Action"]}
          rows={admins.map((email) => ({
            key: email,
            cells: [
              email,
              <ActionForm key="remove" action={removeAdminAction}>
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
              </ActionForm>,
            ],
          }))}
        />
        <div className={`${styles.card} ${styles.pad}`}>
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
        <DeleteBox
          id="delete-registration"
          title="Registrations"
          emptyMessage="No registrations yet."
          action={deleteRegistrationAction}
          records={registrations.map((item) => ({
            id: item.id,
            reference: item.code,
            summary: `${item.leadName}, ${item.college}`,
            question: `Delete ${item.code} and its team members? This cannot be undone.`,
            removedMessage: `${item.code} was deleted.`,
          }))}
        />
        <DeleteBox
          id="delete-accommodation"
          title="Accommodation requests"
          emptyMessage="No accommodation requests yet."
          action={deleteAccommodationAction}
          records={stays.map((item) => ({
            id: item.id,
            reference: shortId(item.id),
            summary: `${item.contactName}, ${item.college}`,
            question: `Delete accommodation request ${shortId(item.id)} from ${item.contactName}? This cannot be undone.`,
            removedMessage: `Accommodation request ${shortId(item.id)} was deleted.`,
          }))}
        />
        <DeleteBox
          id="delete-query"
          title="Queries"
          emptyMessage="No queries yet."
          action={deleteQueryAction}
          records={queries.map((item) => ({
            id: item.id,
            reference: shortId(item.id),
            summary: `${item.name}, ${item.subject}`,
            question: `Delete query ${shortId(item.id)} from ${item.name}? This cannot be undone.`,
            removedMessage: `Query ${shortId(item.id)} was deleted.`,
          }))}
        />
      </section>
    </div>
  );
}

type DeleteBoxProps = {
  id: string; // of the box's heading, which gets keyboard focus after a delete
  title: string;
  emptyMessage: string;
  action: (formData: FormData) => Promise<ActionResult>;
  records: {
    id: string;
    reference: string;
    summary: string;
    question: string;
    removedMessage: string;
  }[];
};

// One open/close box of records, each with a Delete button that asks first.
function DeleteBox({ id, title, emptyMessage, action, records }: DeleteBoxProps) {
  return (
    // <details> is a built-in open/close box that works with the keyboard.
    <details className={`${styles.card} group hover:border-(--line-hover)`}>
      <summary
        id={id}
        className={`cursor-pointer rounded-lg ${styles.pad} font-medium group-open:border-b group-open:border-(--line)`}
      >
        {title} ({records.length})
      </summary>
      <DataTable
        bare
        label={`Delete ${title.toLowerCase()}`}
        emptyMessage={emptyMessage}
        headers={["ID", "Details", "Action"]}
        numeric={["Action"]}
        rows={records.map((record) => ({
          key: record.id,
          cells: [
            <span key="id" className="whitespace-nowrap">{record.reference}</span>,
            <span key="summary" className="block min-w-48 break-words">{record.summary}</span>,
            <ActionForm key="delete" action={action}>
              <input type="hidden" name="id" value={record.id} />
              <ConfirmButton
                small
                question={record.question}
                label={`Delete ${record.reference}`}
                removedMessage={record.removedMessage}
                focusAfterRemove={id}
              >
                Delete
              </ConfirmButton>
            </ActionForm>,
          ],
        }))}
      />
    </details>
  );
}
