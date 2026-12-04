import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { BUSINESS } from '../../src/constants/business';
import { HomePage } from '../../src/features/home/HomePage';
import { LandingPage } from '../../src/features/landing/LandingPage';
import { LANDING_PAGES } from '../../src/features/landing/constants/landingPages';
import { ImprintPage } from '../../src/features/legal/ImprintPage';
import { PhoneCallToAction } from '../../src/features/phone/PhoneCallToAction';
import { PhoneNumberContext } from '../../src/features/phone/PhoneNumberContext';

const tollFreePhoneNumber = {
  display: '0800 123 456',
  href: 'tel:+41800123456',
};

describe('phone call CTA presentation', () => {
  test('keeps the normal call CTA and canonical native target without client state', () => {
    const html = renderToStaticMarkup(
      createElement(PhoneCallToAction, { className: 'button', showNumber: true }),
    );

    expect(html).toContain('href="tel:+41772366068"');
    expect(html).toContain('Jetzt anrufen');
    expect(html).toContain(BUSINESS.phoneDisplay);
    expect(html).not.toContain('Gratis anrufen');
    expect(html).not.toContain('Kostenlos aus der Schweiz');
  });

  test('presents a validated Swiss 0800 forwarding number as a free call', () => {
    const html = renderToStaticMarkup(
      createElement(
        PhoneNumberContext.Provider,
        { value: tollFreePhoneNumber },
        createElement(PhoneCallToAction, {
          className: 'button',
          showNumber: true,
          showSupportingText: true,
        }),
      ),
    );

    expect(html).toContain('href="tel:+41800123456"');
    expect(html).toContain('0800 123 456');
    expect(html).toContain('Gratis anrufen');
    expect(html).toContain('Kostenlos aus der Schweiz');
  });

  test('does not make a free-call claim for another valid forwarding destination', () => {
    const html = renderToStaticMarkup(
      createElement(
        PhoneNumberContext.Provider,
        { value: { display: '076 123 45 67', href: 'tel:+41761234567' } },
        createElement(PhoneCallToAction, { className: 'button', showSupportingText: true }),
      ),
    );

    expect(html).toContain('href="tel:+41761234567"');
    expect(html).toContain('Jetzt anrufen');
    expect(html).not.toContain('Gratis anrufen');
    expect(html).not.toContain('Kostenlos aus der Schweiz');
  });

  test('keeps every call surface synchronized on the homepage and six service destinations', () => {
    const pages = [
      <HomePage key="home" />,
      ...LANDING_PAGES.map((page) => <LandingPage key={page.slug} page={page} />),
    ];

    for (const page of pages) {
      const html = renderToStaticMarkup(
        <PhoneNumberContext.Provider value={tollFreePhoneNumber}>
          {page}
        </PhoneNumberContext.Provider>,
      );

      expect(html).toContain('href="tel:+41800123456"');
      expect(html).toContain('Gratis anrufen');
      expect(html).toContain('0800 123 456');
    }
  });

  test('keeps the legal contact identity permanent even after a forwarding callback', () => {
    const html = renderToStaticMarkup(
      <PhoneNumberContext.Provider value={tollFreePhoneNumber}>
        <ImprintPage />
      </PhoneNumberContext.Provider>,
    );

    expect(html).toContain(`href="${BUSINESS.phoneHref}"`);
    expect(html).toContain(BUSINESS.phoneDisplay);
    expect(html).not.toContain(tollFreePhoneNumber.href);
    expect(html).not.toContain(tollFreePhoneNumber.display);
  });
});
