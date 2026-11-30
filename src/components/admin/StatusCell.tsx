import { AnnounceChange } from "./Announcer";
import { StatusLabel } from "./StatusLabel";
import { styles } from "./styles";

type Props = {
  action: (formData: FormData) => Promise<void>;
  id: string;
  done: boolean; // handled or answered
  label: string; // the current status
  nextStatus: string; // what the button changes it to
  buttonText: string;
};

// The status label with the button that changes it.
export function StatusCell({ action, id, done, label, nextStatus, buttonText }: Props) {
  return (
    <form action={action} className="flex items-center justify-between gap-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={nextStatus} />
      <StatusLabel tone={done ? "green" : "amber"}>{label}</StatusLabel>
      <AnnounceChange message={`${id} is now ${label}`} />
      <button type="submit" className={styles.smallButton} aria-label={`${buttonText}: ${id}`}>
        {buttonText}
      </button>
    </form>
  );
}
