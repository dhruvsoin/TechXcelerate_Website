import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "./auth/session";
import { styles } from "./styles";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/accommodation", label: "Accommodation" },
  { href: "/admin/queries", label: "Queries" },
  { href: "/admin/export", label: "Export CSV" },
];

export function AdminHeader() {
  return (
    <header className="border-b border-(--line) bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <nav aria-label="Admin">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <li className="font-semibold text-(--navy)">TechXcelerate Admin</li>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={styles.link}>
                  {link.label}
                </Link>
              </li>
            ))}
            <Suspense fallback={null}>
              <SettingsLink />
            </Suspense>
          </ul>
        </nav>
        <Suspense fallback={<span className="text-sm">Loading…</span>}>
          <Account />
        </Suspense>
      </div>
    </header>
  );
}

// Hiding this link is only for tidiness. The settings page and its actions check the role.
async function SettingsLink() {
  const { role } = await requireAdmin();
  if (role !== "superadmin") return null;

  return (
    <li>
      <Link href="/admin/settings" className={styles.link}>
        Settings
      </Link>
    </li>
  );
}

async function Account() {
  const { email, role } = await requireAdmin();

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span>
        {email} ({role === "superadmin" ? "SuperAdmin" : "Admin"})
      </span>
      <form method="post" action="/admin/auth/signout">
        <button type="submit" className={styles.button}>
          Sign out
        </button>
      </form>
    </div>
  );
}
