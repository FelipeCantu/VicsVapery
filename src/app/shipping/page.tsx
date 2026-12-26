import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';
import { shipping } from '@/data/shipping';
import { money } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Shipping and age verification',
  description: "How Halfmoon Vapor verifies age at checkout, ships with adult signature delivery, and which states it cannot ship to.",
};

export default function ShippingPolicy() {
  const rate = shipping.rates[0];
  return (
    <PolicyPage title="Shipping and age verification" lede={`We only sell to adults ${shipping.minimumAge} and over, and we check twice: once at checkout and again at your door.`}>
      <h2>Age verification at checkout</h2>
      <p>Before any payment is taken, your name, date of birth and address are checked by a third-party age verification service against identity records. If the service cannot confirm you are {shipping.minimumAge} or older, it may ask for a photo of a government ID. Orders that cannot be verified are cancelled and never charged.</p>
      <p>The verification service only tells us whether you passed. We keep the result and its reference number with your order, as the law requires, and nothing else from the check.</p>
      <h2>Adult signature on delivery</h2>
      <p>Every package ships with adult signature confirmation. The carrier will only hand it to an adult {shipping.minimumAge} or older who shows a valid government ID and signs. Packages are never left at the door. If nobody eligible is home, the carrier will try again or hold the package at a carrier location, where an adult 21+ collects it with ID.</p>
      <h2>Rates and timing</h2>
      <p>{rate.label}: {money(rate.price)} per order, {rate.note}. Orders placed by early afternoon on a business day usually ship the same day.</p>
      <h2>Where we ship</h2>
      <p>We ship within the United States only. Some states ban or restrict shipping vapor products to consumers, and some ban flavored products. Checkout will not accept addresses in states where we cannot ship.</p>
      {shipping.restrictedStates.length > 0 ? (
        <p>We currently cannot ship to: {shipping.restrictedStates.join(', ')}.</p>
      ) : (
        <p>The list of states we cannot ship to is being finalized and will appear here before online ordering opens.</p>
      )}
      <h2>Packaging</h2>
      <p>Orders ship in plain outer boxes with no product branding on the outside, labeled only as containing tobacco products that require an adult signature, as federal law requires.</p>
    </PolicyPage>
  );
}
