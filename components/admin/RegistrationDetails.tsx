// Everything about one registration (PRD FR-10). Used by the side panel and the full page.
// This runs on the server. The page that shows it must call requireAdmin() first.

import { setPaymentStatusAction, setVerificationStatusAction } from "@/app/admin/(dashboard)/status-actions";
import { getEventById } from "@/config/events";
import { isEmailConfigured } from "@/lib/email/send";
import {
  getRegistrationExtras,
  getStudentIdProofUrl,
  listAccommodationRequests,
  listEvents,
} from "./data/sample-data";
import { DataTable } from "./DataTable";
import { DetailList } from "./DetailList";
import { formatDate, formatDateTime, shortId } from "./format";
import { paymentStatuses, verificationStatuses } from "./status";
import { StatusCell } from "./StatusCell";
import { StatusLabel } from "./StatusLabel";
import { styles } from "./styles";
import type { PrivateFile, Registration } from "./types";

const splitWords: Record<string, string> = {
  free: "No payment needed",
  combined: "One payment for the whole team",
  per_member: "Each member paid separately",
};

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/**
 * How the total is made up, so the amount on each screenshot is easy to check. The total is
 * the one saved with the registration; the event list only says whether it is per member.
 */
function feeSum(eventId: string, totalInr: number, people: number): string | null {
  const basis = getEventById(eventId)?.feeBasis;
  if (basis === "per_team") return `One fee for the whole team of ${people}`;
  if (basis !== "per_member" || people < 1 || totalInr % people !== 0) return null;
  if (people === 1) return `${rupees(totalInr)} for 1 person`;
  return `${rupees(totalInr / people)} for each member, ${people} members`;
}

function Screenshot({ file, who }: { file: PrivateFile | undefined; who: string }) {
  if (!file?.saved) return "None uploaded";
  if (!file.url) return "A file is named, but it could not be opened. Check this payment by hand.";
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.link}
      aria-label={`Open payment screenshot of ${who}`}
    >
      Open screenshot
    </a>
  );
}

export async function RegistrationDetails({ registration }: { registration: Registration }) {
  const isInternational = registration.category === "international";
  // Everything is asked for at the same time, so the panel fills sooner.
  const [events, stays, proofUrl, extras] = await Promise.all([
    listEvents(),
    listAccommodationRequests(registration.code),
    isInternational ? getStudentIdProofUrl(registration.studentIdProofPath) : null,
    getRegistrationExtras(registration.id),
  ]);
  const event = events.find((item) => item.id === registration.eventId);
  const paidSeparately = extras?.paymentSplit === "per_member";
  const sum = extras ? feeSum(registration.eventId, extras.feeInr, registration.teamSize) : null;

  return (
    <div className="flex flex-col gap-4">
      <DetailList
        items={[
          ["Registration ID", registration.code],
          ["Received", formatDateTime(registration.createdAt)],
          ["Participant or team lead", registration.leadName],
          ["Email", registration.email],
          ["Phone", registration.phone],
          ["College", registration.college],
          ["Category", isInternational ? "International (free entry)" : "National"],
          ["Country of study", registration.country],
          ["Register number", extras?.registerNumber],
          ["Course", extras?.course],
          ["Semester and section", extras?.semesterSection],
          ["Event", event?.name ?? registration.eventId],
          ["Team name", registration.teamName],
          ["Team size", registration.teamSize],
          [
            "Accommodation request",
            <StatusLabel key="stay" tone={registration.hasAccommodation ? "amber" : "grey"}>
              {registration.hasAccommodation ? "Yes" : "No"}
            </StatusLabel>,
          ],
          // PRD FR-10 asks for this, but the database has no column for it yet.
          ["Special requests", "Not collected yet"],
        ]}
      />

      {extras && (
        <section aria-label="Payment" className="flex flex-col gap-2">
          <h3 className={styles.heading}>Payment</h3>
          {extras.feeInr === 0 ? (
            <p>Free registration: no payment needed.</p>
          ) : (
            <>
              <p className={styles.subtle}>
                Sent in by the participant. Check it against the bank or UPI statement before you approve.
                {paidSeparately && " Each member paid separately, so check every screenshot, including those under Other team members."}
              </p>
              <DetailList
                items={[
                  ["Total fee", rupees(extras.feeInr)],
                  ...(sum ? [["How the fee adds up", sum] satisfies [string, string]] : []),
                  ["How it was paid", splitWords[extras.paymentSplit] ?? extras.paymentSplit],
                  [paidSeparately ? "Team lead's transaction ID" : "Transaction ID", extras.transactionId],
                  [
                    paidSeparately ? "Team lead's screenshot" : "Payment screenshot",
                    <Screenshot key="shot" file={extras.screenshot} who={registration.leadName} />,
                  ],
                ]}
              />
              {!isInternational && (
                <StatusCell
                  action={setPaymentStatusAction}
                  id={registration.id}
                  reference={registration.code}
                  status={registration.verificationStatus}
                  words={paymentStatuses}
                  messageHere
                  emails={isEmailConfigured() ? (paidSeparately ? registration.members.length + 1 : 1) : undefined}
                />
              )}
            </>
          )}
        </section>
      )}

      {isInternational && (
        <section aria-label="Student ID check" className="flex flex-col gap-2">
          <h3 className={styles.heading}>Student ID check</h3>
          <p className={styles.subtle}>
            International students register free. Approve only if the ID card is current and from an
            institution outside India.
          </p>
          {proofUrl ? (
            <a href={proofUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
              Open the uploaded student ID (link works for 10 minutes)
            </a>
          ) : (
            <p>No student ID was uploaded with this registration.</p>
          )}
          <StatusCell
            action={setVerificationStatusAction}
            id={registration.id}
            reference={registration.code}
            status={registration.verificationStatus}
            words={verificationStatuses}
            messageHere
            emails={isEmailConfigured() ? 1 : undefined}
          />
        </section>
      )}

      <DataTable
        label="Team members"
        toolbar={<h3 className={styles.heading}>Other team members</h3>}
        emptyMessage="No other team members."
        headers={[
          "Name",
          "Email",
          "Phone",
          "Register number",
          "Course",
          ...(paidSeparately ? ["Transaction ID", "Screenshot"] : []),
        ]}
        rows={registration.members.map((member) => {
          const more = extras?.members[member.id];
          const payment = paidSeparately
            ? [more?.transactionId || "None", <Screenshot key="shot" file={more?.screenshot} who={member.name} />]
            : [];
          return {
            key: member.id,
            cells: [
              member.name,
              member.email,
              member.phone,
              more?.registerNumber || "None",
              more?.course || "None",
              ...payment,
            ],
          };
        })}
      />

      <DataTable
        label="Linked accommodation requests"
        toolbar={<h3 className={styles.heading}>Linked accommodation requests</h3>}
        emptyMessage="No accommodation request is linked to this registration."
        headers={["Request", "People", "Stay", "Notes"]}
        numeric={["People"]}
        rows={stays.map((stay) => ({
          key: stay.id,
          cells: [
            <span key="id" className="whitespace-nowrap">{shortId(stay.id)}</span>,
            stay.people,
            <div key="stay" className="whitespace-nowrap">
              {formatDate(stay.arrival)}
              <div className={styles.subtle}>to {formatDate(stay.departure)}</div>
            </div>,
            stay.notes || "None",
          ],
        }))}
      />
    </div>
  );
}
