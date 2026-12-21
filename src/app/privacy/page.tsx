import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = { title: 'Privacy', description: "What Halfmoon Vapor collects, why, who it is shared with, and how to ask for your data." };

export default function Privacy() {
  return (
    <PolicyPage title="Privacy" lede="We collect what it takes to verify your age, take payment and deliver your order. Nothing is sold.">
      <h2>What we collect</h2>
      <ul>
        <li>Your answer to the 21+ question, stored as a cookie on your device for 30 days.</li>
        <li>Your bag, stored in your own browser (local storage), not on our servers.</li>
        <li>At checkout: your name, date of birth, email, phone and shipping address.</li>
        <li>The result and reference number of your age verification.</li>
        <li>Order details and payment status. Card numbers go straight to the payment processor and never reach us.</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>The age verification service, to confirm you are 21 or older.</li>
        <li>The payment processor, to take payment.</li>
        <li>The delivery carrier, to deliver with adult signature.</li>
        <li>Government agencies, where the law requires it. Online sellers of vapor products must file sales reports with state tax authorities.</li>
      </ul>
      <p>We do not sell your personal information and we do not use advertising trackers.</p>
      <h2>How long we keep it</h2>
      <p>Order and verification records are kept for as long as the law requires sellers of tobacco products to keep them, then deleted.</p>
      <h2>Your choices</h2>
      <p>You can ask for a copy of your data, or ask us to correct or delete it where the law allows. Contact support and we will answer within 30 days.</p>
    </PolicyPage>
  );
}
