import { NextResponse } from 'next/server';
import { guardPublicFormRequest } from '@/lib/security/guard';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { QuerySchema } from '@/lib/validation/query';

export async function POST(request: Request) {
  const guard = await guardPublicFormRequest(request, 'query', QuerySchema);
  if (!guard.ok) {
    return guard.response;
  }

  const { data } = guard;
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.from('queries').insert({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    category: data.category,
    subject: data.subject,
    message: data.message,
  });

  if (error) {
    console.error('Failed to save query:', error);
    return NextResponse.json(
      { error: 'Could not send your query. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { message: "Got it! We'll reply soon." },
    { status: 201 }
  );
}
