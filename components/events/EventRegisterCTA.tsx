"use client";

import type { EventConfig } from "@/types/event";
import { RoyalCrest, WaxSealButton } from "./DecreePrimitives";

export function EventRegisterCTA({
  event,
  onRegister,
}: {
  event: EventConfig;
  onRegister: () => void;
}) {
  return (
    <section
      data-decree="footer-cta"
      className="py-6 sm:py-8 text-center"
    >
      <RoyalCrest className="mb-3 opacity-85 scale-90" />

      <p className="decree-kicker text-[0.7rem] font-semibold mb-2">
        By Royal Summons
      </p>

      <h2 className="decree-heading-ink mb-3">
        Answer the Call to Compete
      </h2>

      <p className="decree-body-ink max-w-xl mx-auto mb-7">
        <strong>{event.teamSize.text}</strong> &middot;{" "}
        <strong className="text-[#651E24]">{event.fee}</strong>
        {event.status === "pending"
          ? " · Further articles & schedule to be proclaimed soon."
          : ""}
      </p>

      <div className="flex justify-center">
        <WaxSealButton size="lg" onClick={onRegister}>
          Register for {event.name}
        </WaxSealButton>
      </div>
    </section>
  );
}
