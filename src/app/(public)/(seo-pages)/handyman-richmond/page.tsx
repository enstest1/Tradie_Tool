import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Handyman Services in Richmond, BC | 40+ Years Experience',
  description:
    'Handyman services in Richmond, BC. Decks, fences, cabinetry, light plumbing and electrical. 40+ years experience. Same-day photo quote across Metro Vancouver.',
};

export default function HandymanRichmondPage() {
  return (
    <SeoPageLayout
      h1="Handyman Services in Richmond, BC"
      description="Professional handyman services in Richmond, BC from a master craftsman serving Metro Vancouver"
    >
      <p>
        Richmond sits low on the Fraser River delta — much of the city is at or near sea level on
        soft, settling ground. That shapes the work we see here: doors and cabinets that have racked
        out of square as a house settles, decks that have shifted, and the constant battle against
        moisture in a place where the water table is never far below your feet. We work all of it,
        from Steveston&rsquo;s older waterfront homes to the townhomes and condos around the city
        centre.
      </p>
      <p>
        Add the wet Lower Mainland climate to delta-flat ground and wood takes a beating. We do a lot
        of deck rot repair and refinishing, cedar fence work where posts have failed at grade, and
        chasing out the mildew and moss that thrive in Richmond&rsquo;s damp, low-lying air. Cabinets
        in older homes need attention too — slides, hinges and edges all give up faster when humidity
        stays high year-round.
      </p>
      <p>
        Forty years of carpentry experience means you get the truth on what&rsquo;s worth doing and
        what isn&rsquo;t. We handle decks, fences, cabinetry and carpentry, light plumbing and light
        electrical, furniture assembly, doors, drywall, caulking and weatherstripping — not re-pipes,
        panel work, roofing or HVAC. We&rsquo;d rather tell you a job isn&rsquo;t worth your money
        than take it for work that won&rsquo;t last.
      </p>
      <p>
        Send photos and a quick description through our quote form. We&rsquo;ll come back the same
        day with a clear estimate, honest timing, and a callback on our local 604 line.
      </p>
    </SeoPageLayout>
  );
}
