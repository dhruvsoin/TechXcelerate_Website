import { Suspense } from "react";
import { requireAdmin } from "./auth/session";
import { NavTab, TabLink } from "./NavTab";
import { styles } from "./styles";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/accommodation", label: "Accommodation" },
  { href: "/admin/queries", label: "Queries" },
];

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-(--line) bg-white">
      {/*
        Name, tabs, then email and Sign out, wrapping onto new lines on narrow screens.
        They are never re-ordered, so the keyboard moves in the same order as the eye.
      */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 px-4 sm:px-6 min-[1100px]:gap-x-8">
        <p className="flex h-10 items-center text-base font-semibold text-(--navy) sm:h-14">
          TechXcelerate Admin
        </p>

        <nav aria-label="Admin" className="w-full sm:w-auto">
          <ul className="flex flex-wrap gap-x-2">
            {links.map((link) => (
              <li key={link.href}>
                <Tab {...link} />
              </li>
            ))}
            <Suspense fallback={null}>
              <SettingsTab />
            </Suspense>
          </ul>
        </nav>

        <Suspense fallback={<span className="ml-auto text-(--muted)">Loading…</span>}>
          <Account />
        </Suspense>
      </div>
    </header>
  );
}

function Tab({ href, label }: { href: string; label: string }) {
  return (
    <Suspense fallback={<TabLink href={href} label={label} />}>
      <NavTab href={href} label={label} />
    </Suspense>
  );
}

// Hiding this tab is only for tidiness. The settings page and its actions check the role.
async function SettingsTab() {
  const { role } = await requireAdmin();
  if (role !== "superadmin") return null;

  return (
    <li>
      <Tab href="/admin/settings" label="Settings" />
    </li>
  );
}

async function Account() {
  const { email, role } = await requireAdmin();
  const signedInAs = `${email} (${role === "superadmin" ? "SuperAdmin" : "Admin"})`;

  return (
    <div className="flex min-w-0 flex-1 basis-60 items-center justify-end gap-4 py-1 sm:py-2">
      <span title={signedInAs} className="min-w-0 truncate text-(--muted)">
        {signedInAs}
      </span>
      <form method="post" action="/admin/auth/signout">
        <button type="submit" className={styles.button}>
          Sign out
        </button>
      </form>
    </div>
  );
}
