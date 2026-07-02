import type { Metadata } from 'next';
import SeoPageLayout from '@/components/SeoPageLayout';

export const metadata: Metadata = {
  title: 'Deck Repair Vancouver | Professional Deck Contractor',
  description:
    'Professional deck repair and replacement across Metro Vancouver. Rot-board replacement, full rebuilds, joist reinforcement, drainage and refinishing. 40+ years experience. Upload photos for a same-day quote.',
};

export default function DeckRepairVancouverPage() {
  return (
    <SeoPageLayout
      h1="Deck Repair in Vancouver"
      description="Professional deck repair, rebuilds, and refinishing across Vancouver and the Lower Mainland"
    >
      <p>
        On the coast, decks die from water, not sun. Months of rain, standing damp, and shade keep
        the wood wet long enough that rot sets in from the inside — soft ledger boards, spongy joist
        ends, fungus and moss in the shaded north-facing corners. By the time a board feels soft
        underfoot, the framing underneath usually needs a look too. We repair what can be saved and
        rebuild what can&rsquo;t.
      </p>
      <p>
        Forty years of carpentry means we know the difference between a deck that needs three board
        replacements and one that needs the joists looked at first. We use ground-contact rated
        pressure-treated lumber where it belongs, stainless or hot-dipped galvanized fasteners (cheap
        zinc screws are why your old deck weeps rust stains in our wet climate), and we detail the
        flashing and ledger so water sheds away from the house instead of wicking into it.
      </p>
      <p>
        Common Lower Mainland work: replacing rotted ledger boards and joist ends, opening up a deck
        to add proper drainage and ventilation underneath, building or repairing covered and
        roofed-over decks so they&rsquo;re actually usable in the rain, and stripping years of
        slippery moss before refinishing. Cedar is the regional choice and we work it properly;
        composite installs are welcome too, and we&rsquo;ll walk you through the trade-offs honestly.
      </p>
      <p>
        Send photos of the boards, the underside if you can reach it, and any specific problem areas.
        We&rsquo;ll have an estimate back to you the same afternoon.
      </p>
    </SeoPageLayout>
  );
}
