"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

type Props = { href: string; label: string };

export function TabLink({ href, label, active = false }: Props & { active?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-11 items-center border-b-2 px-2 font-medium min-[1100px]:h-14 ${
        active
          ? "border-(--navy) text-(--navy)"
          : "border-transparent text-(--muted) hover:text-(--text)"
      }`}
    >
      <TabText label={label} />
    </Link>
  );
}

// useLinkStatus only works inside a <Link>, so the word is its own small component.
function TabText({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return <span data-link-pending={pending || undefined}>{label}</span>;
}

/** A header tab that knows whether you are on its page. */
export function NavTab({ href, label }: Props) {
  const pathname = usePathname();
  // "Overview" must match exactly; the others also cover pages underneath them.
  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

  return <TabLink href={href} label={label} active={active} />;
}
