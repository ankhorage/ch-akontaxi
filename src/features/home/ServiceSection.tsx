import Link from 'next/link';

import { BUSINESS } from '../../constants/business';
import { PhoneLink } from '../phone/PhoneLink';
import { PhoneNumber } from '../phone/PhoneNumber';
import { MotionReveal } from './MotionReveal';

const SERVICES = [
  {
    title: 'Taxi in Wetzikon',
    text: 'Für Abholungen, Ziele und kurze Wege in Wetzikon.',
  },
  {
    title: 'Direkt telefonisch buchen',
    text: 'Abholort, Ziel und Zeitpunkt persönlich am Telefon klären.',
  },
  {
    title: 'Zürcher Oberland',
    text: 'Fahrten in der Region nach individueller Absprache.',
  },
] as const;

/*** Render the verified, intentionally claim-light service proposition. */
export function ServiceSection() {
  return (
    <section className="section section--light" id="fahrservice">
      <MotionReveal className="section__intro">
        <p className="eyebrow">Fahrservice</p>
        <h2>Taxi und Fahrservice rund um Wetzikon.</h2>
        <p>
          Wenn Sie eine Fahrt in Wetzikon oder im Zürcher Oberland planen, erreichen Sie AKON TAXI
          ohne Umweg direkt unter <PhoneNumber />.
        </p>
      </MotionReveal>
      <MotionReveal className="service-grid" delay={0.08}>
        {SERVICES.map((service, index) => (
          <article className="service-card" key={service.title}>
            <span className="service-card__number">0{index + 1}</span>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
          </article>
        ))}
      </MotionReveal>
      <MotionReveal className="service-area-note" delay={0.12}>
        <strong>Flughafentaxi: {BUSINESS.airportFare.display} Fixpreis</strong>
        <p>
          Von {BUSINESS.airportFare.origin} zum {BUSINESS.airportFare.destination} – ein
          verbindlicher Pauschalpreis pro einfache Fahrt.
        </p>
        <Link href="/flughafentransfer">Flughafentransfer ansehen</Link>
      </MotionReveal>
      <MotionReveal className="service-area-note" delay={0.16}>
        <strong>Ziel nicht aufgeführt?</strong>
        <p>
          Nennen Sie Abholort, Ziel und Zeitpunkt direkt am Telefon. AKON TAXI bestätigt persönlich,
          ob die gewünschte Fahrt möglich ist.
        </p>
        <PhoneLink>Anfragen: {BUSINESS.phoneDisplay}</PhoneLink>
      </MotionReveal>
    </section>
  );
}
