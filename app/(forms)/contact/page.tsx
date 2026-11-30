import { QueryForm } from '@/components/forms/QueryForm';

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <h1 className="font-display text-3xl text-gold-bright">Ask a Question</h1>
      <p className="mt-2 text-sm text-cream/80">
        Have a question about TechXcelerate events, registration, or accommodation? Send us a note.
      </p>
      <div className="mt-8">
        <QueryForm />
      </div>
    </main>
  );
}
