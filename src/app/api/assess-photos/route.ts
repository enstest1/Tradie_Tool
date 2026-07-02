import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { assessJobPhotos } from '@/lib/claude';
import { assessPhotosSchema, isAllowedPhotoUrl, validationError } from '@/lib/validation';

// Standalone endpoint to run a 5-field assessment on a set of photos
// without persisting anything. Used by the admin tooling if it wants to
// re-run the assessment for an existing quote.
// OWNER ONLY — this calls paid Claude vision, so it must not be public.
export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient();
  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();
  if (!user) {
    console.log('[API/assess-photos] Unauthorized');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = assessPhotosSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }
  const { photo_urls, job_description } = parsed.data;
  if (photo_urls.some((url) => !isAllowedPhotoUrl(url))) {
    return NextResponse.json({ error: 'photo_urls must be uploaded photos' }, { status: 400 });
  }

  console.log(`[API/assess-photos] Assessing ${photo_urls.length} photos`);
  try {
    const assessment = await assessJobPhotos(photo_urls, job_description);
    return NextResponse.json({ success: true, assessment });
  } catch (err) {
    console.error('[API/assess-photos] Claude assessment failed:', err);
    return NextResponse.json({ error: 'Assessment failed' }, { status: 500 });
  }
}
