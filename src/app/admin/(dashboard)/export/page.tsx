import type { Metadata } from "next";
import { requireAdmin } from "@/components/admin/auth/session";
import { PageSection } from "@/components/admin/PageSection";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Export CSV" };

const downloads = [
  { type: "registrations", label: "Download all registrations" },
  { type: "accommodation", label: "Download accommodation requests" },
  { type: "queries", label: "Download queries" },
];

export default function ExportPage() {
  return (
    <PageSection title="Export CSV">
      <Downloads />
    </PageSection>
  );
}

async function Downloads() {
  await requireAdmin();

  return (
    <>
      <p className="mb-3 text-sm">
        CSV files open in Excel or Google Sheets. They contain personal details, so share
        them carefully.
      </p>
      <ul className={`${styles.panel} flex max-w-lg flex-col gap-2 text-sm`}>
        {downloads.map((item) => (
          <li key={item.type}>
            {/* A plain link, because this downloads a file instead of opening a page. */}
            <a href={`/admin/export/${item.type}`} className={styles.link} download>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
