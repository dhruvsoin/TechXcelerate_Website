import { NextResponse } from 'next/server';
import { guardPublicFormRequest } from '@/lib/security/guard';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { AccommodationSchema } from '@/lib/validation/accommodation';

export async function POST(request: Request) {
  const guard = await guardPublicFormRequest(request, 'accommodation', AccommodationSchema);
  if (!guard.ok) {
    return guard.response;
  }

  const { data } = guard;
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.from('accommodation_requests').insert({
    registration_code: data.registrationCode || null,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    college_name: data.collegeName,
    gender: data.gender,
    check_in_date: data.checkInDate,
    check_out_date: data.checkOutDate,
    people_count: data.peopleCount,
    notes: data.notes || null,
  });

  if (error) {
    console.error('Failed to save accommodation request:', error);
    return NextResponse.json(
      { error: 'Could not submit your accommodation request. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { message: "Request received — we'll be in touch." },
    { status: 201 }
  );
}
