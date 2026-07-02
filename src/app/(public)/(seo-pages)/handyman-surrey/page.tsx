import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Handyman Services in Surrey, BC | 40+ Years Experience',
  description:
    'Handyman services in Surrey, BC. Decks, fences, cabinetry, light plumbing and electrical. 40+ years experience. Photo-based same-day estimates across Metro Vancouver.',
};

export default function HandymanSurreyPage() {
  return (
    <SeoPageLayout
      h1="Handyman Services in Surrey, BC"
      description="Professional handyman services in Surrey, BC from a master craftsman serving the Lower Mainland"
    >
      <p>
        Surrey is one of the fastest-growing parts of Metro Vancouver, and a lot of its housing is
        newer — suburban subdivisions, townhome complexes and family homes built in the last couple
        of decades from Cloverdale and Fleetwood out to South Surrey. We work across all of it, and
        we&rsquo;re glad to make the drive for the right job.
      </p>
      <p>
        Newer doesn&rsquo;t mean trouble-free out here. The relentless coastal rain finds the weak
        points fast: builder-grade decks that were never properly sealed, fence posts rotting at
        grade, mildew working into siding and trim, and caulking and weatherstripping that&rsquo;s
        already failing on doors and windows. Forty years of experience means we know which of these
        is a quick fix and which needs doing properly now to head off a bigger bill later.
      </p>
      <p>
        We don&rsquo;t do major plumbing or electrical — re-pipes and panel work require licensed
        trades, and roofing and HVAC belong to specialists. What we do well: decks, fences, cabinetry
        and carpentry, doors, drywall, fixture swaps, furniture assembly, caulking and
        weatherstripping — and dozens of the small jobs other handymen avoid because they take
        precision.
      </p>
      <p>
        Photos help us scope quickly and price honestly. Send them through our quote form for a
        same-day response and a callback on our 604 line.
      </p>
    </SeoPageLayout>
  );
}
