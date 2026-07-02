import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Carpentry Services in Vancouver | Finish & Custom Work',
  description:
    'Finish carpentry, cabinetry, built-ins, trim, and custom storage across Metro Vancouver. 40+ years experience including custom home builds. Same-day quote with photos.',
};

export default function CarpentryVancouverPage() {
  return (
    <SeoPageLayout
      h1="Carpentry & Cabinetry in Vancouver"
      description="Finish carpentry, cabinetry, built-ins, and trim work across Vancouver and the Lower Mainland"
    >
      <p>
        Carpentry is the line where a house starts to feel like a home. A well-built cabinet or
        built-in becomes part of the architecture. A poorly-built one looks tacked on for the rest of
        its life. We do this kind of work the way it should be done — measured carefully, scribed to
        walls that are rarely square, mitred clean, fastened from where it doesn&rsquo;t show.
      </p>
      <p>
        Forty years of carpentry includes commercial work, custom homes, and an off-grid build that
        came in true to the millimetre — that&rsquo;s the experience behind every cabinet, every
        shelf, every trim run. Vancouver&rsquo;s housing is a real mix, and we&rsquo;re comfortable
        across all of it: a 1910 Craftsman in Kitsilano where nothing is plumb, an East Van character
        home, or a tight-tolerance condo or townhome where every millimetre of a built-in matters.
        Build to a sketch on the back of an envelope, or off finished plans if you have them.
      </p>
      <p>
        Common requests: custom kitchen and bathroom cabinetry, built-in bookshelves around
        fireplaces, mudroom benches with cubbies for wet coats and boots, closet and pantry
        organizers, baseboard and crown moulding (or replacement when the previous trades left gaps),
        condo-friendly storage that squeezes the most out of a small footprint, barn doors and
        pocket-door fixes, wainscoting, and floating shelves done so they actually float — not flex.
      </p>
      <p>
        Send a photo of the space and a rough description of what you have in mind. We&rsquo;ll come
        back with options, materials, and a clear estimate the same day.
      </p>
    </SeoPageLayout>
  );
}
