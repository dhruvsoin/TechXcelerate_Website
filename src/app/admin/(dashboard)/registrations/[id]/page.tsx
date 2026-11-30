import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/components/admin/auth/session";
import { getRegistration } from "@/components/admin/data/sample-data";
import { PageSection } from "@/components/admin/PageSection";
import { RegistrationDetails } from "@/components/admin/RegistrationDetails";
import { styles } from "@/components/admin/styles";
import { cleanId } from "@/components/admin/validate";

export const metadata: Metadata = { title: "Registration details" };

type Params = Promise<{ id: string }>;

export default function RegistrationPage({ params }: { params: Params }) {
  return (
    <PageSection title="Registration details">
      <Details params={params} />
    </PageSection>
  );
}

async function Details({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;
  const registration = await getRegistration(cleanId(id));

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <p>
        <Link href="/admin/registrations" className={styles.link}>
          Back to all registrations
        </Link>
      </p>
      {registration ? (
        <RegistrationDetails registration={registration} />
      ) : (
        <p>No registration has this ID. It may have been deleted.</p>
      )}
    </div>
  );
}
