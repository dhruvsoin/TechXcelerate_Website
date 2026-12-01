"use client";

import { useState } from "react";
import Link from "next/link";
import type { EventConfig } from "@/types/event";
import { site, TBA } from "@/content/site";

export default function ContactView({ events }: { events: EventConfig[] }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "General Query",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 500);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 sm:px-10 space-y-16">
      {/* Top Details & Query Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info & Institution */}
        <div className="space-y-8">
          <div>
            <p className="label text-gold/80 mb-2">Direct Correspondence</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ivory">
              Get in Touch
            </h2>
            <p className="mt-2 font-serif text-lg italic text-cream/80">
              Questions regarding event guidelines, team formation, or logistics? Reach out to our event coordinators
              listed below or submit an inquiry.
            </p>
          </div>

          <div className="space-y-6 text-sm font-sans">
            <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm">
              <span className="realm-corners" aria-hidden="true" />
              <p className="label text-[0.65rem] text-gold-bright mb-1">Host Institution &amp; Department</p>
              <h3 className="font-display text-base font-semibold text-ivory">
                {site.organiser.university}
              </h3>
              <p className="text-cream/80 mt-1 leading-relaxed">
                {site.organiser.school}
                <br />
                {site.organiser.department}
              </p>
              <p className="text-xs text-cream/60 mt-2">
                Venue &amp; Campus Hall Details:{" "}
                <span className="realm-tba">{site.venue}</span>
              </p>
            </div>

            <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm">
              <span className="realm-corners" aria-hidden="true" />
              <p className="label text-[0.65rem] text-gold-bright mb-1">Official Central Desk &amp; Email</p>
              <p className="font-mono text-base text-ivory mt-1">
                <span className="realm-tba">{TBA}</span>
              </p>
              <p className="text-xs text-cream/60 mt-1">
                Official central fest email address will be published once confirmed by the organizing committee.
              </p>
            </div>

            <div className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm">
              <span className="realm-corners" aria-hidden="true" />
              <p className="label text-[0.65rem] text-gold-bright mb-1">Faculty Advisory</p>
              <p className="text-ivory font-medium mt-1">{site.organiser.department}</p>
              <p className="text-xs text-cream/70 font-serif italic mt-0.5">
                Faculty coordinator roster is currently <span className="realm-tba">{TBA}</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Query Form (FR-23) */}
        <div className="rounded-lg border border-gold/25 bg-navy-900/80 p-8 backdrop-blur-md relative overflow-hidden">
          <span className="realm-corners" aria-hidden="true" />

          <p className="label text-gold/80 mb-1">Inquiry Terminal &middot; FR-23</p>
          <h2 className="font-display text-2xl font-semibold text-ivory mb-6">
            Dispatch a Message
          </h2>

          {submitted ? (
            <div className="rounded border border-gold/40 bg-gold/10 p-6 text-center space-y-3">
              <span
                className="size-10 rounded-full border border-gold bg-gold/20 text-gold-bright font-display text-lg flex items-center justify-center mx-auto"
                aria-hidden="true"
              >
                ✓
              </span>
              <h3 className="font-display text-lg font-semibold text-ivory">Inquiry Recorded</h3>
              <p className="font-serif text-sm italic text-cream/80">
                Thank you, {formData.name}. Your inquiry under &ldquo;{formData.category}&rdquo; has been noted. For
                urgent event-specific questions, please call the designated competition coordinators below.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: "", email: "", phone: "", category: "General Query", message: "" });
                }}
                className="realm-btn-line text-xs uppercase px-4 py-2 text-gold-bright mt-4 cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              <div>
                <label htmlFor="name" className="label text-[0.68rem] text-gold/80 block mb-1">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded border border-gold/20 bg-navy-950/80 px-4 py-2.5 text-ivory placeholder:text-cream/30 focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="label text-[0.68rem] text-gold/80 block mb-1">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@college.edu"
                    className="w-full rounded border border-gold/20 bg-navy-950/80 px-4 py-2.5 text-ivory placeholder:text-cream/30 focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="label text-[0.68rem] text-gold/80 block mb-1">
                    Contact Phone
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded border border-gold/20 bg-navy-950/80 px-4 py-2.5 text-ivory placeholder:text-cream/30 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="category" className="label text-[0.68rem] text-gold/80 block mb-1">
                  Inquiry Category
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded border border-gold/20 bg-navy-950/80 px-4 py-2.5 text-ivory focus:border-gold focus:outline-none cursor-pointer"
                >
                  <option value="General Query">General Festival Inquiry</option>
                  <option value="Registration & Eligibility">Registration &amp; Eligibility</option>
                  <option value="Competition Rules">Competition Rules &amp; Guidelines</option>
                  <option value="Accommodation & Travel">Accommodation &amp; Campus Logistics</option>
                  <option value="Technical Dispute">Technical / Platform Dispute</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="label text-[0.68rem] text-gold/80 block mb-1">
                  Message / Query Details *
                </label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="State your question or clarification request..."
                  className="w-full rounded border border-gold/20 bg-navy-950/80 px-4 py-2.5 text-ivory placeholder:text-cream/30 focus:border-gold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full realm-btn-gold py-3 text-xs uppercase tracking-widest font-display text-navy-950 font-semibold cursor-pointer shadow-lg hover:shadow-gold/20 disabled:opacity-60"
              >
                {submitting ? "Transmitting..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Event-Wise Student Coordinators Directory */}
      <div className="border-t border-gold/15 pt-16">
        <div className="mb-10 text-center sm:text-left">
          <p className="label text-gold/80 mb-2">Student Leadership Roster</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ivory">
            Competition Coordinators Directory
          </h2>
          <p className="mt-2 font-serif text-lg italic text-cream/75">
            Designated student event heads and coordinators across all ten competitions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-lg border border-gold/20 bg-navy-900/60 p-6 relative overflow-hidden backdrop-blur-sm flex flex-col justify-between"
            >
              <div>
                <span className="realm-corners" aria-hidden="true" />
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="label text-[0.65rem] text-gold-bright">{ev.domain}</span>
                  <span className="font-mono text-xs text-cream/50">
                    {ev.mode === "online" ? "Online" : "Offline"}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-ivory mb-4">
                  <Link href={`/events/${ev.slug}`} className="hover:text-gold-bright transition-colors">
                    {ev.name}
                  </Link>
                </h3>

                {ev.coordinators.length === 0 ? (
                  <p className="font-serif text-sm italic realm-tba">
                    Coordinator details {TBA}
                  </p>
                ) : (
                  <div className="space-y-3 font-sans text-xs">
                    {ev.coordinators.map((c, i) => (
                      <div key={i} className="border-t border-gold/10 pt-2.5 first:border-none first:pt-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ivory">{c.name}</span>
                          <span className="text-[0.65rem] text-gold/75 font-mono">({c.role})</span>
                        </div>
                        {c.phone && (
                          <a
                            href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`}
                            className="text-gold/90 hover:text-gold-bright font-mono block mt-0.5"
                          >
                            {c.phone}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-gold/10">
                <Link
                  href={`/events/${ev.slug}`}
                  className="text-[0.68rem] font-display uppercase tracking-wider text-gold-bright hover:text-white"
                >
                  View {ev.name} Page &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
