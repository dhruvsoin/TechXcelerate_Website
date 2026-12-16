import { AccommodationForm } from '@/components/forms/AccommodationForm';
import { publicMetadata } from '@/content/metadata';

export const metadata = publicMetadata('/accommodation', {
  title: 'Accommodation Request | TechXcelerate 2027',
  description: 'Request accommodation for TechXcelerate 2027.',
});

export default function AccommodationPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 text-ivory">
      <h1 className="public-page-title text-[clamp(1.5rem,5vw,2.5rem)]">Accommodation Request</h1>
      <p className="mt-2 text-sm text-cream/80">
        Request campus accommodation for outstation participants (4–5 February 2027).
      </p>
      <div className="mt-8">
        <AccommodationForm />
      </div>
    </main>
  );
}
