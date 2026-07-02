import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Fence Repair Vancouver | Wood, Vinyl & Chain-Link',
  description:
    'Fence installation and repair across Metro Vancouver. Wood, vinyl, and chain-link. Rotted post replacement, gate fixes, full rebuilds. 40+ years experience. Same-day photo quote.',
};

export default function FenceRepairVancouverPage() {
  return (
    <SeoPageLayout
      h1="Fence Repair in Vancouver"
      description="Wood, vinyl, and chain-link fence repair and installation across Vancouver and the Lower Mainland"
    >
      <p>
        Most fence failures on the coast come down to one thing: rot at the base of the post, right
        where the wood meets wet ground. Our rain keeps the soil damp for months, and a post that
        wasn&rsquo;t the right grade — or was set so it sits in a puddle of trapped water — gives way
        from the bottom up. The fix isn&rsquo;t patching the panel; it&rsquo;s setting the post
        properly with the right lumber and drainage so water moves away from it, not into it.
      </p>
      <p>
        We replace rotted and leaning posts (digging out the old concrete rather than trying to save
        it), swap damaged panels, rebuild gates that have dropped and swelled in the damp, and
        re-stretch chain-link runs that have sagged. We install new fences in cedar, pressure-treated,
        vinyl, or chain-link depending on what you actually need — privacy on a tight city lot, dog
        containment, or just defining a line between dense suburban properties.
      </p>
      <p>
        Honest material recommendations: cedar is the regional favourite and earns it, but it does
        not belong on a ground-contact post — that&rsquo;s a job for ground-rated pressure-treated
        with stainless or hot-dipped galvanized fasteners. Vinyl looks clean and shrugs off the wet,
        though cheap grades go brittle over time. Chain-link with privacy slats is often the best
        value if budget is tight. We&rsquo;ll tell you what we&rsquo;d do for our own property.
      </p>
      <p>
        Photos of the existing fence and the problem area get you the fastest accurate estimate —
        usually back to you the same day.
      </p>
    </SeoPageLayout>
  );
}
