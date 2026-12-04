import { describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { createGoogleAdsPhoneConversionCallback } from '../../src/features/phone/createGoogleAdsPhoneConversionCallback';
import { createGoogleAdsPhoneConversionEvent } from '../../src/features/phone/createGoogleAdsPhoneConversionEvent';
import { createForwardingPhoneNumber } from '../../src/features/phone/createForwardingPhoneNumber';
import { configureGoogleAdsWebsiteCallConversion } from '../../src/features/phone/configureGoogleAdsWebsiteCallConversion';
import { handlePhoneLinkClick } from '../../src/features/phone/handlePhoneLinkClick';
import { PhoneLink } from '../../src/features/phone/PhoneLink';
import { PhoneNumberContext } from '../../src/features/phone/PhoneNumberContext';
import { reportGoogleAdsPhoneConversion } from '../../src/features/phone/reportGoogleAdsPhoneConversion';

type GoogleAdsCall = Parameters<NonNullable<Window['gtag']>>;

describe('Google Ads phone conversion', () => {
  test('configures the verified website-call action with Google forwarding-number callback support', () => {
    const calls: GoogleAdsCall[] = [];
    const googleTag = (...args: Parameters<NonNullable<Window['gtag']>>) => calls.push(args);
    const callback = () => undefined;

    expect(
      configureGoogleAdsWebsiteCallConversion(googleTag, 'Zj4lCMOv27AdENLZn_VE', callback),
    ).toBe(true);
    expect(calls).toEqual([
      [
        'config',
        'AW-18499497170/Zj4lCMOv27AdENLZn_VE',
        {
          phone_conversion_number: '077 236 60 68',
          phone_conversion_callback: callback,
        },
      ],
    ]);
  });

  test.each([
    undefined,
    '',
    'not a label',
    'cWP7CPzmyakdENLZn_VE',
    'AW-18499497170/cWP7CPzmyakdENLZn_VE',
    'AW-18499497170/Zj4lCMOv27AdENLZn_VE',
  ])('does not configure forwarding-number measurement from %p', (conversionLabel) => {
    let callCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (callCount += 1);

    expect(
      configureGoogleAdsWebsiteCallConversion(googleTag, conversionLabel, () => undefined),
    ).toBe(false);
    expect(callCount).toBe(0);
  });

  test('creates a synchronized display and native destination from a valid forwarding callback', () => {
    expect(createForwardingPhoneNumber('076 123 45 67', '+41761234567')).toEqual({
      display: '076 123 45 67',
      href: 'tel:+41761234567',
    });
  });

  test('keeps a synchronized Swiss 0800 forwarding destination available for the call CTA', () => {
    expect(createForwardingPhoneNumber('0800 123 456', '+41800123456')).toEqual({
      display: '0800 123 456',
      href: 'tel:+41800123456',
    });
  });

  test.each([
    ['invalid formatted number', 'not-a-number', '+41761234567'],
    ['invalid mobile number', '076 123 45 67', '1234'],
    ['mismatched callback values', '076 123 45 67', '+41772366068'],
  ])('rejects %s from a forwarding callback', (_scenario, formattedNumber, mobileNumber) => {
    expect(createForwardingPhoneNumber(formattedNumber, mobileNumber)).toBeNull();
  });

  test('ignores a late forwarding callback after consent withdrawal', () => {
    let hasMeasurementConsent = true;
    const forwardedNumbers: Array<{ readonly display: string; readonly href: string }> = [];
    const callback = createGoogleAdsPhoneConversionCallback({
      hasMeasurementConsent: () => hasMeasurementConsent,
      onForwardingPhoneNumber: (phoneNumber) => forwardedNumbers.push(phoneNumber),
    });

    callback('076 123 45 67', '+41761234567');
    hasMeasurementConsent = false;
    callback('076 765 43 21', '+41767654321');

    expect(forwardedNumbers).toEqual([{ display: '076 123 45 67', href: 'tel:+41761234567' }]);
  });

  test('uses the enabled click-to-call conversion destination', () => {
    expect(createGoogleAdsPhoneConversionEvent()).toEqual({
      send_to: 'AW-18499497170/cWP7CPzmyakdENLZn_VE',
      value: 1,
      currency: 'CHF',
    });
  });

  test('reports one conversion without changing telephone navigation', () => {
    const calls: GoogleAdsCall[] = [];
    const googleTag = (...args: Parameters<NonNullable<Window['gtag']>>) => {
      if (args[0] === 'event') {
        calls.push(args);
      }
    };
    expect(reportGoogleAdsPhoneConversion(googleTag)).toBe(true);

    expect(calls).toEqual([
      [
        'event',
        'conversion',
        {
          send_to: 'AW-18499497170/cWP7CPzmyakdENLZn_VE',
          value: 1,
          currency: 'CHF',
        },
      ],
    ]);
  });

  test('does not delay a call when the Google tag is unavailable', () => {
    expect(reportGoogleAdsPhoneConversion(undefined)).toBe(false);
  });

  test.each([
    ['without a decision', false],
    ['after rejection', false],
    ['after withdrawal', false],
  ])('does not report a click %s', (_scenario, hasMeasurementConsent) => {
    let reportCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (reportCount += 1);

    expect(
      handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent }),
    ).toBe(false);
    expect(reportCount).toBe(0);
  });

  test('does not treat an existing Google tag stub as consent', () => {
    let reportCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (reportCount += 1);

    expect(
      handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent: false }),
    ).toBe(false);
    expect(reportCount).toBe(0);
  });

  test('reports exactly once for each consented, unblocked phone click', () => {
    let reportCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (reportCount += 1);

    expect(
      handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent: true }),
    ).toBe(true);
    expect(
      handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent: true }),
    ).toBe(true);
    expect(reportCount).toBe(2);
  });

  test('reports only new clicks after consent is granted again', () => {
    let reportCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (reportCount += 1);

    handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent: false });
    handlePhoneLinkClick({ defaultPrevented: false, googleTag, hasMeasurementConsent: true });

    expect(reportCount).toBe(1);
  });

  test('does not report a prevented phone click even with consent', () => {
    let reportCount = 0;
    const googleTag = (..._args: Parameters<NonNullable<Window['gtag']>>) => (reportCount += 1);

    expect(
      handlePhoneLinkClick({ defaultPrevented: true, googleTag, hasMeasurementConsent: true }),
    ).toBe(false);
    expect(reportCount).toBe(0);
  });

  test.each(['iOS Safari', 'Android Chrome'])(
    'renders a direct native tel link for %s',
    (platform) => {
      const markup = renderToStaticMarkup(createElement(PhoneLink, undefined, platform));

      expect(markup).toContain('href="tel:+41772366068"');
    },
  );

  test('renders the callback number and matching native destination after a route rerender', () => {
    const markup = renderToStaticMarkup(
      createElement(
        PhoneNumberContext.Provider,
        { value: { display: '076 123 45 67', href: 'tel:+41761234567' } },
        createElement(PhoneLink, undefined, 'Anrufen: 077 236 60 68'),
      ),
    );

    expect(markup).toContain('href="tel:+41761234567"');
    expect(markup).toContain('Anrufen: 076 123 45 67');
  });
});
