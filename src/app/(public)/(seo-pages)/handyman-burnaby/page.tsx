import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Handyman Services in Burnaby, BC | 40+ Years Experience',
  description:
    'Handyman services in Burnaby, BC. Decks, fences, cabinetry, light plumbing and electrical. 40+ years experience. Same-day photo quote, no travel surcharge across Metro Vancouver.',
};

export default function HandymanBurnabyPage() {
  return (
    <SeoPageLayout
      h1="Handyman Services in Burnaby, BC"
      description="Professional handyman services in Burnaby, BC by a master craftsman serving Metro Vancouver"
    >
      <p>
        Burnaby is a short hop from our Vancouver base — close enough that there&rsquo;s no travel
        surcharge, and we know its mix well. The city runs from established post-war houses around
        Burnaby Heights and the Lakes to the dense highrise clusters of Metrotown and Brentwood.
        That split means we&rsquo;re just as often patching drywall in a condo tower as rebuilding
        a back deck on an older lot.
      </p>
      <p>
        The wet Lower Mainland climate is hard on anything wood. We see a lot of deck refinishing
        and rot repair, cedar fences that have gone soft at the posts, and the moss and mildew that
        creep across north-facing trim through a Pacific Northwest winter. In the towers it&rsquo;s
        cabinetry that needs attention — drawer slides, dropped hinges, edges that separate where
        humidity and steam build up in a closed-in suite.
      </p>
      <p>
        Forty years in the trades means honest assessments. We&rsquo;ll tell you whether your deck
        has another decade in it with a proper seal, or whether the joists are too far gone to save.
        We do decks, fences, cabinetry and carpentry, light plumbing and light electrical, furniture
        assembly, doors, drywall, caulking and weatherstripping — not re-pipes, panel work, roofing
        or HVAC. No upsell, no rush job.
      </p>
      <p>
        Send photos through our quote form and we&rsquo;ll have a clear scope plus a callback
        the same afternoon. Reach us on our local 604 line.
      </p>
    </SeoPageLayout>
  );
}
