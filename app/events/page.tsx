import { redirect } from "next/navigation";

/** Redirect /events directly to the interactive Realm Events Map section. */
export default function EventsPage() {
  redirect("/#realm-map");
}
