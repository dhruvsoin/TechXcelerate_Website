import type { Metadata } from "next";
import { Suspense } from "react";
import { signInWithGoogle } from "@/components/admin/auth/actions";
import { isDemoMode, isSupabaseConfigured } from "@/components/admin/auth/config";
import { styles } from "@/components/admin/styles";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = Promise<{ error?: string | string[] }>;

const errorMessages: Record<string, string> = {
  denied: "Access denied. That account is not on the admin list.",
  failed: "Sign-in did not work. Please try again.",
};

const demoButtons = [
  { role: "admin", label: "Enter as demo Admin" },
  { role: "superadmin", label: "Enter as demo SuperAdmin" },
];

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-16">
      <div className={`${styles.card} p-6.5`}>
        <h1 className="mb-2 text-2xl font-semibold">Admin sign in</h1>
        <p className="mb-4 text-(--muted)">TechXcelerate dashboard. Approved emails only.</p>
        <Suspense fallback={<p className="text-(--muted)">Loading…</p>}>
          <SignInOptions searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function SignInOptions({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  // Only our own two messages: words like "constructor" in the address are ignored.
  const message =
    typeof error === "string" && Object.hasOwn(errorMessages, error)
      ? errorMessages[error]
      : undefined;

  return (
    <div className="flex flex-col gap-4">
      {message && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-red-800">
          {message}
        </p>
      )}

      {isSupabaseConfigured && (
        <form action={signInWithGoogle}>
          <button type="submit" className={`${styles.primaryButton} w-full`}>
            Sign in with Google
          </button>
        </form>
      )}

      {/* Development only: this block is never shown by a production build. */}
      {isDemoMode && (
        <div className="flex flex-col gap-2">
          <p className="text-(--muted)">
            <strong className="text-(--text)">Local testing only:</strong> demo sign-in skips
            Google. The data you see and change is the real database.
          </p>
          {demoButtons.map((button) => (
            <form key={button.role} method="post" action="/admin/auth/demo">
              <input type="hidden" name="role" value={button.role} />
              <button type="submit" className={`${styles.button} w-full`}>
                {button.label}
              </button>
            </form>
          ))}
        </div>
      )}

      {!isSupabaseConfigured && !isDemoMode && <p>Google sign-in is not set up yet.</p>}
    </div>
  );
}
