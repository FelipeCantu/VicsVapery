import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = { title: 'Returns', description: "Returns and exchanges at Vic's Vapery: unopened products, damaged or wrong items, and refused deliveries." };

export default function Returns() {
  return (
    <PolicyPage title="Returns" lede="Unopened products can come back. Opened ones cannot, for safety and hygiene reasons.">
      <h2>Unopened products</h2>
      <p>You can return unopened products in their original sealed packaging within 14 days of delivery. Contact us first so we can give you a return reference. Return shipping must also use adult signature delivery, at your cost.</p>
      <h2>Damaged, defective or wrong items</h2>
      <p>If something arrives damaged, does not work out of the box, or is not what you ordered, contact us within 7 days of delivery with your order reference and a photo. We will replace it or refund it, including shipping.</p>
      <h2>Opened products</h2>
      <p>Opened disposables and e-liquids cannot be returned unless they are defective.</p>
      <h2>Refused or undeliverable packages</h2>
      <p>If a package comes back because no adult 21+ could sign for it, we refund the products minus the original shipping cost.</p>
      <h2>Refunds</h2>
      <p>Refunds go back to the original payment method within 5 to 10 business days after we receive and check the return.</p>
    </PolicyPage>
  );
}
