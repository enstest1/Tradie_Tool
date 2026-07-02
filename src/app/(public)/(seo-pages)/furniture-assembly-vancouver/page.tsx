import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Furniture Assembly in Vancouver | IKEA & Flat-Pack',
  description:
    'IKEA, flat-pack, and custom furniture assembly across Metro Vancouver condos, apartments, and townhomes. Done right, anchored safely, levelled correctly. Same-day quote.',
};

export default function FurnitureAssemblyVancouverPage() {
  return (
    <SeoPageLayout
      h1="Furniture Assembly in Vancouver"
      description="Professional IKEA and flat-pack furniture assembly across Vancouver and the Lower Mainland"
    >
      <p>
        Most flat-pack failures aren&rsquo;t the customer&rsquo;s fault — they&rsquo;re the
        instructions&rsquo;. We&rsquo;ve assembled enough of these things over four decades to spot
        the gotchas: drawer slides that need to be installed mirror-image on the second side, dowels
        that look identical but aren&rsquo;t, screws that get driven through the wrong panel because
        the pictograph is ambiguous. Bring it home from the IKEA in Coquitlam or Richmond and
        we&rsquo;ll have it built right.
      </p>
      <p>
        We also do the things the instructions don&rsquo;t cover but should: anchoring tall pieces to
        studs — and in a concrete high-rise that means the right anchors for the wall you actually
        have, not the soft drywall the sticker assumes (tipping accidents with children and dressers
        happen more than people realise). We level on the floors you find in older Vancouver walk-ups
        so drawers actually close, and we verify nothing moves before we leave.
      </p>
      <p>
        Built for condo, apartment, and townhome living: wardrobes (PAX, PLATSA, similar), Murphy and
        storage beds that reclaim floor space, kitchen base cabinets, desks and work-from-home setups,
        large bookshelves and entertainment units, balcony and patio furniture, in-suite storage
        systems, and the occasional custom-ordered piece with mismatched hardware we&rsquo;ll sort
        out for you.
      </p>
      <p>
        Photos of the unopened boxes or the partially-assembled pieces help us scope time. Most single
        items are 1–2 hours; large multi-piece bedroom and kitchen sets are a half or full day. Send a
        photo and we&rsquo;ll give you a clear estimate the same day.
      </p>
    </SeoPageLayout>
  );
}
