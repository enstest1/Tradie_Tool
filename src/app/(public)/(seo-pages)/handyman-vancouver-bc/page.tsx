import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Handyman Services in Vancouver, BC | 40+ Years Experience',
  description:
    'Professional handyman services in Vancouver, BC. Decks, fences, cabinetry, light plumbing and electrical. 40+ years of carpentry and trades experience. Same-day photo quote.',
};

export default function HandymanVancouverPage() {
  return (
    <SeoPageLayout
      h1="Handyman Services in Vancouver, BC"
      description="Professional handyman services in Vancouver, BC by a master craftsman with 40+ years experience"
    >
      <p>
        Vancouver is our home base, and in this city work comes by referral — the handyman you
        hire today is the one your neighbour will hear about tomorrow. Whether it&rsquo;s a sticking
        door in a 1920s character home, a lane-house deck, or cabinetry in a downtown condo, every
        job gets the same standard of care as a custom build.
      </p>
      <p>
        Four decades in the trades — millwright work, commercial carpentry, custom homes, an
        off-grid build from foundation to finish — translates into something simple for you: the
        real problem gets diagnosed on the first visit. Materials are specified correctly the first
        time, and on the wet coast that matters. Cedar, pressure-treated framing, the right sealant
        for constant rain — we spec for our climate, not a catalogue.
      </p>
      <p>
        We handle decks, fences, cabinetry and carpentry, light plumbing and light electrical
        (fixtures and fittings, not re-pipes or panel work), furniture assembly, door repairs,
        drywall patches, weatherstripping and caulking — the everyday wear that comes with rain,
        rot, mildew and moss on a Vancouver home. We don&rsquo;t take on major plumbing, electrical
        panel work, roofing or HVAC — those belong to licensed specialists.
      </p>
      <p>
        Upload a few photos through our quote form and you&rsquo;ll usually have a scope
        assessment plus a call from us the same afternoon. Local number, 604.
      </p>
    </SeoPageLayout>
  );
}
