import { QueryForm } from '@/components/forms/QueryForm';
import { publicMetadata } from '@/content/metadata';

export const metadata = publicMetadata('/query', {
  title: 'Submit a Query | TechXcelerate 2027',
  description: 'Send a question to the TechXcelerate 2027 team.',
});

export default function QueryPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <h1 className="public-page-title text-[clamp(1.5rem,5vw,2.5rem)]">Ask a Question</h1>
      <p className="mt-2 text-sm text-cream/80">
        Have a question about TechXcelerate events, registration, or accommodation? Send us a note.
      </p>
      <div className="mt-8">
        <QueryForm />
      </div>
    </main>
  );
}
