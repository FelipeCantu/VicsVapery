import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';
import { store } from '@/data/site';
import { Fact } from '@/components/Fact';

export const metadata: Metadata = { title: 'Terms', description: "Terms of sale at Halfmoon Vapor: age requirements, orders, pricing, shipping limits and product use." };

export default function Terms() {
  return (
    <PolicyPage title="Terms" lede="The rules for buying from Halfmoon Vapor. By placing an order you agree to them.">
      <h2>Who can buy</h2>
      <p>You must be 21 or older and buying for yourself. We do not sell to anyone under 21 or for resale. We refuse or cancel any order we cannot age verify, and any order we believe is being bought for someone under 21.</p>
      <h2>Orders and pricing</h2>
      <p>Prices are in US dollars and are confirmed at checkout. An order is accepted only when payment is confirmed and the order passes age verification. We may limit quantities per order.</p>
      <h2>Shipping limits</h2>
      <p>We ship only to US addresses in states where shipping vapor products to consumers is allowed. Delivery requires an adult signature with ID.</p>
      <h2>Product use</h2>
      <p>Our products contain nicotine, an addictive chemical. They are not intended for use by anyone under 21, by people who are pregnant or breastfeeding, or by anyone with a health condition who has not asked a doctor. We make no claims that any product is safer than another tobacco product or helps anyone stop smoking. Keep products away from children and pets.</p>
      <h2>Who we are</h2>
      <p>Halfmoon Vapor is an online store; orders are placed only through this website and shipped to the buyer. The store is operated by <Fact fact={store.legalEntity} />, license <Fact fact={store.licenseNumber} />.</p>
    </PolicyPage>
  );
}
