import { Link } from 'react-router-dom';

export default function TermsPage() {
  return <main className="page-shell narrow terms-page"><p className="eyebrow">BIKEPOOL TERMS</p><h1>Terms & Conditions</h1><p className="terms-intro">Please read these terms before using BikePool to find, offer, or request a shared ride.</p>
    <section><h2>1. Community rides</h2><p>BikePool helps members connect for local shared rides. Riders and passengers arrange each trip directly and are responsible for agreeing on the route, pickup point, timing, and contribution.</p></section>
    <section><h2>2. Safety first</h2><p>Use public pickup points, wear a helmet, follow local traffic laws, and cancel a ride if anything feels unsafe. BikePool is not an emergency service.</p></section>
    <section><h2>3. Payments</h2><p>BikePool does not process or hold payments. Any contribution is agreed directly between the rider and passenger using the payment method selected for the request.</p></section>
    <section><h2>4. Respectful use</h2><p>Keep your account information accurate, be respectful to other members, and report unsafe, misleading, or inappropriate behaviour through the Safety page.</p></section>
    <section><h2>5. Your account</h2><p>You are responsible for keeping your sign-in information private and for activity that happens through your account. We may suspend accounts that misuse the service.</p></section>
    <p className="terms-back"><Link className="text-link" to="/">← Return to BikePool</Link></p>
  </main>;
}
